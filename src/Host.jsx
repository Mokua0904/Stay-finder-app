import React, { useState } from "react";
import "./Host.css";
import { Link, useNavigate } from "react-router-dom";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PaymentsIcon from "@mui/icons-material/Payments";
import StarIcon from "@mui/icons-material/Star";
import {
  KENYA_REGIONS,
  PROPERTY_TYPES,
  POPULAR_AMENITIES,
  POWER_LABELS,
  WATER_LABELS,
  CHECKIN_LABELS,
  formatKes,
} from "./staysData";
import { useStays } from "./StaysContext";
import { PendingPill, TrustBadge } from "./trustUi";

const DEFAULT_HOST_IMG =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80";

const POWER_CHOICES = ["solar+gen", "solar", "gen", "none"].map((v) => ({
  value: v,
  label: POWER_LABELS[v],
}));
const WATER_CHOICES = ["borehole", "county", "tank", "mixed"].map((v) => ({
  value: v,
  label: WATER_LABELS[v],
}));
const CHECKIN_CHOICES = ["self", "host", "guard"].map((v) => ({
  value: v,
  label: CHECKIN_LABELS[v],
}));
const SECURITY_CHOICES = [
  { value: "guard", label: "Guard" },
  { value: "cctv", label: "CCTV" },
  { value: "alarm", label: "Alarm" },
];

function Host() {
  const navigate = useNavigate();
  const { stays, bookings, addStay, notify } = useStays();

  const [form, setForm] = useState({
    title: "",
    type: PROPERTY_TYPES[0],
    region: KENYA_REGIONS[0],
    location: "",
    pricePerNight: 10000,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    host: "",
    hostPhone: "",
    description: "",
    img: DEFAULT_HOST_IMG,
    wifiMbps: 25,
    powerBackup: "solar+gen",
    waterSource: "borehole",
    checkinType: "host",
    landmarkName: "",
    landmarkKm: 1,
    depositPercent: 40,
  });

  const [amenities, setAmenities] = useState([
    "Free WiFi",
    "Free Parking",
    "24/7 Security",
  ]);
  const [security, setSecurity] = useState(["guard", "cctv"]);
  const [error, setError] = useState("");

  const myListings = stays.filter((s) => s.isCustom);
  const myBookings = bookings.filter((b) =>
    myListings.some((l) => l.id === b.stayId)
  );
  const earnings = myBookings
    .filter((b) => b.status === "Confirmed")
    .reduce((sum, b) => sum + (b.depositNow || 0), 0);

  function handleChange(e) {
    const { name, value } = e.target;
    const numeric = [
      "pricePerNight", "guests", "bedrooms", "beds", "baths",
      "wifiMbps", "landmarkKm", "depositPercent",
    ];
    setForm((prev) => ({
      ...prev,
      [name]: numeric.includes(name) ? Number(value) : value,
    }));
  }

  function toggleAmenity(a) {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  }

  function toggleSecurity(v) {
    setSecurity((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.location.trim() ||
      !form.description.trim() ||
      Number(form.pricePerNight) <= 0
    ) {
      setError("Please fill in title, location, description and a valid price.");
      return;
    }

    if (form.hostPhone.replace(/\D/g, "").length < 9) {
      setError("Enter a valid WhatsApp phone number (e.g. 0712 345 678).");
      return;
    }

    setError("");

    const id = addStay({
      ...form,
      title: form.title.trim(),
      location: `${form.location.trim()}, ${form.region}`,
      description: form.description.trim(),
      host: form.host.trim() || "StayFinder Host",
      hostPhone: form.hostPhone.replace(/\D/g, ""),
      pricePerNight: Number(form.pricePerNight),
      guests: Number(form.guests),
      bedrooms: Number(form.bedrooms),
      beds: Number(form.beds),
      baths: Number(form.baths),
      wifiMbps: Number(form.wifiMbps),
      powerBackup: form.powerBackup,
      waterSource: form.waterSource,
      security,
      checkinType: form.checkinType,
      landmarkName: form.landmarkName.trim() || "Town centre",
      landmarkKm: Number(form.landmarkKm),
      depositPercent: Number(form.depositPercent),
      amenities,
    });

    notify("Your BNB is live · verification pending");
    navigate(`/listing/${id}`);
  }

  return (
    <div className="hostPage container">
      <div className="hostPage__hero">
        <div>
          <p className="eyebrow">Host on StayFinder KE</p>
          <h1>Turn your Kenyan property into a BNB</h1>
          <p>
            Reach guests looking for Nairobi apartments, coastal BNBs in
            Mombasa and Diani, or upcountry cottages in Naivasha, Nyeri and
            Kisumu. New listings show a <strong>Pending verification</strong>{" "}
            badge until our team inspects the property.
          </p>
        </div>

        <div className="hostPage__stats">
          <div className="hostStat">
            <HomeWorkIcon />
            <div>
              <span>My listings</span>
              <strong>{myListings.length}</strong>
            </div>
          </div>
          <div className="hostStat">
            <EventAvailableIcon />
            <div>
              <span>Bookings</span>
              <strong>{myBookings.length}</strong>
            </div>
          </div>
          <div className="hostStat">
            <PaymentsIcon />
            <div>
              <span>Escrow held</span>
              <strong>{formatKes(earnings)}</strong>
            </div>
          </div>
          <div className="hostStat">
            <StarIcon />
            <div>
              <span>Rating</span>
              <strong>{myListings.length ? "5.0" : "—"}</strong>
            </div>
          </div>
        </div>
      </div>

      {myListings.length > 0 && (
        <section className="hostPage__section">
          <div className="hostPage__sectionHead">
            <h2>My listings</h2>
            <span>
              {myListings.length} live propert{myListings.length === 1 ? "y" : "ies"}
            </span>
          </div>
          <div className="hostPage__listingGrid">
            {myListings.map((l) => (
              <Link key={l.id} to={`/listing/${l.id}`} className="hostListing">
                <img src={l.img} alt={l.title} />
                <div>
                  <span className="hostListing__badgeWrap">
                    {l.verification?.status === "verified" ? (
                      <TrustBadge stay={l} small />
                    ) : (
                      <PendingPill small />
                    )}
                  </span>
                  <h3>{l.title}</h3>
                  <p>{l.location}</p>
                  <strong>{formatKes(l.pricePerNight)} / night</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="hostPage__layout">
        <form className="hostPage__form" onSubmit={handleSubmit}>
          <h2>Add a new listing</h2>

          <label className="field">
            Listing title
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Malindi Ocean Breeze BNB"
            />
          </label>

          <div className="hostPage__row">
            <label className="field">
              Property type
              <select name="type" value={form.type} onChange={handleChange}>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Region / County
              <select name="region" value={form.region} onChange={handleChange}>
                {KENYA_REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            Specific location / neighbourhood
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Diani Beach, Kwale"
            />
          </label>

          <div className="hostPage__row">
            <label className="field">
              Price per night (KES)
              <input
                type="number"
                min="1500"
                step="500"
                name="pricePerNight"
                value={form.pricePerNight}
                onChange={handleChange}
              />
            </label>
            <label className="field">
              Max guests
              <input type="number" min="1" name="guests" value={form.guests} onChange={handleChange} />
            </label>
          </div>

          <div className="hostPage__row">
            <label className="field">
              Bedrooms
              <input type="number" min="1" name="bedrooms" value={form.bedrooms} onChange={handleChange} />
            </label>
            <label className="field">
              Beds
              <input type="number" min="1" name="beds" value={form.beds} onChange={handleChange} />
            </label>
            <label className="field">
              Bathrooms
              <input type="number" min="1" name="baths" value={form.baths} onChange={handleChange} />
            </label>
          </div>

          <div className="hostPage__row">
            <label className="field">
              Host name
              <input
                name="host"
                value={form.host}
                onChange={handleChange}
                placeholder="e.g. Amina Juma"
              />
            </label>
            <label className="field">
              Host WhatsApp phone
              <input
                name="hostPhone"
                value={form.hostPhone}
                onChange={handleChange}
                placeholder="0712 345 678"
              />
            </label>
          </div>

          <label className="field">
            Description
            <textarea
              rows="4"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the views, nearby malls or beaches, breakfast, backup power, M-Pesa payment terms..."
            />
          </label>

          <label className="field">
            Main image URL
            <input name="img" value={form.img} onChange={handleChange} />
          </label>

          <h3 className="hostPage__subhead">Real specs (shown to guests)</h3>

          <div className="hostPage__row">
            <label className="field">
              WiFi speed (Mbps)
              <input type="number" min="1" name="wifiMbps" value={form.wifiMbps} onChange={handleChange} />
            </label>
            <label className="field">
              Power backup
              <select name="powerBackup" value={form.powerBackup} onChange={handleChange}>
                {POWER_CHOICES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="hostPage__row">
            <label className="field">
              Water source
              <select name="waterSource" value={form.waterSource} onChange={handleChange}>
                {WATER_CHOICES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Check-in type
              <select name="checkinType" value={form.checkinType} onChange={handleChange}>
                {CHECKIN_CHOICES.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="hostPage__row">
            <label className="field">
              Nearest landmark
              <input
                name="landmarkName"
                value={form.landmarkName}
                onChange={handleChange}
                placeholder="e.g. Yaya Centre, Diani Beach Road"
              />
            </label>
            <label className="field">
              Distance to landmark (km)
              <input
                type="number"
                min="0"
                step="0.1"
                name="landmarkKm"
                value={form.landmarkKm}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="hostPage__row">
            <label className="field">
              Deposit % (escrow)
              <input
                type="number"
                min="20"
                max="50"
                step="5"
                name="depositPercent"
                value={form.depositPercent}
                onChange={handleChange}
              />
            </label>
            <div className="field">
              Security
              <div className="hostPage__amenityGrid">
                {SECURITY_CHOICES.map((s) => (
                  <button
                    type="button"
                    key={s.value}
                    className={`chip ${security.includes(s.value) ? "chip--active" : ""}`}
                    onClick={() => toggleSecurity(s.value)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hostPage__amenities">
            <strong>Amenities</strong>
            <div className="hostPage__amenityGrid">
              {POPULAR_AMENITIES.map((a) => (
                <button
                  type="button"
                  key={a}
                  className={`chip ${amenities.includes(a) ? "chip--active" : ""}`}
                  onClick={() => toggleAmenity(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="hostPage__error">{error}</p>}

          <button type="submit" className="btn btn--primary">
            Publish listing
          </button>
        </form>

        <aside className="hostPage__aside">
          <h3>Live preview</h3>
          <div className="hostPreview">
            <img src={form.img || DEFAULT_HOST_IMG} alt="Preview" />
            <div className="hostPreview__body">
              <span className="hostPreview__type">{form.type}</span>
              <h4>{form.title || "Your BNB title"}</h4>
              <p>{form.location || `${form.region}, Kenya`}</p>
              <strong>{formatKes(Number(form.pricePerNight) || 0)} / night</strong>
              <div className="hostPreview__specs">
                <span>WiFi {form.wifiMbps} Mbps</span>
                <span>{POWER_LABELS[form.powerBackup]}</span>
                <span>{WATER_LABELS[form.waterSource]}</span>
                <span>{form.landmarkKm} km · {form.landmarkName || "landmark"}</span>
              </div>
              <span className="hostPreview__pending">Pending verification</span>
            </div>
          </div>

          <div className="hostPage__tips">
            <h4>Tips for a great Kenya BNB listing</h4>
            <ul>
              <li>Use clear daylight photos of the bedroom, bathroom and view.</li>
              <li>Mention backup power and WiFi speed for remote workers.</li>
              <li>State M-Pesa deposit terms and check-in instructions clearly.</li>
              <li>Highlight distance to malls, beaches or town centres.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Host;