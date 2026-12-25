import React, { useState } from "react";
import "./Trips.css";
import { Link } from "react-router-dom";
import { format, parseISO, isValid } from "date-fns";
import PlaceIcon from "@mui/icons-material/Place";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import { formatKes, ESCROW_STATES } from "./staysData";
import { useStays } from "./StaysContext";
import {
  TrustStyles,
  EscrowTimeline,
  DisputeModal,
  GuestProfileChip,
} from "./trustUi";

function niceDate(v) {
  if (!v) return "—";
  const d = parseISO(v);
  return isValid(d) ? format(d, "d MMM yyyy") : "—";
}

function BalanceModal({ open, onClose, booking, onPaid }) {
  const [method, setMethod] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!booking) return null;
  const balance = booking.balanceAtCheckIn || 0;

  function pay() {
    if (busy) return;
    if (method === "mpesa") {
      const d = phone.replace(/\D/g, "");
      if (d.length < 9 || d.length > 12) {
        setError("Enter a valid M-Pesa number, e.g. 0712 345 678.");
        return;
      }
    }
    setError("");
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      onPaid(method === "mpesa" ? "M-Pesa" : "Card");
    }, 1300);
  }

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogContent>
        <div className="balanceModal">
          <h2>Pay balance at check-in</h2>
          <p>
            {booking.stayTitle} · balance due to release funds to the host.
          </p>
          <div className="balanceModal__amount">
            Balance due <strong>{formatKes(balance)}</strong>
          </div>
          <div className="bookingModal__methods">
            <button
              type="button"
              className={`bookingModal__method ${method === "mpesa" ? "active" : ""}`}
              onClick={() => setMethod("mpesa")}
            >
              <SmartphoneIcon />
              <div>
                <strong>M-Pesa</strong>
                <span>STK push (demo)</span>
              </div>
            </button>
            <button
              type="button"
              className={`bookingModal__method ${method === "card" ? "active" : ""}`}
              onClick={() => setMethod("card")}
            >
              <CreditCardIcon />
              <div>
                <strong>Card</strong>
                <span>Visa / Mastercard (demo)</span>
              </div>
            </button>
          </div>
          {method === "mpesa" ? (
            <label className="field">
              M-Pesa phone number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
              />
            </label>
          ) : (
            <p className="balanceModal__hint">Card payment simulated in demo.</p>
          )}
          {error && <p className="bookingModal__error">{error}</p>}
          <div className="balanceModal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" onClick={pay} disabled={busy}>
              {busy ? "Processing..." : `Pay ${formatKes(balance)}`}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Trips() {
  const {
    bookings,
    viewings,
    advanceEscrow,
    resolveDispute,
    cancelBooking,
  } = useStays();

  const [disputeRef, setDisputeRef] = useState(null);
  const [balanceBooking, setBalanceBooking] = useState(null);

  return (
    <div className="trips container">
      <TrustStyles />

      <div className="trips__head">
        <p className="eyebrow">My trips</p>
        <h1>Your Kenyan BNB bookings</h1>
        <p>
          {bookings.length} booking{bookings.length === 1 ? "" : "s"} · escrow
          protected
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="trips__empty">
          <h3>No trips yet</h3>
          <p>
            Book a verified Kenyan BNB from Kilimani, Diani, Naivasha or Nyeri
            and it will appear here with its escrow timeline.
          </p>
          <Link to="/search" className="btn btn--primary">
            Find a Kenyan BNB
          </Link>
        </div>
      ) : (
        <div className="trips__list">
          {bookings.map((b) => {
            const esc = b.escrow?.state;
            const balance = b.balanceAtCheckIn || 0;
            return (
              <article
                key={b.ref}
                className={`tripCard ${b.status === "Cancelled" ? "tripCard--cancelled" : ""}`}
              >
                <img src={b.stayImg} alt={b.stayTitle} />
                <div className="tripCard__body">
                  <div className="tripCard__top">
                    <span className={`tripBadge ${b.status === "Cancelled" ? "tripBadge--cancelled" : ""}`}>
                      {b.status}
                    </span>
                    <span className="tripCard__ref">Ref: {b.ref}</span>
                  </div>

                  <Link to={`/listing/${b.stayId}`} className="tripCard__titleLink">
                    <h3>{b.stayTitle}</h3>
                  </Link>

                  <p className="tripCard__location">
                    <PlaceIcon fontSize="small" /> {b.location}
                  </p>

                  <div className="tripCard__meta">
                    <span>
                      <CalendarTodayIcon fontSize="small" /> {niceDate(b.checkIn)} → {niceDate(b.checkOut)}
                    </span>
                    <span>{b.nights} night{b.nights === 1 ? "" : "s"}</span>
                    <span>{b.guests} guest{b.guests === 1 ? "" : "s"}</span>
                  </div>

                  {b.guestProfile && (
                    <div style={{ marginTop: 8 }}>
                      <GuestProfileChip profile={b.guestProfile} />
                    </div>
                  )}

                  <div className="tripCard__split">
                    <div><span>Total</span><strong>{formatKes(b.total)}</strong></div>
                    <div><span>Deposit held ({b.depositPercent ?? 40}%)</span><strong>{formatKes(b.depositNow)}</strong></div>
                    <div><span>Balance at check-in</span><strong>{formatKes(balance)}</strong></div>
                    {b.damageDeposit > 0 && (
                      <div><span>Refundable damage deposit</span><strong>{formatKes(b.damageDeposit)}</strong></div>
                    )}
                    <div><span>Payment</span><strong>{b.paymentMethod}</strong></div>
                  </div>

                  <EscrowTimeline escrow={b.escrow} />

                  {b.escrow?.dispute && (
                    <div className="tripCard__dispute">
                      <strong>Dispute: {b.escrow.dispute.reason}</strong>
                      <p>{b.escrow.dispute.description}</p>
                    </div>
                  )}

                  {b.status !== "Cancelled" && esc === "deposit_held" && (
                    <div className="tripCard__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => setBalanceBooking(b)}
                      >
                        I've checked in · pay balance
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => cancelBooking(b.ref)}
                      >
                        Cancel (refund deposit)
                      </button>
                    </div>
                  )}

                  {esc === "checked_in" && (
                    <div className="tripCard__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() =>
                          advanceEscrow(
                            b.ref,
                            ESCROW_STATES.CONFIRMED,
                            "Guest confirmed stay matched the listing"
                          )
                        }
                      >
                        Confirm stay was as described
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setDisputeRef(b.ref)}
                      >
                        Raise a dispute
                      </button>
                    </div>
                  )}

                  {esc === "confirmed" && (
                    <div className="tripCard__actions">
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() =>
                          advanceEscrow(
                            b.ref,
                            ESCROW_STATES.FUNDS_RELEASED,
                            "Funds released to host after guest confirmation"
                          )
                        }
                      >
                        Release funds to host
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => setDisputeRef(b.ref)}
                      >
                        Raise a dispute
                      </button>
                    </div>
                  )}

                  {esc === "disputed" && (
                    <div className="tripCard__actions">
                      <span className="tripCard__demoNote">Demo: simulate support decision</span>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => resolveDispute(b.ref, "refund")}
                      >
                        Refund guest
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => resolveDispute(b.ref, "release")}
                      >
                        Pay host
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {viewings.length > 0 && (
        <section className="trips__section">
          <div className="sectionHead">
            <h2>Viewing requests</h2>
            <Link to="/search">Find a BNB →</Link>
          </div>
          <div className="trips__viewings">
            {viewings.map((v) => (
              <div key={v.ref} className="viewingCard">
                <div className="viewingCard__top">
                  <span className="tripBadge">{v.status}</span>
                  <span className="tripCard__ref">{v.ref}</span>
                </div>
                <h3>{v.stayTitle}</h3>
                <p>
                  {v.date} at {v.time} · {v.name} · {v.phone}
                </p>
                <p className="viewingCard__note">
                  The host will confirm on WhatsApp. Viewing is free and you pay
                  nothing until you decide to book.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <BalanceModal
        open={Boolean(balanceBooking)}
        onClose={() => setBalanceBooking(null)}
        booking={balanceBooking}
        onPaid={(methodLabel) => {
          if (!balanceBooking) return;
          advanceEscrow(
            balanceBooking.ref,
            ESCROW_STATES.CHECKED_IN,
            `Balance ${formatKes(balanceBooking.balanceAtCheckIn || 0)} paid at check-in via ${methodLabel}`
          );
          setBalanceBooking(null);
        }}
      />

      <DisputeModal
        open={Boolean(disputeRef)}
        onClose={() => setDisputeRef(null)}
        bookingRef={disputeRef}
      />
    </div>
  );
}

export default Trips;