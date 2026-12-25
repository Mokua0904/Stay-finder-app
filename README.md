# StayFinder KE

Verified BNBs, apartments and beach homes across Kenya. Prices in KES. Deposits held in escrow until you confirm the stay matched the listing.

---

## The problem

Short-stay bookings in Kenya fail for six concrete reasons, and most booking sites ignore all of them:

| # | What goes wrong | What a Kenyan guest actually says |
|---|---|---|
| 1 | Fake listings and catfish photos | "The pictures were a different house" |
| 2 | M-Pesa deposit disappears | "I sent 40% deposit, host stopped replying" |
| 3 | Guests damage the place | "They said 2 guests, 40 people showed up" |
| 4 | Real specs are buried | "Does the WiFi actually work? Is there backup power? Where is it really — Kilimani or 30 minutes from Kilimani?" |
| 5 | Deals happen on WhatsApp, not on websites | "I found it on IG, DM'd the host, sent deposit on WhatsApp" |
| 6 | Deposit plus balance is the norm, not an exception | "I paid 40% to book, the rest at check-in" |

StayFinder KE is a frontend demo of a trust-first marketplace built around those six problems, not a generic Airbnb skin.

---

## What this is and what it is not

This is: a working single-page app that demonstrates the trust architecture, the escrow payment flow, the real-spec filters, the guest verification flow, the dispute path, and the WhatsApp handoff end to end, clickable, and deployable.

This is not: a production marketplace with real payments. There is no backend. M-Pesa, escrow, identity verification and payouts are simulated in the browser with `localStorage`. The table below states exactly what is real and what is mocked.

---

## What is real vs. simulated

| Feature | Status | What it needs in production |
|---|---|---|
| Listings, search, filters, sorting | Real | — |
| URL-shareable search state (filters, dates, guests) | Real | — |
| Wishlist (heart, header badge, `/wishlist`) | Real | — |
| Host dashboard, add-listing flow | Real | Backend + media storage |
| WhatsApp deep link (`wa.me/<phone>?text=...`) | Real | — |
| Verification badges and host trust card | Shown, data hardcoded | Verification ops + records store |
| Escrow state machine | State in `localStorage` | PSP account (Pesapal, Flutterwave) |
| M-Pesa STK push | Simulated with `setTimeout` | Daraja API + webhooks |
| Card payment | Form validation only | PCI-compliant processor |
| Guest ID verification | Name and ID number accepted | Smile ID, M-Pesa name lookup |
| Reviews | Sample reviews rotated by hash | Reviews attached to real bookings |
| Refundable damage deposit | Line item in breakdown | Real hold and refund mechanics |
| Dispute flow | UI and state transitions | Support ops + ticketing |
| Host payouts | Final escrow state only | Bank or M-Pesa payout API |

Every "Simulated" or "Shown" row is honest: the flow is real and clickable, the money is not.

---

## Features

### Guest

- Home with categories, destinations, featured stays and hero search
- Search page with shareable URL state: `q`, `type`, `region`, `minPrice`, `maxPrice`, `guests`, `start`, `end`, `superhost`, `verified`, `power`, `water`, `security`, `wifiMin`, `landmarkMax`, `amenities`, `sort`
- Listing detail: gallery, host trust card, verification card, real specs grid, amenities, house rules, location, reviews, similar stays
- Booking modal with guest verification (name and ID) and house-rules acceptance
- Wishlist with silent, Instagram-style like (heart fills red, pops, no toast)
- Trips page with escrow timeline, balance payment, confirm-stay, release-funds, dispute flow
- Request-a-viewing flow for Nairobi listings

### Trust

- Verified badge on every listing card, search result, listing detail and host preview
- Pending verification badge on newly created host listings
- Host trust card: ID verification method, completed stays, response rate, response time, disputes count, member since
- Listing verification card: photos verified (with date and verifier), location verified, number of physical inspections, last inspection date
- Real specs grid: WiFi Mbps, power backup type, water source, security type, landmark and distance in km, check-in type
- WhatsApp deep link on every listing with prefilled message including dates, guests and listing URL
- Dispute flow: raise a dispute with reason and description; funds stay in escrow until resolved
- View-before-pay request form (Nairobi listings only)

### Escrow

- Deposit percentage is host-defined (typically 35 to 40 percent, range 20 to 50 percent)
- Checkout breakdown shows: subtotal, cleaning fee, service fee (8 percent), refundable damage deposit, total, deposit now, balance at check-in
- State machine: `deposit_held` to `checked_in` to `confirmed` to `funds_released`
- Any time from `checked_in` or `confirmed`: `disputed` to `refunded` or `funds_released`
- Cancellation refunds the deposit (`refunded` and booking status `Cancelled`)
- Every transition logged as an event with timestamp, actor and note

### Search and discovery

- Text search across title, location, region, type, description, host name, amenities
- Property type chips (BNB, Apartment, Villa, Bungalow, Beach House, Penthouse)
- Region dropdown (Nairobi, Mombasa, Diani / Kwale, Watamu / Malindi, Naivasha / Nakuru, Nyeri / Nanyuki, Kisumu, Eldoret)
- Price range in KES, guest count, dates
- Real-spec filters: power backup, water source, security, minimum WiFi Mbps, distance to landmark
- Verified-only toggle, superhost toggle, amenity checkboxes
- Sort: recommended, price ascending, price descending, top rated, most reviewed

### Host

- Stats: my listings, bookings, escrow held, rating
- Add-listing form with all trust fields (WhatsApp phone, real specs, deposit percentage)
- Live preview card
- New listings publish immediately with Pending verification badge and appear in Home and Search

---

## Quick start

```bash
# from the project folder
npm install
npm run dev

Open https://localhost:3000.