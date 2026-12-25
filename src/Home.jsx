import React from "react";
import "./Home.css";
import Banner from "./Banner";
import Card from "./Card";
import { CATEGORIES, KENYA_REGIONS } from "./staysData";
import { useStays } from "./StaysContext";
import { Link } from "react-router-dom";
import VerifiedIcon from "@mui/icons-material/Verified";
import PaymentsIcon from "@mui/icons-material/Payments";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";

function Home() {
  const { stays } = useStays();
  const featured = stays.slice(0, 8);

  return (
    <div className="home">
      <Banner />

      <section className="home__section">
        <div className="sectionHead">
          <h2>Browse  BNBs by category</h2>
          <Link to="/search">See all BNBs →</Link>
        </div>
        <div className="home__grid">
          {CATEGORIES.map((cat) => (
            <Card
              key={cat.id}
              to={cat.to}
              showFavorite={false}
              stay={{
                id: cat.id,
                img: cat.src,
                location: "Kenya",
                title: cat.title,
                description: cat.description,
                priceLabel: cat.priceLabel,
              }}
            />
          ))}
        </div>
      </section>

      <section className="home__section">
        <div className="sectionHead">
          <h2>Popular destinations</h2>
          <Link to="/search">Explore all →</Link>
        </div>
        <div className="home__destinations">
          {KENYA_REGIONS.map((region) => {
            const count = stays.filter((s) => s.region === region).length;
            return (
              <Link
                key={region}
                to={`/search?region=${encodeURIComponent(region)}`}
                className="home__destination"
              >
                {region}
                <span>
                  {count} stay{count === 1 ? "" : "s"}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home__section">
        <div className="sectionHead">
          <h2>Featured  BNBs & apartments</h2>
          <Link to="/search">Browse all →</Link>
        </div>
        <div className="home__grid">
          {featured.map((stay) => (
            <Card key={stay.id} stay={stay} />
          ))}
        </div>
      </section>

      <section className="home__trust">
        <div className="home__trustCard">
          <VerifiedIcon />
          <div>
            <h3>Verified Kenya hosts</h3>
            <p>
              Real BNBs from Kilimani and Karen to Nyali, Diani, Naivasha and
              Nyeri.
            </p>
          </div>
        </div>
        <div className="home__trustCard">
          <PaymentsIcon />
          <div>
            <h3>Clear KES pricing</h3>
            <p>Nightly rates in Kenya Shillings with no hidden charges.</p>
          </div>
        </div>
        <div className="home__trustCard">
          <SupportAgentIcon />
          <div>
            <h3>Local BNB support</h3>
            <p>Hosts and support based in Nairobi, Mombasa and Kisumu.</p>
          </div>
        </div>
      </section>

      <section className="home__hostCta">
        <div className="home__hostCard">
          <div>
            <h2>Have a BNB or apartment in Kenya?</h2>
            <p>
              List it on StayFinder KE and reach guests looking for Nairobi
              stays, coastal BNBs and upcountry cottages.
            </p>
          </div>
          <div className="home__hostActions">
            <Link to="/host" className="btn btn--primary">
              List your BNB
            </Link>
            <Link to="/search" className="btn btn--ghost">
              Browse stays
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;