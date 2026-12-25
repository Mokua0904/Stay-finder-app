import React, { useState } from "react";
import "./Header.css";
import SearchIcon from "@mui/icons-material/Search";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Link, useNavigate } from "react-router-dom";
import { useStays } from "./StaysContext";

function Header() {
  const navigate = useNavigate();
  const { favorites } = useStays();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    setMobileOpen(false);
    if (!q) {
      navigate("/search");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  function openMenu(e) {
    setAnchorEl(e.currentTarget);
  }
  function closeMenu() {
    setAnchorEl(null);
  }
  function go(path) {
    closeMenu();
    setMobileOpen(false);
    navigate(path);
  }

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__brand" onClick={() => setMobileOpen(false)}>
          <span className="header__mark">SF</span>
          <span className="header__name">
            StayFinder <span className="header__ke">KE</span>
          </span>
        </Link>

        <form className="header__search" onSubmit={handleSearch}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kilimani, Diani, Naivasha..."
          />
          <button type="submit" className="header__searchBtn" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <nav className="header__nav">
          <Link to="/search" className="header__link">
            Explore
          </Link>
          <Link to="/trips" className="header__link">
            Trips
          </Link>
          <Link to="/wishlist" className="header__link header__wish">
            <FavoriteBorderIcon fontSize="small" />
            Wishlist
            {favorites.length > 0 && (
              <span className="header__badge">{favorites.length}</span>
            )}
          </Link>
          <Link to="/host" className="header__hostBtn">
            Become a host
          </Link>
          <Avatar onClick={openMenu} className="header__avatar">
            K
          </Avatar>
          <Menu anchorEl={anchorEl} open={menuOpen} onClose={closeMenu}>
            <MenuItem onClick={() => go("/trips")}>My trips</MenuItem>
            <MenuItem onClick={() => go("/wishlist")}>
              Wishlist ({favorites.length})
            </MenuItem>
            <MenuItem onClick={() => go("/host")}>Host dashboard</MenuItem>
            <MenuItem onClick={() => go("/host")}>List your BNB</MenuItem>
            <MenuItem onClick={closeMenu}>Sign in (demo)</MenuItem>
          </Menu>
        </nav>

        <button
          type="button"
          className="header__menuBtn"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {mobileOpen && (
        <div className="header__mobile">
          <Link to="/search" onClick={() => setMobileOpen(false)}>
            Explore BNBs
          </Link>
          <Link to="/trips" onClick={() => setMobileOpen(false)}>
            My trips
          </Link>
          <Link to="/wishlist" onClick={() => setMobileOpen(false)}>
            Wishlist ({favorites.length})
          </Link>
          <Link to="/host" onClick={() => setMobileOpen(false)}>
            Become a host
          </Link>
        </div>
      )}
    </header>
  );
}

export default Header;