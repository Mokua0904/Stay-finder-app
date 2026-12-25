import React, { useEffect, useState } from "react";
import "./ListingDetail.css";
import { Link, useParams } from "react-router-dom";
import {
  format,
  addDays,
  parseISO,
  isValid,
  differenceInCalendarDays,
} from "date-fns";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import StarIcon from "@mui/icons-material/Star";
import PlaceIcon from "@mui/icons-material/Place";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ShareIcon from "@mui/icons-material/Share";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { formatKes, FALLBACK_GALLERY, SAMPLE_REVIEWS } from "./staysData";
import { useStays } from "./StaysContext";
import AmenityIcon from "./AmenityIcon";
import Card from "./Card";
import BookingModal from "./BookingModal";
import {
  TrustStyles,
  TrustBadge,
  HostTrustCard,
  ListingVerificationCard,
  SpecGrid,
  WhatsAppButton,
  ViewingRequestModal,
} from "./trustUi";

const HOUSE_RULES = [
  "Check-in: 2:00 PM – 9:00 PM",
  "Check-out: 10:00 AM",
  "No parties or events",
  "No smoking indoors",
  "Pets on request",
];

function ListingDetail() {
  const { id } = useParams();
  const { stays, getStayById, isFavorite, toggleFavorite, notify } = useStays();

  const today = new Date();
  const [checkIn, setCheckIn] = useState(
    format(addDays(today, 1), "yyyy-MM-dd")
  );
  const [checkOut, setCheckOut] = useState(
    format(addDays(today, 3), "yyyy-MM-dd")
  );
  const [guests, setGuests] = useState(2);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);

  const stay = getStayById(id);

  useEffect(() => {
    if (stay && guests > (stay.guests || 1)) {
      setGuests(stay.guests || 1);
    }
  }, [stay, guests]);

  if (!stay) {
    return (
      <div className="listingDetail listingDetail--missing container">
        <h2>Listing not found</h2>
        <p>This BNB may have been removed or the link is incorrect.</p>
        <Link to="/" className="btn btn--primary">
          Back to StayFinder KE
        </Link>
      </div>
    );
  }

  const sDate = checkIn ? parseISO(checkIn) : null;
  const eDate = checkOut ? parseISO(checkOut) : null;
  const nights =
    sDate && eDate && isValid(sDate) && isValid(eDate)
      ? Math.max(1, differenceInCalendarDays(eDate, sDate))
      : 1;

  const pricePerNight = Number(stay.pricePerNight) || 0;
  const subtotal = pricePerNight * nights;
  const cleaningFee = 2500;
  const serviceFee = Math.round(subtotal * 0.08);
  const damageDeposit = 5000;
  const total = subtotal + cleaningFee + serviceFee + damageDeposit;
  const depositPercent = stay.specs?.depositPercent ?? 40;
  const depositNow = Math.round(total * (depositPercent / 100));
  const balanceAtCheckIn = total - depositNow;

  const rawGallery = [stay.img, ...(stay.gallery || [])].filter(Boolean);
  const gallery = Array.from(new Set(rawGallery));
  let gi = 0;
  while (gallery.length < 5) {
    gallery.push(FALLBACK_GALLERY[gi % FALLBACK_GALLERY.length]);
    gi += 1;
  }
  gallery.splice(5);

  const saved = isFavorite(stay.id);

  const startIdx =
    stay.id.split("").reduce((n, c) => n + c.charCodeAt(0), 0) %
    SAMPLE_REVIEWS.length;
  const reviews = [0, 1, 2].map(
    (i) => SAMPLE_REVIEWS[(startIdx + i) % SAMPLE_REVIEWS.length]
  );

  const similar = stays
    .filter((s) => s.id !== stay.id)
    .sort(
      (a, b) =>
        Number(b.region === stay.region) - Number(a.region === stay.region) ||
        Number(b.type === stay.type) - Number(a.type === stay.type)
    )
    .slice(0, 3);

  const hostInitials = (stay.hostProfile?.name || stay.host || "StayFinder Host")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isNairobi = stay.region === "Nairobi";

  function handleCheckIn(value) {
    setCheckIn(value);
    if (!value) return;
    const s = parseISO(value);
    if (!isValid(s)) return;
    const e = checkOut ? parseISO(checkOut) : null;
    if (!e || !isValid(e) || e <= s) {
      setCheckOut(format(addDays(s, 1), "yyyy-MM-dd"));
    }
  }

  function handleCheckOut(value) {
    if (!value) {
      setCheckOut("");
      return;
    }
    const s = checkIn ? parseISO(checkIn) : null;
    const e = parseISO(value);
    if (s && isValid(s) && isValid(e) && e <= s) {
      setCheckOut(format(addDays(s, 1), "yyyy-MM-dd"));
    } else {
      setCheckOut(value);
    }
  }

  function handleShare() {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => notify("Listing link copied"))
        .catch(() => notify("Could not copy link", "error"));
    } else {
      notify("Copy the URL from your browser", "error");
    }
  }

  return (
    <div className="listingDetail">
      <TrustStyles />
      <div className="container">
        <Link to="/search" className="listingDetail__back">
          <ArrowBackIcon fontSize="small" /> Back to search
        </Link>

        <div className="listingDetail__head">
          <div>
            <div style={{ marginBottom: 8 }}>
              <TrustBadge stay={stay} />
            </div>
            <h1>{stay.title}</h1>
            <div className="listingDetail__meta">
              <span>
                <StarIcon fontSize="small" /> <strong>{stay.star}</strong> (
                {stay.reviews} reviews)
              </span>
              <span>
                <PlaceIcon fontSize="small" /> {stay.location}
              </span>
              <span>{stay.type}</span>
            </div>
          </div>

          <div className="listingDetail__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => toggleFavorite(stay.id)}
            >
              {saved ? (
                <FavoriteIcon fontSize="small" />
              ) : (
                <FavoriteBorderIcon fontSize="small" />
              )}
              {saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={handleShare}
            >
              <ShareIcon fontSize="small" /> Share
            </button>
          </div>
        </div>

        <div className="listingDetail__gallery">
          <img
            className="listingDetail__galleryMain"
            src={gallery[0]}
            alt={stay.title}
          />
          <div className="listingDetail__galleryGrid">
            {gallery.slice(1, 5).map((url, i) => (
              <img key={i} src={url} alt={`${stay.title} ${i + 2}`} />
            ))}
          </div>
        </div>

        <div className="listingDetail__layout">
          <div>
            <div className="listingDetail__host">
              <div className="listingDetail__avatar">{hostInitials}</div>
              <div>
                <h2>Hosted by {stay.hostProfile?.name || stay.host}</h2>
                <p>
                  {stay.superhost ? "Superhost · " : ""}
                  {stay.hostProfile?.completedStays ?? stay.hostYears}+ stays
                  hosted · {stay.region}
                </p>
              </div>
            </div>

            <HostTrustCard stay={stay} />
            <ListingVerificationCard stay={stay} />

            <p className="listingDetail__description">{stay.description}</p>

            <div className="listingDetail__block">
              <h3>Real specs (what's actually there)</h3>
              <SpecGrid specs={stay.specs} />
            </div>

            <div className="listingDetail__block">
              <h3>What this BNB offers</h3>
              <div className="listingDetail__amenities">
                {(stay.amenities || []).map((a) => (
                  <div key={a} className="listingDetail__amenity">
                    <AmenityIcon name={a} fontSize="small" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="listingDetail__block">
              <h3>House rules & escrow terms</h3>
              <ul className="listingDetail__rules">
                {HOUSE_RULES.map((r) => (
                  <li key={r}>
                    <CheckCircleIcon fontSize="small" />
                    {r}
                  </li>
                ))}
                <li>
                  <CheckCircleIcon fontSize="small" />
                  {depositPercent}% deposit held in escrow until you confirm the
                  stay matched the listing
                </li>
                <li>
                  <CheckCircleIcon fontSize="small" />
                  Refundable damage deposit of {formatKes(damageDeposit)} — held
                  separately and returned within 48h of check-out if no damage
                </li>
              </ul>
            </div>

            <div className="listingDetail__block">
              <h3>Location</h3>
              <div className="listingDetail__locationCard">
                <strong>
                  {stay.region}, Kenya · {stay.specs?.landmarkKm ?? 0} km from{" "}
                  {stay.specs?.landmarkName}
                </strong>
                <p>
                  {stay.location}. Exact address and directions are shared after
                  booking confirmation.
                </p>
              </div>
            </div>

            <div className="listingDetail__block">
              <h3>
                Reviews · {stay.star} ★ ({stay.reviews})
              </h3>
              <div className="listingDetail__reviews">
                {reviews.map((r, i) => (
                  <div key={i} className="review">
                    <div className="review__top">
                      <strong>{r.name}</strong>
                      <span>
                        {r.from} · {r.date} · {r.staysBooked} stay
                        {r.staysBooked === 1 ? "" : "s"} booked
                      </span>
                    </div>
                    <div className="review__stars">★ {r.rating}</div>
                    <p>{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="listingDetail__booking">
            <div className="listingDetail__priceRow">
              <div>
                <span className="listingDetail__price">
                  {formatKes(pricePerNight)}
                </span>{" "}
                <span>/ night</span>
              </div>
              <span className="listingDetail__rating">
                <StarIcon fontSize="small" /> {stay.star}
              </span>
            </div>

            <div className="listingDetail__dates">
              <label className="field">
                Check-in
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => handleCheckIn(e.target.value)}
                />
              </label>
              <label className="field">
                Check-out
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => handleCheckOut(e.target.value)}
                />
              </label>
            </div>

            <label className="field">
              Guests
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                {Array.from(
                  { length: Math.max(1, stay.guests || 1) },
                  (_, i) => i + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {n} guest{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="btn btn--primary listingDetail__reserve"
              onClick={() => setBookingOpen(true)}
            >
              Reserve · {formatKes(depositNow)} deposit
            </button>
            <p className="listingDetail__note">
              Pay {depositPercent}% deposit now. Balance of{" "}
              {formatKes(balanceAtCheckIn)} at check-in. Funds held in escrow
              until you confirm the stay.
            </p>

            <div className="listingDetail__breakdown">
              <div>
                <span>
                  {formatKes(pricePerNight)} × {nights} night
                  {nights === 1 ? "" : "s"}
                </span>
                <span>{formatKes(subtotal)}</span>
              </div>
              <div>
                <span>Cleaning & turnover fee</span>
                <span>{formatKes(cleaningFee)}</span>
              </div>
              <div>
                <span>Service fee (8%)</span>
                <span>{formatKes(serviceFee)}</span>
              </div>
              <div>
                <span>Refundable damage deposit</span>
                <span>{formatKes(damageDeposit)}</span>
              </div>
              <div className="listingDetail__totalRow">
                <strong>Total (KES)</strong>
                <strong>{formatKes(total)}</strong>
              </div>
              <div className="listingDetail__totalRow">
                <strong>Deposit now ({depositPercent}%)</strong>
                <strong>{formatKes(depositNow)}</strong>
              </div>
              <div>
                <span>Balance at check-in</span>
                <span>{formatKes(balanceAtCheckIn)}</span>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              <WhatsAppButton
                stay={stay}
                checkIn={checkIn}
                checkOut={checkOut}
                guests={guests}
              />
              {isNairobi && (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setViewingOpen(true)}
                >
                  <VisibilityIcon fontSize="small" /> Request a viewing before
                  paying
                </button>
              )}
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="listingDetail__similar">
            <div className="sectionHead">
              <h2>Similar Kenya BNBs</h2>
              <Link to="/search">See all →</Link>
            </div>
            <div className="listingDetail__similarGrid">
              {similar.map((s) => (
                <Card key={s.id} stay={s} />
              ))}
            </div>
          </section>
        )}
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        stay={stay}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        nights={nights}
        subtotal={subtotal}
        cleaningFee={cleaningFee}
        serviceFee={serviceFee}
        damageDeposit={damageDeposit}
        total={total}
        depositNow={depositNow}
        balanceAtCheckIn={balanceAtCheckIn}
        depositPercent={depositPercent}
      />

      <ViewingRequestModal
        open={viewingOpen}
        onClose={() => setViewingOpen(false)}
        stay={stay}
      />
    </div>
  );
}

export default ListingDetail;