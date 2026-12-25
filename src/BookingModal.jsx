import React, { useEffect, useState } from "react";
import "./BookingModal.css";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import LockIcon from "@mui/icons-material/Lock";
import { format, parseISO, isValid } from "date-fns";
import { useNavigate } from "react-router-dom";
import { formatKes } from "./staysData";
import { useStays } from "./StaysContext";

function niceDate(v) {
  if (!v) return "—";
  const d = parseISO(v);
  return isValid(d) ? format(d, "d MMM yyyy") : "—";
}

export default function BookingModal({
  open,
  onClose,
  stay,
  checkIn,
  checkOut,
  guests,
  nights,
  subtotal,
  cleaningFee,
  serviceFee,
  damageDeposit,
  total,
  depositNow,
  balanceAtCheckIn,
  depositPercent,
}) {
  const navigate = useNavigate();
  const { addBooking, notify } = useStays();

  const [method, setMethod] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestId, setGuestId] = useState("");
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (open) {
      setStep("form");
      setError("");
      setBooking(null);
      setMethod("mpesa");
      setPhone("");
      setGuestName("");
      setGuestId("");
      setRulesAccepted(false);
      setCardName("");
      setCardNumber("");
      setCardExpiry("");
      setCardCvv("");
    }
  }, [open]);

  function handleClose() {
    if (step === "processing") return;
    onClose();
  }

  function handlePay() {
    if (step === "processing") return;

    if (!guestName.trim()) {
      setError("Please enter the guest's full name (as on ID).");
      return;
    }
    if (guestId.replace(/\D/g, "").length < 6) {
      setError("Enter a valid National ID or passport number (6+ digits).");
      return;
    }
    if (!rulesAccepted) {
      setError("Please confirm the house rules and cancellation policy.");
      return;
    }

    if (method === "mpesa") {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 9 || digits.length > 12) {
        setError("Enter a valid M-Pesa number, e.g. 0712 345 678.");
        return;
      }
    } else {
      const digits = cardNumber.replace(/\D/g, "");
      if (
        !cardName.trim() ||
        digits.length < 12 ||
        !cardExpiry.trim() ||
        cardCvv.trim().length < 3
      ) {
        setError("Fill in the card details (demo only — no real charge).");
        return;
      }
    }

    setError("");
    setStep("processing");

    window.setTimeout(() => {
      const created = addBooking({
        stayId: stay.id,
        stayTitle: stay.title,
        stayImg: stay.img,
        location: stay.location,
        hostName: stay.hostProfile?.name || stay.host,
        checkIn,
        checkOut,
        nights,
        guests,
        subtotal,
        cleaningFee,
        serviceFee,
        damageDeposit,
        total,
        depositNow,
        balanceAtCheckIn,
        depositPercent,
        paymentMethod: method === "mpesa" ? "M-Pesa" : "Card",
        phone: method === "mpesa" ? phone : "",
        guestProfile: {
          name: guestName.trim(),
          idNumber: guestId.trim(),
          idVerified: true,
          completedStays: 0,
          disputesCount: 0,
        },
      });
      setBooking(created);
      setStep("success");
      notify(`Deposit of ${formatKes(depositNow)} held in escrow`);
    }, 1700);
  }

  function goTrips() {
    onClose();
    navigate("/trips");
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogContent>
        <div className="bookingModal">
          {step === "success" ? (
            <div className="bookingModal__success">
              <CheckCircleIcon className="bookingModal__successIcon" />
              <h2>Deposit received — funds are held in escrow</h2>
              <p>
                {formatKes(depositNow)} ({depositPercent}%) has been received
                and is held by StayFinder KE. The host is not paid until you
                check in and confirm the stay matched the listing.
              </p>
              <span className="bookingModal__ref">{booking?.ref}</span>

              <div className="bookingModal__successCard">
                <div className="bookingModal__successRow">
                  <span>Stay</span>
                  <strong>{stay.title}</strong>
                </div>
                <div className="bookingModal__successRow">
                  <span>Dates</span>
                  <strong>
                    {niceDate(checkIn)} → {niceDate(checkOut)} · {nights}{" "}
                    night{nights === 1 ? "" : "s"}
                  </strong>
                </div>
                <div className="bookingModal__successRow">
                  <span>Deposit held</span>
                  <strong>{formatKes(depositNow)}</strong>
                </div>
                <div className="bookingModal__successRow">
                  <span>Balance at check-in</span>
                  <strong>{formatKes(balanceAtCheckIn)}</strong>
                </div>
                {damageDeposit > 0 && (
                  <div className="bookingModal__successRow">
                    <span>Refundable damage deposit</span>
                    <strong>{formatKes(damageDeposit)}</strong>
                  </div>
                )}
                <div className="bookingModal__successRow">
                  <span>Payment</span>
                  <strong>{booking?.paymentMethod}</strong>
                </div>
              </div>

              <p className="bookingModal__nextStep">
                Next step: open <strong>My trips</strong> to see your escrow
                timeline. You'll click <em>I've checked in</em> after arrival to
                pay the balance and release funds.
              </p>

              <div className="bookingModal__actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={goTrips}
                >
                  View my trips
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={handleClose}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="bookingModal__head">
                <h2>Confirm and pay deposit</h2>
                <button
                  type="button"
                  className="bookingModal__close"
                  onClick={handleClose}
                  aria-label="Close"
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>

              <div className="bookingModal__stay">
                <img src={stay.img} alt={stay.title} />
                <div>
                  <h3>{stay.title}</h3>
                  <p>
                    {stay.location} · hosted by{" "}
                    {stay.hostProfile?.name || stay.host}
                  </p>
                </div>
              </div>

              <div className="bookingModal__summary">
                <div className="bookingModal__summaryRow">
                  <span>Dates</span>
                  <strong>
                    {niceDate(checkIn)} → {niceDate(checkOut)}
                  </strong>
                </div>
                <div className="bookingModal__summaryRow">
                  <span>Guests & nights</span>
                  <strong>
                    {guests} guest{guests === 1 ? "" : "s"} · {nights} night
                    {nights === 1 ? "" : "s"}
                  </strong>
                </div>
                <div className="bookingModal__summaryRow">
                  <span>
                    {formatKes(stay.pricePerNight)} × {nights} night
                    {nights === 1 ? "" : "s"}
                  </span>
                  <strong>{formatKes(subtotal)}</strong>
                </div>
                <div className="bookingModal__summaryRow">
                  <span>Cleaning & turnover fee</span>
                  <strong>{formatKes(cleaningFee)}</strong>
                </div>
                <div className="bookingModal__summaryRow">
                  <span>Service fee (8%)</span>
                  <strong>{formatKes(serviceFee)}</strong>
                </div>
                {damageDeposit > 0 && (
                  <div className="bookingModal__summaryRow">
                    <span>Refundable damage deposit</span>
                    <strong>{formatKes(damageDeposit)}</strong>
                  </div>
                )}
                <div className="bookingModal__summaryRow">
                  <span>Total</span>
                  <strong>{formatKes(total)}</strong>
                </div>
                <div className="bookingModal__summaryRow bookingModal__summaryRow--split">
                  <span>You pay now ({depositPercent}% deposit)</span>
                  <strong>{formatKes(depositNow)}</strong>
                </div>
                <div className="bookingModal__summaryRow bookingModal__summaryRow--split">
                  <span>Balance at check-in</span>
                  <strong>{formatKes(balanceAtCheckIn)}</strong>
                </div>
              </div>

              <div className="bookingModal__escrowNote">
                <LockIcon fontSize="small" />
                <div>
                  <strong>How your money is protected</strong>
                  <p>
                    Your deposit is held by StayFinder KE, not sent to the host.
                    Funds are released to the host only after you check in and
                    confirm the stay matched the listing. Raise a dispute any
                    time and support will review.
                  </p>
                </div>
              </div>

              <div className="bookingModal__section">
                <h3>Guest verification</h3>
                <p className="bookingModal__sectionHint">
                  Hosts see this. Required by Kenya's short-stay rules.
                </p>
                <label className="field">
                  Full name (as on ID)
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Wanjiru Mwangi"
                  />
                </label>
                <label className="field">
                  National ID or passport number
                  <input
                    type="text"
                    value={guestId}
                    onChange={(e) => setGuestId(e.target.value)}
                    placeholder="e.g. 23456789"
                  />
                </label>
              </div>

              <div className="bookingModal__section">
                <h3>Payment method</h3>
                <div className="bookingModal__methods">
                  <button
                    type="button"
                    className={`bookingModal__method ${
                      method === "mpesa" ? "active" : ""
                    }`}
                    onClick={() => setMethod("mpesa")}
                  >
                    <SmartphoneIcon />
                    <div>
                      <strong>M-Pesa</strong>
                      <span>STK push to your phone</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`bookingModal__method ${
                      method === "card" ? "active" : ""
                    }`}
                    onClick={() => setMethod("card")}
                  >
                    <CreditCardIcon />
                    <div>
                      <strong>Card</strong>
                      <span>Visa / Mastercard</span>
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
                  <>
                    <label className="field">
                      Name on card
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="As written on card"
                      />
                    </label>
                    <label className="field">
                      Card number
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                      />
                    </label>
                    <div className="bookingModal__cardRow">
                      <label className="field">
                        Expiry
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                        />
                      </label>
                      <label className="field">
                        CVV
                        <input
                          type="text"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>

              <label className="bookingModal__rules">
                <input
                  type="checkbox"
                  checked={rulesAccepted}
                  onChange={(e) => setRulesAccepted(e.target.checked)}
                />
                <span>
                  I agree to the house rules, the escrow terms, and the
                  cancellation policy. A refundable damage deposit of{" "}
                  {formatKes(damageDeposit)} will be held separately and
                  returned within 48 hours after check-out if no damage.
                </span>
              </label>

              {error && <p className="bookingModal__error">{error}</p>}

              <div className="bookingModal__footer">
                <div className="bookingModal__total">
                  Pay now <strong>{formatKes(depositNow)}</strong>
                </div>
                <div className="bookingModal__actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={handleClose}
                    disabled={step === "processing"}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={handlePay}
                    disabled={step === "processing"}
                  >
                    {step === "processing"
                      ? method === "mpesa"
                        ? "Sending STK push..."
                        : "Processing..."
                      : `Pay ${formatKes(depositNow)} deposit`}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}