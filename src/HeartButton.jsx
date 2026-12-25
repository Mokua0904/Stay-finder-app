import React, { useState } from "react";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import "./HeartButton.css";

export default function HeartButton({
  liked,
  onToggle,
  className = "",
  ariaLabel,
}) {
  const [popping, setPopping] = useState(false);

  function handleClick(e) {
    e.preventDefault();
    e.stopPropagation();
    setPopping(true);
    onToggle();
    window.setTimeout(() => setPopping(false), 360);
  }

  return (
    <button
      type="button"
      className={`heartBtn ${liked ? "heartBtn--liked" : ""} ${
        popping ? "heartBtn--pop" : ""
      } ${className}`}
      onClick={handleClick}
      aria-label={ariaLabel || (liked ? "Unlike" : "Like")}
      aria-pressed={liked}
    >
      {liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
    </button>
  );
}