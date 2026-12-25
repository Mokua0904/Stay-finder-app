import React from "react";
import "./Card.css";
import { Link } from "react-router-dom";
import StarIcon from "@mui/icons-material/Star";
import PlaceIcon from "@mui/icons-material/Place";
import { formatKes } from "./staysData";
import { useStays } from "./StaysContext";
import { TrustBadge } from "./trustUi";
import HeartButton from "./HeartButton";

function Card({ stay, to, showFavorite = true }) {
  const { toggleFavorite, isFavorite } = useStays();
  if (!stay) return null;

  const target = to || (stay.id ? `/listing/${stay.id}` : "/search");
  const saved = showFavorite && stay.id ? isFavorite(stay.id) : false;

  return (
    <article className="card">
      <div className="card__media">
        <Link to={target} className="card__imgLink">
          <img src={stay.img} alt={stay.title} loading="lazy" />
        </Link>

        <div className="card__badges">
          {stay.verification && <TrustBadge stay={stay} small />}
          <span className="card__badge">
            {stay.type || (stay.superhost ? "Superhost" : "Featured")}
          </span>
        </div>

        {showFavorite && stay.id && (
          <HeartButton
            liked={saved}
            onToggle={() => toggleFavorite(stay.id)}
            className="card__heartBtn"
          />
        )}
      </div>

      <Link to={target} className="card__body">
        <div className="card__topRow">
          <span className="card__location">
            <PlaceIcon fontSize="inherit" /> {stay.location || stay.region}
          </span>
          {stay.star && (
            <span className="card__rating">
              <StarIcon fontSize="inherit" /> {stay.star}
            </span>
          )}
        </div>

        <h2>{stay.title}</h2>
        <h4>{stay.description}</h4>

        {stay.guests && (
          <div className="card__meta">
            {stay.guests} guests · {stay.bedrooms} bed
            {stay.bedrooms === 1 ? "" : "s"}
          </div>
        )}

        {stay.specs && (
          <div className="card__specs">
            <span>WiFi {stay.specs.wifiMbps} Mbps</span>
            <span>{stay.specs.powerBackupLabel}</span>
            <span>
              {stay.specs.landmarkKm} km · {stay.specs.landmarkName}
            </span>
          </div>
        )}

        {stay.pricePerNight ? (
          <div className="card__price">
            {formatKes(stay.pricePerNight)} <span>/ night</span>
          </div>
        ) : stay.priceLabel ? (
          <div className="card__price">{stay.priceLabel}</div>
        ) : null}
      </Link>
    </article>
  );
}

export default Card;