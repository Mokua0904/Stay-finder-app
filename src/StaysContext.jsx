import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEFAULT_STAYS,
  FALLBACK_GALLERY,
  ESCROW_STATES,
  POWER_LABELS,
  WATER_LABELS,
  CHECKIN_LABELS,
} from "./staysData";

const StaysContext = createContext(null);

const CUSTOM_KEY = "stayfinder_ke_custom_stays";
const FAV_KEY = "stayfinder_ke_favorites";
const BOOKINGS_KEY = "stayfinder_ke_bookings";
const VIEWINGS_KEY = "stayfinder_ke_viewings";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function nowIso() {
  return new Date().toISOString();
}

export function StaysProvider({ children }) {
  const [customStays, setCustomStays] = useState(() =>
    readJson(CUSTOM_KEY, [])
  );
  const [favorites, setFavorites] = useState(() => readJson(FAV_KEY, []));
  const [bookings, setBookings] = useState(() => readJson(BOOKINGS_KEY, []));
  const [viewings, setViewings] = useState(() => readJson(VIEWINGS_KEY, []));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(customStays));
  }, [customStays]);
  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }, [bookings]);
  useEffect(() => {
    localStorage.setItem(VIEWINGS_KEY, JSON.stringify(viewings));
  }, [viewings]);

  const stays = [...customStays, ...DEFAULT_STAYS];

  function notify(message, type = "success") {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }

  function getStayById(id) {
    return stays.find((s) => s.id === id);
  }

  function isFavorite(id) {
    return favorites.includes(id);
  }

 function toggleFavorite(id) {
  setFavorites((prev) =>
    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
  );
}

  function addStay(payload) {
    const slug = (payload.title || "bnb")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `${slug || "bnb"}-${Date.now().toString(36).slice(-4)}`;

    const stay = {
      ...payload,
      id,
      isCustom: true,
      superhost: false,
      star: 5,
      reviews: 1,
      hostYears: 1,
      host: payload.host || "StayFinder Host",
      gallery: [payload.img, ...FALLBACK_GALLERY.slice(0, 2)].filter(Boolean),
      amenities: payload.amenities || [],
      verification: {
        status: "pending",
        photosVerified: false,
        photosVerifiedAt: null,
        photosVerifiedBy: null,
        locationVerified: false,
        locationVerifiedAt: null,
        inspectionsCount: 0,
        lastInspectionDate: null,
      },
      hostProfile: {
        name: payload.host || "StayFinder Host",
        phone: payload.hostPhone || "",
        memberSince: new Date().toISOString().slice(0, 10),
        idVerified: false,
        idMethod: null,
        phoneVerified: true,
        completedStays: 0,
        responseRate: 100,
        responseTimeMinutes: 60,
        disputesCount: 0,
      },
      specs: {
        wifiMbps: payload.wifiMbps ?? 20,
        powerBackup: payload.powerBackup || "none",
        powerBackupLabel: POWER_LABELS[payload.powerBackup || "none"] || "—",
        waterSource: payload.waterSource || "county",
        waterSourceLabel: WATER_LABELS[payload.waterSource || "county"] || "—",
        security: payload.security || [],
        securityLabel: (payload.security || []).join(", ") || "None",
        landmarkName: payload.landmarkName || "Town centre",
        landmarkKm: payload.landmarkKm ?? 0,
        checkinType: payload.checkinType || "host",
        checkinLabel: CHECKIN_LABELS[payload.checkinType || "host"] || "—",
        depositPercent: payload.depositPercent ?? 40,
      },
    };

    setCustomStays((prev) => [stay, ...prev]);
    return id;
  }

  function addBooking(payload) {
    const ref = `SFK-${Math.floor(100000 + Math.random() * 900000)}`;
    const booking = {
      ...payload,
      ref,
      status: "Confirmed",
      escrow: {
        state: ESCROW_STATES.DEPOSIT_HELD,
        events: [
          {
            state: ESCROW_STATES.DEPOSIT_HELD,
            at: nowIso(),
            note: "Deposit received. Funds held by StayFinder KE escrow.",
            actor: "guest",
          },
        ],
      },
      createdAt: nowIso(),
    };
    setBookings((prev) => [booking, ...prev]);
    return booking;
  }

  function advanceEscrow(ref, nextState, note, actor = "guest") {
    setBookings((prev) =>
      prev.map((b) =>
        b.ref === ref
          ? {
              ...b,
              escrow: {
                ...b.escrow,
                state: nextState,
                events: [
                  ...b.escrow.events,
                  { state: nextState, at: nowIso(), note, actor },
                ],
              },
            }
          : b
      )
    );
    notify(`Escrow: ${nextState.replace(/_/g, " ")}`);
  }

  function raiseDispute(ref, reason, description) {
    setBookings((prev) =>
      prev.map((b) =>
        b.ref === ref
          ? {
              ...b,
              escrow: {
                ...b.escrow,
                state: ESCROW_STATES.DISPUTED,
                events: [
                  ...b.escrow.events,
                  {
                    state: ESCROW_STATES.DISPUTED,
                    at: nowIso(),
                    note: `Dispute raised: ${reason}`,
                    actor: "guest",
                  },
                ],
                dispute: {
                  reason,
                  description,
                  openedAt: nowIso(),
                },
              },
            }
          : b
      )
    );
    notify("Dispute opened — funds stay in escrow", "error");
  }

  function resolveDispute(ref, resolution, note) {
    const targetState =
      resolution === "refund"
        ? ESCROW_STATES.REFUNDED
        : ESCROW_STATES.FUNDS_RELEASED;
    setBookings((prev) =>
      prev.map((b) =>
        b.ref === ref
          ? {
              ...b,
              escrow: {
                ...b.escrow,
                state: targetState,
                events: [
                  ...b.escrow.events,
                  {
                    state: targetState,
                    at: nowIso(),
                    note:
                      note ||
                      (resolution === "refund"
                        ? "Resolved in guest's favour — deposit refunded"
                        : "Resolved — funds released to host"),
                    actor: "support",
                  },
                ],
              },
            }
          : b
      )
    );
    notify(
      resolution === "refund"
        ? "Dispute resolved — deposit refunded"
        : "Dispute resolved — host paid out"
    );
  }

  function cancelBooking(ref) {
    setBookings((prev) =>
      prev.map((b) =>
        b.ref === ref
          ? {
              ...b,
              status: "Cancelled",
              escrow: {
                ...b.escrow,
                state: ESCROW_STATES.REFUNDED,
                events: [
                  ...b.escrow.events,
                  {
                    state: ESCROW_STATES.REFUNDED,
                    at: nowIso(),
                    note: "Booking cancelled by guest — deposit refunded",
                    actor: "guest",
                  },
                ],
              },
            }
          : b
      )
    );
    notify("Booking cancelled — deposit refunded", "error");
  }

  function addViewingRequest(payload) {
    const request = {
      ...payload,
      ref: `VR-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: nowIso(),
      status: "Pending",
    };
    setViewings((prev) => [request, ...prev]);
    notify("Viewing request sent to host");
    return request;
  }

  const value = {
    stays,
    favorites,
    bookings,
    viewings,
    toasts,
    getStayById,
    isFavorite,
    toggleFavorite,
    addStay,
    addBooking,
    advanceEscrow,
    raiseDispute,
    resolveDispute,
    cancelBooking,
    addViewingRequest,
    notify,
  };

  return (
    <StaysContext.Provider value={value}>{children}</StaysContext.Provider>
  );
}

export function useStays() {
  const ctx = useContext(StaysContext);
  if (!ctx) throw new Error("useStays must be used inside StaysProvider");
  return ctx;
}