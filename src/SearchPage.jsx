import React, { useEffect, useMemo, useState } from "react";
import "./SearchPage.css";
import { Link, useSearchParams } from "react-router-dom";
import SearchResult from "./SearchResult";
import {
  KENYA_REGIONS,
  PROPERTY_TYPES,
  POPULAR_AMENITIES,
  POWER_OPTIONS,
  WATER_OPTIONS,
  SECURITY_OPTIONS,
  formatDateRange,
} from "./staysData";
import { useStays } from "./StaysContext";

const WIFI_OPTIONS = [
  { value: "", label: "Any" },
  { value: "20", label: "20+ Mbps" },
  { value: "35", label: "35+ Mbps" },
  { value: "50", label: "50+ Mbps" },
  { value: "80", label: "80+ Mbps" },
];

const LANDMARK_OPTIONS = [
  { value: "", label: "Any" },
  { value: "1", label: "Within 1 km" },
  { value: "2", label: "Within 2 km" },
  { value: "5", label: "Within 5 km" },
];

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { stays } = useStays();

  const q = (searchParams.get("q") || "").trim();
  const type = searchParams.get("type") || "All";
  const region = searchParams.get("region") || "All";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const guests = searchParams.get("guests") || "";
  const start = searchParams.get("start") || "";
  const end = searchParams.get("end") || "";
  const superhost = searchParams.get("superhost") === "1";
  const verifiedOnly = searchParams.get("verified") === "1";
  const power = searchParams.get("power") || "any";
  const water = searchParams.get("water") || "any";
  const security = searchParams.get("security") || "any";
  const wifiMin = searchParams.get("wifiMin") || "";
  const landmarkMax = searchParams.get("landmarkMax") || "";
  const amenitiesStr = searchParams.get("amenities") || "";
  const sort = searchParams.get("sort") || "recommended";

  const selectedAmenities = amenitiesStr ? amenitiesStr.split(",").filter(Boolean) : [];
  const [queryInput, setQueryInput] = useState(q);

  useEffect(() => { setQueryInput(q); }, [q]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    const defaults = { type: "All", region: "All", sort: "recommended", power: "any", water: "any", security: "any" };
    const v = value == null ? "" : String(value).trim();
    if (!v || v === defaults[key]) next.delete(key);
    else next.set(key, v);
    setSearchParams(next);
  }

  function handleQuerySubmit(e) {
    e.preventDefault();
    updateParam("q", queryInput.trim());
  }

  function toggleAmenity(a) {
    const next = selectedAmenities.includes(a)
      ? selectedAmenities.filter((x) => x !== a)
      : [...selectedAmenities, a];
    updateParam("amenities", next.join(","));
  }

  const filtered = useMemo(() => {
    let list = [...stays];
    const qLower = q.toLowerCase();

    if (qLower) {
      list = list.filter((stay) =>
        [stay.title, stay.location, stay.region, stay.type, stay.description, stay.host, ...(stay.amenities || [])]
          .join(" ").toLowerCase().includes(qLower)
      );
    }
    if (type !== "All") list = list.filter((s) => s.type === type);
    if (region !== "All") list = list.filter((s) => s.region === region);
    if (superhost) list = list.filter((s) => s.superhost);
    if (verifiedOnly) list = list.filter((s) => s.verification?.status === "verified");
    if (power !== "any") list = list.filter((s) => s.specs?.powerBackup === power);
    if (water !== "any") list = list.filter((s) => s.specs?.waterSource === water);
    if (security !== "any") list = list.filter((s) => (s.specs?.security || []).includes(security));
    if (wifiMin) list = list.filter((s) => Number(s.specs?.wifiMbps ?? 0) >= Number(wifiMin));
    if (landmarkMax) list = list.filter((s) => Number(s.specs?.landmarkKm ?? 999) <= Number(landmarkMax));

    if (selectedAmenities.length > 0) {
      list = list.filter((s) => selectedAmenities.every((a) => (s.amenities || []).includes(a)));
    }

    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;
    if (minP !== null && !Number.isNaN(minP)) list = list.filter((s) => s.pricePerNight >= minP);
    if (maxP !== null && !Number.isNaN(maxP)) list = list.filter((s) => s.pricePerNight <= maxP);

    const g = guests ? Number(guests) : null;
    if (g !== null && !Number.isNaN(g)) list = list.filter((s) => s.guests >= g);

    if (sort === "price-asc") list.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sort === "price-desc") list.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sort === "rating") list.sort((a, b) => b.star - a.star);
    else if (sort === "reviews") list.sort((a, b) => b.reviews - a.reviews);

    return list;
  }, [stays, q, type, region, minPrice, maxPrice, guests, superhost, verifiedOnly, power, water, security, wifiMin, landmarkMax, amenitiesStr, sort]);

  const summary = [
    `${filtered.length} stay${filtered.length === 1 ? "" : "s"}`,
    type !== "All" ? type : null,
    region !== "All" ? region : null,
    verifiedOnly ? "Verified only" : null,
    formatDateRange(start, end),
    guests ? `${guests} guest${Number(guests) === 1 ? "" : "s"}` : null,
  ].filter(Boolean).join(" · ");

  const hasActiveFilters =
    Boolean(q) || type !== "All" || region !== "All" || Boolean(minPrice) || Boolean(maxPrice) ||
    Boolean(guests) || Boolean(start) || Boolean(end) || superhost || verifiedOnly ||
    power !== "any" || water !== "any" || security !== "any" || Boolean(wifiMin) || Boolean(landmarkMax) ||
    selectedAmenities.length > 0;

  function clearAll() {
    setSearchParams({});
    setQueryInput("");
  }

  return (
    <div className="searchPage">
      <div className="searchPage__top container">
        <div>
          <p className="eyebrow">Kenya BNBs & apartments</p>
          <h1>{region !== "All" ? `Stays in ${region}` : "Stays in Kenya"}</h1>
          <p className="searchPage__summary">{summary}</p>
        </div>
        <Link to="/" className="searchPage__homeLink">← Back to home</Link>
      </div>

      <div className="searchPage__layout container">
        <aside className="searchPage__sidebar">
          <div className="filterCard">
            <h3>Search</h3>
            <form className="searchPage__searchForm" onSubmit={handleQuerySubmit}>
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Area, BNB or city"
              />
              <button type="submit" className="btn btn--primary btn--sm">Go</button>
            </form>
          </div>

          <div className="filterCard">
            <h3>Dates & guests</h3>
            <label className="field">
              Check-in
              <input type="date" value={start} onChange={(e) => updateParam("start", e.target.value)} />
            </label>
            <label className="field">
              Check-out
              <input type="date" value={end} onChange={(e) => updateParam("end", e.target.value)} />
            </label>
            <label className="field">
              Guests
              <input type="number" min="1" value={guests} onChange={(e) => updateParam("guests", e.target.value)} placeholder="Any" />
            </label>
          </div>

          <div className="filterCard">
            <h3>Trust & verification</h3>
            <label className="checkRow">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => updateParam("verified", e.target.checked ? "1" : "")}
              />
              Verified listings only
            </label>
            <button
              type="button"
              className={`chip ${superhost ? "chip--active" : ""}`}
              onClick={() => updateParam("superhost", superhost ? "" : "1")}
              style={{ marginTop: 6 }}
            >
              Superhost only
            </button>
          </div>

          <div className="filterCard">
            <h3>Real specs</h3>
            <label className="field">
              Power backup
              <select value={power} onChange={(e) => updateParam("power", e.target.value)}>
                {POWER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Water source
              <select value={water} onChange={(e) => updateParam("water", e.target.value)}>
                {WATER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Security
              <select value={security} onChange={(e) => updateParam("security", e.target.value)}>
                {SECURITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Minimum WiFi speed
              <select value={wifiMin} onChange={(e) => updateParam("wifiMin", e.target.value)}>
                {WIFI_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Distance to landmark
              <select value={landmarkMax} onChange={(e) => updateParam("landmarkMax", e.target.value)}>
                {LANDMARK_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="filterCard">
            <h3>Property type</h3>
            <div className="searchPage__chipRow">
              <button
                type="button"
                className={`chip ${type === "All" ? "chip--active" : ""}`}
                onClick={() => updateParam("type", "All")}
              >
                All
              </button>
              {PROPERTY_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${type === t ? "chip--active" : ""}`}
                  onClick={() => updateParam("type", t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="filterCard">
            <h3>Region</h3>
            <label className="field">
              County / area
              <select value={region} onChange={(e) => updateParam("region", e.target.value)}>
                <option value="All">All regions</option>
                {KENYA_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="filterCard">
            <h3>Price per night (KES)</h3>
            <div className="searchPage__priceRow">
              <label className="field">
                Min
                <input type="number" min="0" value={minPrice} onChange={(e) => updateParam("minPrice", e.target.value)} placeholder="0" />
              </label>
              <label className="field">
                Max
                <input type="number" min="0" value={maxPrice} onChange={(e) => updateParam("maxPrice", e.target.value)} placeholder="Any" />
              </label>
            </div>
          </div>

          <div className="filterCard">
            <h3>Amenities</h3>
            {POPULAR_AMENITIES.map((a) => (
              <label key={a} className="checkRow">
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(a)}
                  onChange={() => toggleAmenity(a)}
                />
                {a}
              </label>
            ))}
          </div>
        </aside>

        <main className="searchPage__results">
          <div className="searchPage__resultsBar">
            <span className="searchPage__count">
              {filtered.length} stay{filtered.length === 1 ? "" : "s"} found
            </span>
            <select value={sort} onChange={(e) => updateParam("sort", e.target.value)}>
              <option value="recommended">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="reviews">Most Reviewed</option>
            </select>
            {hasActiveFilters && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearAll}>
                Clear filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="searchPage__empty">
              <h3>No BNBs match your search</h3>
              <p>Try a different area like Kilimani, Diani, Naivasha or Nyeri, or clear the filters.</p>
              <button type="button" className="btn btn--primary" onClick={clearAll}>
                Reset search
              </button>
            </div>
          ) : (
            filtered.map((stay) => <SearchResult key={stay.id} stay={stay} />)
          )}
        </main>
      </div>
    </div>
  );
}

export default SearchPage;