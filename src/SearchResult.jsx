import React from "react";
import "./SearchResult.css";
import { Link } from "react-router-dom";
import StarIcon from "@mui/icons-material/Star";
import PlaceIcon from "@mui/icons-material/Place";
import PeopleIcon from "@mui/icons-material/People";
import BedIcon from "@mui/icons-material/Bed";
import BathtubIcon from "@mui/icons-material/Bathtub";
import { formatKes } from "./staysData";
import { useStays } from "./StaysContext";
import { TrustBadge } from "./trustUi";
import HeartButton from "./HeartButton";

function SearchResult({ stay }) {
  const { toggleFavorite, isFavorite } = useStays();
  if (!stay) return null;

  const saved = isFavorite(stay.id);
  const specs = stay.specs;

  return (
    <article className="searchResult">
      <div className="searchResult__media">
        <Link to={`/listing/${stay.id}`}>
          <img src={stay.img} alt={stay.title} loading="lazy" />
        </Link>
        <HeartButton
          liked={saved}
          onToggle={() => toggleFavorite(stay.id)}
          className="searchResult__heartBtn"
        />
      </div>

      <div className="searchResult__body">
        <div className="searchResult__top">
          <span className="searchResult__location">
            <PlaceIcon fontSize="inherit" /> {stay.location}
          </span>
          <span className="searchResult__type">{stay.type}</span>
        </div>

        <div className="searchResult__trustRow">
          <TrustBadge stay={stay} small />
          <span className="searchResult__hostLine">
            Host: {stay.hostProfile?.name || stay.host}
          </span>
        </div>

        <Link to={`/listing/${stay.id}`} className="searchResult__titleLink">
          <h3>{stay.title}</h3>
        </Link>

        <p className="searchResult__desc">{stay.description}</p>

        {specs && (
          <div className="searchResult__amenities">
            <span className="searchResult__amenity">WiFi {specs.wifiMbps} Mbps</span>
            <span className="searchResult__amenity">{specs.powerBackupLabel}</span>
            <span className="searchResult__amenity">{specs.waterSourceLabel}</span>
            <span className="searchResult__amenity">
              {specs.landmarkKm} km · {specs.landmarkName}
            </span>
            <span className="searchResult__amenity">
              {specs.depositPercent}% deposit · escrow
            </span>
          </div>
        )}

        <div className="searchResult__bottom">
          <div className="searchResult__rating">
            <StarIcon fontSize="small" /> <strong>{stay.star}</strong>
            <span>({stay.reviews} reviews)</span>
          </div>
          <div className="searchResult__meta">
            <span><PeopleIcon fontSize="small" /> {stay.guests} guests</span>
            <span><BedIcon fontSize="small" /> {stay.bedrooms} beds</span>
            <span><BathtubIcon fontSize="small" /> {stay.baths} baths</span>
          </div>
        </div>
      </div>

      <div className="searchResult__priceCol">
        <strong>{formatKes(stay.pricePerNight)}</strong>
        <span>/ night</span>
        <Link
          to={`/listing/${stay.id}`}
          className="btn btn--primary btn--sm searchResult__viewBtn"
        >
          View BNB
        </Link>
      </div>
    </article>
  );
}

export default SearchResult;