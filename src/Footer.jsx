import React from "react";
import "./Footer.css";
import { Link } from "react-router-dom";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <strong>StayFinder KE</strong>
            <p>
              Kenya’s modern BNB finder — Nairobi apartments, coastal beach
              houses, bed & breakfasts and upcountry cottages priced in KES.
            </p>
          </div>

          <div className="footer__col">
            <h4>Popular destinations</h4>
            <Link to="/search?q=Kilimani">Kilimani, Nairobi</Link>
            <Link to="/search?q=Nyali">Nyali, Mombasa</Link>
            <Link to="/search?q=Diani">Diani Beach</Link>
            <Link to="/search?q=Naivasha">Naivasha</Link>
            <Link to="/search?q=Nyeri">Nyeri</Link>
          </div>

          <div className="footer__col">
            <h4>Explore</h4>
            <Link to="/search">All Kenyan BNBs</Link>
            <Link to="/wishlist">Saved stays</Link>
            <Link to="/trips">My trips</Link>
            <Link to="/host">Become a host</Link>
          </div>

          <div className="footer__col">
            <h4>Support</h4>
            <span>Nairobi, Kenya</span>
            <span>+254 700 000 000</span>
            <span>hello@stayfinder.co.ke</span>
            <span>M-Pesa · Visa · Mastercard</span>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            © {year} StayFinder KE · Demo project for the Kenyan BNB market.
          </p>
          <p>Privacy · Terms · Sitemap · Company Details</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;