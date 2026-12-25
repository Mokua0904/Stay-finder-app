import React, { useEffect } from "react";
import "./App.css";
import Home from "./Home.jsx";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import SearchPage from "./SearchPage.jsx";
import ListingDetail from "./ListingDetail.jsx";
import Wishlist from "./Wishlist.jsx";
import Trips from "./Trips.jsx";
import Host from "./Host.jsx";
import Toasts from "./Toasts.jsx";
import { TrustStyles } from "./trustUi";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="notFound container">
      <h1>404 · Pole, page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="notFound__link">
        Back to StayFinder KE
      </Link>
    </div>
  );
}

function App() {
  return (
    <div className="app">
      <TrustStyles />
      <Router>
        <ScrollToTop />
        <Header />
        <main className="app__main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/host" element={<Host />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <Toasts />
      </Router>
    </div>
  );
}

export default App;