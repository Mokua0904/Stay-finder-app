import React from "react";
import "./Wishlist.css";
import { Link } from "react-router-dom";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import Card from "./Card";
import { useStays } from "./StaysContext";

function Wishlist() {
  const { stays, favorites } = useStays();
  const saved = stays.filter((s) => favorites.includes(s.id));

  return (
    <div className="wishlist container">
      <div className="wishlist__head">
        <p className="eyebrow">Wishlist</p>
        <h1>Your saved Kenyan BNBs</h1>
        <p>
          {saved.length} saved propert{saved.length === 1 ? "y" : "ies"}
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="wishlist__empty">
          <FavoriteBorderIcon />
          <h3>No saved stays yet</h3>
          <p>
            Tap the heart on any Kenyan BNB, apartment or beach house to keep it
            here for later.
          </p>
          <Link to="/search" className="btn btn--primary">
            Browse Kenyan BNBs
          </Link>
        </div>
      ) : (
        <div className="wishlist__grid">
          {saved.map((stay) => (
            <Card key={stay.id} stay={stay} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;