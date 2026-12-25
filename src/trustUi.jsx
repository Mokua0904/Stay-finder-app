import React, { useState } from "react";
import VerifiedIcon from "@mui/icons-material/Verified";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import ShieldIcon from "@mui/icons-material/Shield";
import WifiIcon from "@mui/icons-material/Wifi";
import BoltIcon from "@mui/icons-material/Bolt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import SecurityIcon from "@mui/icons-material/Security";
import PlaceIcon from "@mui/icons-material/Place";
import KeyIcon from "@mui/icons-material/Key";
import StarIcon from "@mui/icons-material/Star";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { formatKes, ESCROW_META } from "./staysData";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import { useNavigate } from "react-router-dom";
import { useStays } from "./StaysContext";

/* ------------------------- Small pills ------------------------- */

export function VerifiedPill({ small }) {
  return (
    <span className={`tpill tpill--verified ${small ? "tpill--sm" : ""}`}>
      <VerifiedIcon fontSize="inherit" />
      Verified
    </span>
  );
}

export function PendingPill({ small }) {
  return (
    <span className={`tpill tpill--pending ${small ? "tpill--sm" : ""}`}>
      Pending verification
    </span>
  );
}

export function SuperhostPill({ small }) {
  return (
    <span className={`tpill tpill--super ${small ? "tpill--sm" : ""}`}>
      <StarIcon fontSize="inherit" />
      Superhost
    </span>
  );
}

export function TrustBadge({ stay, small = false }) {
  if (!stay?.verification) return null;
  const v = stay.verification;
  if (v.status === "verified") {
    return (
      <span
        className={`tpill tpill--verified ${small ? "tpill--sm" : ""}`}
        title={`Verified ${v.verifiedAt || ""} · ${v.inspectionsCount} inspections`}
      >
        <VerifiedIcon fontSize="inherit" />
        {small ? "Verified" : `Verified · last inspected ${
          v.lastInspectionDate || "—"
        }`}
      </span>
    );
  }
  return <PendingPill small={small} />;
}

/* ------------------------- Host trust card ------------------------- */

export function HostTrustCard({ stay }) {
  const h = stay?.hostProfile;
  if (!h) return null;
  return (
    <div className="trustCard">
      <div className="trustCard__head">
        <strong>{h.name}</strong>
        {stay.verification?.status === "verified" && <VerifiedPill small />}
      </div>
      <ul className="trustCard__list">
        <li>
          <ShieldIcon fontSize="small" />
          {h.idVerified
            ? `ID verified · ${h.idMethod}`
            : "ID not verified"}
        </li>
        <li>
          <KeyIcon fontSize="small" />
          {h.completedStays} completed stays · {h.disputesCount} disputes
        </li>
        <li>
          <StarIcon fontSize="small" />
          {h.responseRate}% response · replies in ~{h.responseTimeMinutes} min
        </li>
        <li>
          <PlaceIcon fontSize="small" />
          Member since {h.memberSince}
        </li>
      </ul>
    </div>
  );
}

export function ListingVerificationCard({ stay }) {
  const v = stay?.verification;
  if (!v) return null;
  return (
    <div className="verificationCard">
      <h4>Listing verification</h4>
      <ul>
        <li>
          <VerifiedIcon fontSize="small" />
          {v.photosVerified
            ? `Photos verified · ${v.photosVerifiedAt} by ${v.photosVerifiedBy}`
            : "Photos not verified"}
        </li>
        <li>
          <VerifiedIcon fontSize="small" />
          {v.locationVerified
            ? `Location verified · ${v.locationVerifiedAt}`
            : "Location not verified"}
        </li>
        <li>
          <VerifiedIcon fontSize="small" />
          {v.inspectionsCount} physical inspections · last{" "}
          {v.lastInspectionDate || "—"}
        </li>
      </ul>
    </div>
  );
}

/* ------------------------- Real specs ------------------------- */

export function SpecGrid({ specs }) {
  if (!specs) return null;
  return (
    <div className="specGrid">
      <div className="specGrid__cell">
        <WifiIcon />
        <div>
          <span>WiFi</span>
          <strong>{specs.wifiMbps} Mbps</strong>
        </div>
      </div>
      <div className="specGrid__cell">
        <BoltIcon />
        <div>
          <span>Power backup</span>
          <strong>{specs.powerBackupLabel}</strong>
        </div>
      </div>
      <div className="specGrid__cell">
        <WaterDropIcon />
        <div>
          <span>Water</span>
          <strong>{specs.waterSourceLabel}</strong>
        </div>
      </div>
      <div className="specGrid__cell">
        <SecurityIcon />
        <div>
          <span>Security</span>
          <strong>{specs.securityLabel}</strong>
        </div>
      </div>
      <div className="specGrid__cell">
        <PlaceIcon />
        <div>
          <span>Nearest landmark</span>
          <strong>
            {specs.landmarkKm} km · {specs.landmarkName}
          </strong>
        </div>
      </div>
      <div className="specGrid__cell">
        <KeyIcon />
        <div>
          <span>Check-in</span>
          <strong>{specs.checkinLabel}</strong>
        </div>
      </div>
    </div>
  );
}

/* ------------------------- WhatsApp deep link ------------------------- */

export function WhatsAppButton({ stay, checkIn, checkOut, guests }) {
  if (!stay?.hostProfile?.phone) return null;
  const h = stay.hostProfile;
  const parts = [
    `Hi ${h.name}, I'm interested in "${stay.title}" (${stay.location}) on StayFinder KE.`,
  ];
  if (checkIn && checkOut) {
    parts.push(`Dates: ${checkIn} → ${checkOut}`);
  }
  if (guests) {
    parts.push(`${guests} guest${Number(guests) === 1 ? "" : "s"}`);
  }
  parts.push(`Listing: ${window.location.origin}/listing/${stay.id}`);
  const text = encodeURIComponent(parts.join(" "));
  const url = `https://wa.me/${h.phone}?text=${text}`;

  return (
    <a
      className="btn whatsappBtn"
      href={url}
      target="_blank"
      rel="noreferrer"
    >
      <WhatsAppIcon fontSize="small" /> Chat on WhatsApp
    </a>
  );
}

/* ------------------------- Escrow timeline ------------------------- */

const ESCROW_ORDER = [
  "pending_payment",
  "deposit_held",
  "balance_due",
  "checked_in",
  "confirmed",
  "funds_released",
];

export function EscrowTimeline({ escrow }) {
  if (!escrow) return null;
  const state = escrow.state;
  const meta = ESCROW_META[state];

  if (state === "disputed" || state === "refunded") {
    return (
      <div className={`escrow escrow--${meta.tone}`}>
        <div className="escrow__head">
          <strong>{meta.label}</strong>
          <p>{meta.description}</p>
        </div>
        <ul className="escrow__events">
          {escrow.events.map((e, i) => (
            <li key={i}>
              <span className={`escrow__dot escrow__dot--${ESCROW_META[e.state].tone}`} />
              <div>
                <strong>{ESCROW_META[e.state].label}</strong>
                <span>
                  {new Date(e.at).toLocaleString("en-KE")} · {e.actor}
                </span>
                {e.note && <p>{e.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const currentIdx = ESCROW_ORDER.indexOf(state);
  return (
    <div className={`escrow escrow--${meta.tone}`}>
      <div className="escrow__head">
        <strong>{meta.label}</strong>
        <p>{meta.description}</p>
      </div>
      <ol className="escrow__steps">
        {ESCROW_ORDER.map((s, i) => {
          const m = ESCROW_META[s];
          const done = i <= currentIdx;
          const active = i === currentIdx;
          return (
            <li
              key={s}
              className={`${done ? "done" : ""} ${active ? "active" : ""}`}
            >
              <span className={`escrow__stepDot escrow__stepDot--${done ? m.tone : "grey"}`} />
              <div>
                <strong>{m.label}</strong>
                {!active && <span>{m.description}</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------- Guest profile chip ------------------------- */

export function GuestProfileChip({ profile }) {
  if (!profile) return null;
  return (
    <div className="guestChip">
      <div>
        <strong>{profile.name}</strong>
        <span>
          {profile.idVerified ? "ID verified · " : "ID not verified · "}
          {profile.completedStays} previous stays · {profile.disputesCount} disputes
        </span>
      </div>
    </div>
  );
}

/* ------------------------- Dispute modal ------------------------- */

const DISPUTE_REASONS = [
  "Property not as described",
  "Host asked for extra money",
  "Property was not available",
  "Safety or security issue",
  "Other",
];

export function DisputeModal({ open, onClose, bookingRef }) {
  const { raiseDispute } = useStays();
  const [reason, setReason] = useState(DISPUTE_REASONS[0]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!description.trim()) {
      setError("Please describe the issue so support can review.");
      return;
    }
    raiseDispute(bookingRef, reason, description.trim());
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogContent>
        <form className="disputeForm" onSubmit={handleSubmit}>
          <h2>Raise a dispute</h2>
          <p>
            Funds stay in escrow while our team reviews. Support will respond
            within 24 hours.
          </p>
          <label className="field">
            Reason
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              {DISPUTE_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Describe what happened
            <textarea
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Be specific — what did you find when you arrived?"
            />
          </label>
          {error && <p className="disputeForm__error">{error}</p>}
          <div className="disputeForm__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Open dispute
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------- View-before-pay modal ------------------------- */

export function ViewingRequestModal({ open, onClose, stay }) {
  const { addViewingRequest } = useStays();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    date: "",
    time: "10:00",
  });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      setError("Name, phone and date are required.");
      return;
    }
    addViewingRequest({ ...form, stayId: stay.id, stayTitle: stay.title });
    onClose();
    navigate("/trips");
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogContent>
        <form className="viewingForm" onSubmit={handleSubmit}>
          <h2>Request a viewing</h2>
          <p>
            Available for Nairobi listings. Meet the host or our verifier at
            the property before you pay anything. Free of charge.
          </p>
          <label className="field">
            Your name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Wanjiru Mwangi"
            />
          </label>
          <label className="field">
            Phone (for WhatsApp confirmation)
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="0712 345 678"
            />
          </label>
          <div className="viewingForm__row">
            <label className="field">
              Preferred date
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </label>
            <label className="field">
              Preferred time
              <input
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
              />
            </label>
          </div>
          {error && <p className="disputeForm__error">{error}</p>}
          <div className="disputeForm__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Request viewing
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------- Trust styles ------------------------- */

export function TrustStyles() {
  return (
    <style>{`
      .tpill { display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:800; padding:4px 9px; border-radius:999px; }
      .tpill--sm { font-size:10px; padding:3px 7px; }
      .tpill--verified { background:#e8f3ee; color:#1f6f50; }
      .tpill--super { background:#fee2e2; color:#b91c1c; }
      .tpill--pending { background:#fef3c7; color:#92400e; }
      .trustCard, .verificationCard { background:#fff; border:1px solid var(--border); border-radius:12px; padding:14px 16px; margin: 12px 0; }
      .trustCard__head { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
      .trustCard__list, .verificationCard ul { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:6px; font-size:13px; color:var(--ink); }
      .trustCard__list li, .verificationCard li { display:flex; align-items:center; gap:8px; }
      .trustCard__list svg, .verificationCard svg { color:var(--brand); }
      .verificationCard h4 { margin:0 0 8px; font-size:14px; }
      .specGrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px,1fr)); gap:10px; margin: 12px 0; }
      .specGrid__cell { display:flex; gap:10px; align-items:center; background:#fff; border:1px solid var(--border); border-radius:10px; padding:10px 12px; }
      .specGrid__cell svg { color:var(--brand); }
      .specGrid__cell span { display:block; font-size:11px; color:var(--muted); font-weight:600; }
      .specGrid__cell strong { font-size:13px; }
      .whatsappBtn { background:#25d366; color:#fff; border:none; }
      .whatsappBtn:hover { background:#1da851; }
      .escrow { border-radius:12px; padding:14px 16px; border:1px solid var(--border); background:#fff; margin:12px 0; }
      .escrow--green { border-color:#b9e0cb; background:#f4fbf7; }
      .escrow--amber { border-color:#fde68a; background:#fffbeb; }
      .escrow--red { border-color:#fecaca; background:#fef2f2; }
      .escrow--grey { border-color:var(--border); background:#fff; }
      .escrow__head strong { display:block; font-size:14px; margin-bottom:4px; }
      .escrow__head p { margin:0 0 10px; font-size:12px; color:var(--muted); }
      .escrow__steps { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; }
      .escrow__steps li { display:flex; gap:10px; align-items:flex-start; opacity:0.55; }
      .escrow__steps li.done { opacity:1; }
      .escrow__steps li.active strong { color:var(--ink); }
      .escrow__steps li div { flex:1; }
      .escrow__steps li strong { display:block; font-size:13px; }
      .escrow__steps li span { font-size:11px; color:var(--muted); }
      .escrow__stepDot, .escrow__dot { width:10px; height:10px; border-radius:50%; margin-top:5px; flex-shrink:0; background:#d4d4d8; }
      .escrow__stepDot--green, .escrow__dot--green { background:#1f6f50; }
      .escrow__stepDot--amber, .escrow__dot--amber { background:#d97706; }
      .escrow__stepDot--red, .escrow__dot--red { background:#b91c1c; }
      .escrow__events { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px; }
      .escrow__events li { display:flex; gap:10px; align-items:flex-start; }
      .escrow__events strong { display:block; font-size:13px; }
      .escrow__events span { font-size:11px; color:var(--muted); }
      .escrow__events p { margin:4px 0 0; font-size:12px; color:var(--ink); }
      .guestChip { background:#fff; border:1px solid var(--border); border-radius:10px; padding:10px 12px; }
      .guestChip strong { display:block; font-size:13px; }
      .guestChip span { font-size:11px; color:var(--muted); }
      .disputeForm, .viewingForm { display:flex; flex-direction:column; gap:12px; padding: 4px 2px; }
      .disputeForm h2, .viewingForm h2 { margin:0; font-size:18px; }
      .disputeForm p, .viewingForm p { margin:0; font-size:13px; color:var(--muted); }
      .disputeForm__row, .viewingForm__row { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
      .disputeForm__actions { display:flex; gap:10px; justify-content:flex-end; margin-top:6px; }
      .disputeForm__error { color:#b91c1c; background:#fee2e2; padding:8px 10px; border-radius:8px; font-size:12px; margin:0; }
    `}</style>
  );
}