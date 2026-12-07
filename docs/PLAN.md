# Kultuurikaart: plan and design decisions

An interactive map and calendar of cultural organisations, creative hubs, practitioners and their events in **Hiiumaa, Saaremaa and Läänemaa**.

Status: **planning**. Order of work: plan → visual prototype → functional app.

---

## 1. Goals and users

| User | Needs |
|---|---|
| **Visitor (mobile)** | See what's on near me, today or this weekend. Map and list. Directions. Estonian or English. |
| **Visitor (desktop/tablet)** | Plan a trip. Browse by county, date and tag. Share an event. |
| **Pop-up station (touchscreen kiosk)** | Large touch UI, fixed "you are here" point, resets when idle, QR code to continue on a phone. |
| **Organisation editor** | Edit their own profile, venues, photos, links and videos. Add event sources. Fix or hide imported events. |
| **Admin (product owner)** | Full control of all content, tags, users, sources, moderation and featured items. |

---

## 2. Recommended architecture

```
          ┌──────────────────────────── Next.js app (TypeScript) ────────────────────────────┐
Visitors →│  Public site: map / list / grid, search, filters, et/en, PWA, /kiosk mode        │
Editors  →│  Admin panel (Payload CMS): roles, org-scoped editing, media, moderation queue   │
          │  REST/GraphQL API                                                                 │
          └───────────────┬───────────────────────────────────────┬──────────────────────────┘
                          │                                       │
               PostgreSQL + PostGIS                     Object storage (images/video thumbs)
                          ▲
          ┌───────────────┴──────────────── Ingestion worker (scheduled jobs) ───────────────┐
          │ Connectors: Fienta API · iCal/ICS · schema.org JSON-LD · RSS · Piletilevi feed ·  │
          │ Facebook (Graph API via page OAuth) · generic web page (LLM-assisted extraction)  │
          │ → normalise → geocode → dedupe → tag → translate → publish or moderation queue    │
          └──────────────────────────────────────────────────────────────────────────────────┘
```

### Key choices

| Area | Recommendation | Why / alternatives |
|---|---|---|
| **Frontend** | **Next.js** (App Router, React, TypeScript), Tailwind CSS | Server rendering for SEO and fast first load on mobile. One codebase for mobile, desktop and kiosk. |
| **CMS / admin / auth** | **Payload CMS 3** (runs inside the same Next.js app) | Admin UI, role-based and **per-document access control** (an org editor sees only their org), **field-level localisation** (et/en), media uploads and a jobs queue all built in. Alternatives: Directus (also good, separate service), or Supabase + a custom admin (more work). |
| **Database** | **PostgreSQL + PostGIS** | Geo queries (distance, bounding box), full-text search, reliable. |
| **Search** | Postgres full-text search to start (with `unaccent` for õ/ä/ö/ü) | Fine for a few thousand events. Move to Meilisearch only if needed. |
| **Map library** | **MapLibre GL JS** | Open source, vector tiles, smooth on mobile and touchscreens, clustering, custom styling. Leaflet is simpler but looks dated and handles touch less well. |
| **Base map tiles** | **Protomaps PMTiles** extract of western Estonia, self-hosted, custom style | No per-request fees, works offline in the kiosk, fully styleable to the brand. Optional extra layer: **Maa-amet** (Estonian Land Board) orthophoto/base maps, free and very detailed for Estonia. Hosted alternative: MapTiler (has a free tier, then paid). |
| **Translation** | LLM (e.g. Claude Haiku) or **DeepL API**, translated once at import and cached | Both handle Estonian well. An LLM can also extract events from messy web pages and suggest tags in the same pass. Translations are flagged as "machine translated" and editable. |
| **Images** | S3-compatible storage (Cloudflare R2 or Hetzner Object Storage) + Next.js image optimisation | Cheap. Imported images are copied, not hot-linked. |
| **Video** | Embed YouTube/Vimeo links only | Avoids hosting video. |
| **Hosting** | EU only (GDPR). Simple option: one **Hetzner** VM (Helsinki) with Docker Compose (app, worker, Postgres) | About €10–30/month. Managed alternative: Vercel + Neon/Supabase Postgres (EU region), which costs more as it grows. |
| **i18n** | `next-intl`. Routes `/et/...` (default) and `/en/...` | Language-specific URLs help SEO and sharing. |
| **PWA** | Installable, offline cache of recent data | Patchy mobile coverage on the islands. Required for kiosks. |
| **Analytics** | Plausible or Umami (cookieless) | No cookie banner needed. |

---

## 3. Data model (first draft)

- **Organisation**: name, description (et/en), type (organisation / creative hub / practitioner), logo, contacts, social links, tags, county, editors.
- **Place (venue)**: belongs to an organisation (or shared, e.g. a community hall). Address, coordinates, opening hours, accessibility info, photos. A practitioner without a public venue can show an area only (e.g. "Hiiumaa"), not a home address.
- **Event**: title, description (et/en, with an "original language" and "machine translated" flag), start/end (with repeats and multiple dates), place (or free-text location), organiser(s), price/free, ticket URL, image, tags, status (`draft / pending / published / hidden / cancelled`), source and external ID, `locked_fields` (manual edits that an import must not overwrite).
- **Source**: org, type (fienta / ical / facebook / website / piletilevi / …), URL or ID, schedule, last run, status, error log, auto-publish on/off.
- **Tag**: taxonomy managed by admin (e.g. music, theatre, exhibition, workshop, family, film, crafts, food culture, open studio, heritage). Categories plus free tags.
- **User**: role `admin` or `org_editor`, linked organisations.

---

## 4. Event ingestion: sources and realistic expectations

| Source | Approach | Feasibility |
|---|---|---|
| **Fienta** | Public API, filter by organiser | ✅ Easy, structured. |
| **iCal / ICS feeds** | Any calendar feed (Google Calendar, many website plugins) | ✅ Easy. Recommend that orgs use one where possible. |
| **Websites** | 1) schema.org `Event` JSON-LD if the page has it, 2) iCal/RSS if found, 3) LLM extraction from the page HTML as a fallback | ✅ / ⚠️ Works well for most; LLM extraction needs review at first. |
| **Piletilevi** | No open public API. Ask for a partner/affiliate feed, otherwise read their public event pages per organiser | ⚠️ Needs a conversation with Piletilevi. |
| **Sviby** | Check whether they offer an API or feed; otherwise treat as a website | ❓ Investigate in phase 0. |
| **Facebook events** | No official way to read another page's events without that page's permission. Two routes: **A)** org connects its page once (one click, then automatic; needs Meta app review), **B)** third-party scraping service (e.g. Apify) reading public event pages: no org action needed, but against Facebook's terms, can break without warning, ~€30–50/month. Plan: A where orgs agree, B as fallback, link-paste as last resort. | ⚠️ Biggest risk. Verify both in phase 0. |
| **Other regional calendars** | e.g. municipal and tourism calendars (saaremaa.ee, hiiumaa.ee, Läänemaa, puhkaeestis.ee) | ❓ Investigate. Useful to fill gaps, needs dedupe. |

**Place and profile info, also automatic:**
- Opening hours, phone, address: **Google Places API** (orgs give their Google Maps link once; refreshed daily). Usage of ~50 places fits in the free monthly quota. Google's terms require attribution and restrict showing its data alongside a non-Google map, so this needs checking; fallback is OpenStreetMap `opening_hours`.
- Description, logo, social links: read from the org's website meta tags at setup, editable afterwards.
- Non-visitable practitioners (e.g. a designer): pin shows an area, card shows description, website and social links, no opening hours.

**Pipeline per imported event:** fetch → map to our model → match the place (by name or address, otherwise geocode via Maa-amet In-ADS address service) → **dedupe** (same event from Fienta and Facebook: match on time, place and similar title) → suggest tags → translate → publish automatically (trusted sources) or send to the moderation queue. Manual edits are never overwritten by the next import.

Each source page in the editor shows last sync time, number of events found and errors, plus a "sync now" button.

---

## 5. Visitor-facing features

- **Map / list / grid toggle**, with the same filters shared across views.
- **Filters**: date (today, tomorrow, this weekend, choose dates), county, tags, free events, "places" vs "events".
- **Search box** across events, places and organisations.
- **Near me**: asks for location permission. If given, sorts and filters by distance and shows "1.2 km". If refused, or the user is outside the region, defaults to the whole region.
- **Detail pages** for events and places: photos, video embed, map, directions link (Google/Apple Maps), ticket link, add to calendar (.ics), share.
- **Language switch** et/en, with a "machine translated" note.
- Accessibility: WCAG 2.1 AA, keyboard and screen reader support, good contrast in sunlight.

### Kiosk mode (`/kiosk?station=...`)
- Full screen, bigger buttons and text, no browser UI (Chrome kiosk mode on the device).
- Fixed location of the station as the "you are here" point.
- Returns to the start screen after ~60 s idle, clears searches.
- QR code on every detail page to continue on a phone.
- Works offline from cache if the connection drops. Remote config from the admin (featured events per station).

---

## 6. Admin and organisation access

- **Admin**: everything, plus inviting org editors, managing tags, approving pending events, merging duplicates, featuring content.
- **Org editor**: login by email (magic link or password). Can edit only their own organisation, places and events. Can add sources, upload photos, add links and videos, and hide or correct imported events.
- Audit log of who changed what.
- Optional later: org editors can propose new organisations; the admin approves.

---

## 7. Development steps

### Phase 0: Discovery (≈1 week)
- Answer the open questions (section 9).
- List the first participating organisations and their event sources.
- Check the APIs: Fienta, Piletilevi, Sviby, Facebook app review requirements, Maa-amet services.
- Agree on the tag taxonomy and branding direction.

### Phase 1: Visual prototype (≈2–3 weeks)
- A **clickable prototype built in code** (Next.js + MapLibre with sample data) rather than only Figma, so it can be tested on real phones and the kiosk screen and then grow into the real frontend.
- Screens: home/map, list, grid, filters, search, event detail, place detail, near me, language switch, kiosk start and idle screens, org editor dashboard (mock), source setup (mock).
- Three layouts: mobile, desktop, kiosk.
- Review with the product owner and 2–3 organisations; iterate.

### Phase 2: MVP backend and content (≈3–4 weeks)
- Payload CMS + Postgres/PostGIS, data model, roles and access rules.
- Admin and org editor panels, media uploads, et/en fields.
- Connect the prototype frontend to real data. Server-side map/list queries, search, filters, near me.
- Deploy a staging server. Admin enters the first organisations by hand.

### Phase 3: Ingestion (≈3–4 weeks)
- Worker and scheduler, source management UI, logs.
- Connectors in order of value and ease: iCal → Fienta → JSON-LD/website → Piletilevi → LLM web extraction → Facebook (in parallel with Meta app review, which can take weeks).
- Dedupe, place matching, moderation queue.

### Phase 4: Translation and tagging (≈1–2 weeks)
- Automatic et→en translation at import, cached, editable; flag on the page.
- Automatic tag suggestions.

### Phase 5: Kiosk, PWA and launch (≈2 weeks)
- Kiosk mode, offline cache, QR codes, device setup guide.
- Accessibility and performance check (Lighthouse), GDPR texts (privacy policy, location use).
- Onboard organisations (short guide or video), pilot launch.

### Phase 6: After launch
- Monitoring, backups, error alerts for broken sources.
- Ideas: favourites, weekly newsletter or digest, more languages (fi, lv, de, ru), routes/tours, embeddable widget for organisations' own websites.

**Timeline:** prototype for organisation meetings in the coming weeks; functional pilot by **late spring 2027**.

**Total to pilot: roughly 3–4 months** for one developer working with an AI assistant, depending on the answers below and on Facebook review.

---

## 8. Costs

Expected traffic (~100 concurrent, a few thousand visitors per day in July) is small: one modest server is plenty.

**Building**
| Option | Estimate |
|---|---|
| Built by you with Claude | Claude subscription (~$100–200/month on a Max plan) for ~5–6 months + your time. Realistic if you can spend steady time on it; someone still needs to own updates and security afterwards. |
| Freelancer / agency in Estonia | Roughly 400–600 hours, so about **€20–45k** depending on rates and scope. |
| Mixed | You build with Claude, a developer reviews security and deployment for a few days (~€2–5k). |

**Running (monthly)**
| Item | Monthly |
|---|---|
| Server (Hetzner VM, EU) + backups | €10–20 |
| Object storage for images | €0–5 |
| Map tiles (self-hosted) | €0 |
| Translation (DeepL API free tier covers this volume) | €0–10 |
| Google Places (within free quota) | €0 |
| Facebook scraping service (if route B) | €30–50 |
| Domain, login emails, uptime monitoring | ~€2–5 |
| **Total** | **~€15–90/month** (≈ €1–2 per organisation) |
| Maintenance time (fixing broken sources, updates) | a few hours/month, the real ongoing cost |

Not included: kiosk hardware (3 × touch monitor + mini-PC), print materials.

## 9. Open questions

1. **Scale**: roughly how many organisations and practitioners at launch, and how many events per month?
2. **Practitioners**: do individual artists get their own logins and map pins? Pins for people working from home raise privacy issues (show an area instead of an address?).
3. **Moderation**: should imported events publish straight away, or go through admin approval (at least at the start)?
4. **Facebook**: how important is it? Are organisations willing to connect their pages through a Facebook login?
5. **Other languages**: only et and en, or also Russian, Finnish, Latvian or German for tourists?
6. **Branding**: is there an existing name, logo or visual identity? Is "Kultuurikaart" the working title? Domain?
7. **Kiosks**: how many stations, where, what hardware (screen size, orientation, OS), is there reliable internet, and are they indoors or outdoors?
8. **Funding and timeline**: is there a fixed launch date (e.g. a summer season or a project deadline)? Who maintains and pays for hosting afterwards?
9. **Who builds it**: are you developing it yourself with Claude, or will a developer or agency take it over? This affects how simple the stack should be.
10. **Existing data**: is there a spreadsheet of organisations and places to import?

## 10. Decisions so far (Dec 2026)

- 30–50 organisations; assume 1–2 events each per month for now.
- Practitioners get logins and pins; non-visitable ones show an area, not an address.
- Imported events go live automatically; admin or the org can hide them.
- Facebook events matter a lot (common in Estonia); aim for no-effort import (section 4).
- Languages: Estonian (default) and English.
- Working name: **"Lääne-Eesti & saarte kultuuri- ja loomemajanduse kaart"**. Prototype uses real organisations and publicly available photos (credit sources; ask permission before public launch).
- 3 kiosk stations: 27" or 32" Full HD touch monitor, Windows mini-PC, Chrome/Edge kiosk mode, reliable internet.
- Viscosa funds development; participating organisations share running costs. Launch late spring 2027. Printed flyers and a physical map alongside.
- Builder not decided yet.
- Organisation list being mapped with Saaremaa and Läänemaa arenduskeskus; umbrella organisations e.g. HiKU (Hiiumaa kunstnike ühendus), Hiiumaa käsitöölaste selts.
