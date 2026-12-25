import React, { useState } from "react";
import "./Banner.css";
import Search from "./Search";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { Link, useNavigate } from "react-router-dom";

const DESTINATIONS = [
  "Nairobi",
  "Mombasa",
  "Diani",
  "Naivasha",
  "Nyeri",
  "Kisumu",
  "Watamu",
  "Eldoret",
];

function Banner() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [showDates, setShowDates] = useState(false);

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      navigate("/search");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <section className="banner">
      <div className="banner__overlay" />
      <div className="banner__content">
        <span className="banner__eyebrow">
          Karibu Kenya · Verified BNBs & Apartments
        </span>

        <div className="banner__info">
          <h1>Book Kenyan BNBs, apartments and beach homes</h1>
          <h5>
            From Kilimani and Lavington to Nyali, Diani, Naivasha and Nyeri —
            find verified bed & breakfasts and holiday homes with transparent
            KES rates.
          </h5>

          <div className="banner__searchRow">
            <form className="banner__searchForm" onSubmit={handleSearch}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where in Kenya? e.g. Kilimani, Diani, Naivasha"
              />
              <button type="submit" className="banner__searchBtn">
                Search
              </button>
            </form>

            <button
              type="button"
              className="banner__datesBtn"
              onClick={() => setShowDates((v) => !v)}
            >
              <CalendarTodayIcon fontSize="small" />
              {showDates ? "Hide dates" : "Pick dates & guests"}
            </button>
          </div>

          {showDates && (
            <div className="banner__datePanel">
              <Search />
            </div>
          )}

          <div className="banner__chips">
            {DESTINATIONS.map((city) => (
              <Link
                key={city}
                to={`/search?q=${encodeURIComponent(city)}`}
                className="banner__chip"
              >
                {city}
              </Link>
            ))}
          </div>

          <div className="banner__stats">
            <div className="banner__stat">
              <strong>13+</strong>
              <span>Verified Kenyan BNBs</span>
            </div>
            <div className="banner__stat">
              <strong>8</strong>
              <span>Counties & regions</span>
            </div>
            <div className="banner__stat">
              <strong>4.9</strong>
              <span>Average guest rating</span>
            </div>
            <div className="banner__stat">
              <strong>M-Pesa</strong>
              <span>Demo checkout ready</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Banner;