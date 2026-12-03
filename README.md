# NourishLink AI — Global Food Rescue & Dignity Logistics

**NourishLink AI (v2.4)** is a real-time food rescue, microbial safety forecasting, and civic hunger logistics platform aligned with **UN SDG 2 (Zero Hunger)** and **UN SDG 12 (Responsible Consumption & Production)**. It connects commercial surplus generators (banquet halls, restaurants, community kitchens, temples, and caterers) with shelters, transit camps, and vulnerable communities worldwide using thermal food-safety kinetics, capacitated vehicle routing (CVRPTW), and grassroots need reporting.

---

## Table of Contents

1. [Core Portals & Features](#core-portals--features)
2. [Google Gemini AI Integrations](#google-gemini-ai-integrations)
3. [Arrhenius Microbial Decay Forecaster](#arrhenius-microbial-decay-forecaster)
4. [Global Localization (40 Languages)](#global-localization-40-languages)
5. [Theme, Responsive Design & UX Systems](#theme-responsive-design--ux-systems)
6. [Mathematical & Safety Utilities](#mathematical--safety-utilities)
7. [Tech Stack](#tech-stack)
8. [Project Structure](#project-structure)
9. [Getting Started & Scripts](#getting-started--scripts)
10. [Running Unit Tests](#running-unit-tests)
11. [Environment Variables](#environment-variables)

---

## Core Portals & Features

The application is organized into three primary workspaces accessible from the top navigation bar, mobile drawer, and `⌘K` Command Palette:

### 1. Home Overview (`HomePage.tsx`)
- Global food rescue hero with live metropolitan hub badges (London, New York, Tokyo, Nairobi, Delhi, Paris, São Paulo, Sydney, Toronto) and 40-language selector trigger.
- Direct entry cards into the **Donor & Receiver Community Portal**, **Admin & Operations Command Hub**, **Arrhenius Decay Predictor**, **Community Leaderboard**, and **Community Need Census**.
- Four-pillar operational architecture breakdown covering surplus interception, thermal verification, dynamic batch slicing, and circular bio-gas failover.

### 2. Donor & Receiver Community Portal (`DonorReceiverPortal.tsx`)
- **Donate Food Surplus (`DonorSurplusPortal.tsx`)**: 3-step intake workflow supporting food category selection, custom typed dish names, dietary tags (`Veg`, `Jain`, `Halal`), portion/weight inputs, cooking timestamps, HACCP decay estimation, FSSAI Good Samaritan legal shield, and dual location selection (live GPS detection or interactive map pin drop via `LocationSelector.tsx`).
- **Receiver Hub & Inbound**: Live tracking for shelters and community kitchens with inbound EV van ETAs, driver telemetry, tamper-seal checks, and digital handover verification.
- **Community Census & Aid**: Grassroots reporting form enabling volunteers and citizens to pinpoint vulnerable clusters (shelters, railway camps, brick kilns, slum clusters, hospital wards, orphanages) with headcounts, children/elderly breakdowns, and GPS/map coordinates for admin review.
- **Gamified Impact & Rewards (`DonorProfileModal.tsx`, `DonationHistoryTimeline.tsx`)**: Donor tier progression (Gold / Sovereign Annadata badges), points tracking, 80G tax credit summaries, and chronological rescue logs.
- **Community Leaderboard (`CommunityLeaderboard.tsx`)**: Ranked leaderboard of top food donors by meals rescued, kilograms diverted, and CO₂e avoided.

### 3. Admin & Operations Command Hub
- **Live Operations Hub (`LiveOperationsHub.tsx`, `CorridorSpatialMap.tsx`)**:
  - Urgent surplus countdown banner with one-click **Intercept & Reroute** (`InterceptModal.tsx`).
  - Interactive Leaflet slippy map and schematic view showing active rescue corridors, fleet nodes, and live dispatch statuses.
  - Real-time KPI cards (Meals Rescued, Landfill CO₂e Diverted, Surplus-to-Table SLA, Beneficiary Access) and clickable link to the Arrhenius Safety Engine.
- **Arrhenius Decay Predictor (`ArrheniusDecayDashboard.tsx`)**:
  - Visual food-safety kinetics engine predicting remaining safe consumption time and microbial colonization curves (detailed below).
- **CVRPTW Fleet Dispatch (`CvrptwFleetDispatch.tsx`)**:
  - Capacitated Vehicle Routing Problem with Time Windows simulation, traffic gridlock stress testing, chamber temperature compliance checks (`validateHaccpTemp`), bio-gas digester failover, and an interactive digital handover signature canvas.
- **Community Need Census (`CommunityNeedCensus.tsx`, `HeadcountTrendsChart.tsx`, `AddCensusNodeModal.tsx`)**:
  - Review queue to approve or decline incoming grassroots community reports into active census nodes.
  - **7-Day Headcount Trends Chart**: Interactive Recharts bar chart (`stacked` and `grouped` views, shelter filter, and demographic breakdown) visualizing shelter headcount trends over the last 7 days.
  - **Dynamic Batch Slicer**: Mathematical meal allocator distributing bulk surplus across registered shelter capacities with overflow routing to secondary cold lockers.
- **Impact & SDGs (`ImpactAndSdgs.tsx`)**:
  - Environmental and social impact dashboard tracking diverted food weight, CO₂e prevented, methane avoided, biogas energy equivalence, and UN SDG 2 & 12 alignment.

---

## Google Gemini AI Integrations

All Google Gemini API calls run exclusively on the Node.js/Express backend (`server.ts` + `server/gemini.ts`) using `@google/genai` with `gemini-4-hydrogen` and strict JSON response schemas (`Type`). The browser communicates via typed wrappers in `src/utils/geminiClient.ts`.

| Endpoint | Where Used | Capability |
| --- | --- | --- |
| `POST /api/gemini/inspect-food` | Donor & Receiver Portal → **Donate Food Surplus** | Multimodal inspection of uploaded food tray photos (JPEG/PNG/WebP) or dish metadata returning freshness score, HACCP grade, allergens, primary pathogen risk, safe holding minutes, and one-click form auto-fill. |
| `POST /api/gemini/arrhenius-advice` | Admin Hub → **Arrhenius Decay Predictor** | Synthesizes live Arrhenius telemetry ($E_a$, probe temp, elapsed hours, $k/k_{\text{ref}}$, $\log_{10}\text{ CFU/g}$) into a localized microbial briefing, beneficiary eligibility verdict, thermal recovery plan, and dispatcher checklist. |
| `POST /api/gemini/parse-scout-sms` | Admin Hub → **Community Need Census** | Multilingual NLP parser that turns noisy field scout SMS messages (across 40+ languages) into structured headcounts, children/elderly totals, dietary priorities, and one-click promotion to an active Census Node. |
| `POST /api/gemini/assistant-chat` | Floating **24/7 Operations Desk** | Context-aware multilingual operations coordinator answering HACCP, FSSAI Sec. 31-C, 80G tax, and dispatch questions with actionable navigation shortcuts. |
| `GET /api/gemini/health` | Server Health Probe | Reports backend AI readiness without exposing credentials. |

---

## Arrhenius Microbial Decay Forecaster

Located in `src/components/ArrheniusDecayDashboard.tsx` (Admin Hub → **Arrhenius Decay Predictor**), this component models food spoilage and pathogen multiplication in real time using the Arrhenius equation:

$$k(T) = A \cdot \exp\left(-\frac{E_a}{R \cdot T}\right)$$

$$k_{\text{rel}} = \frac{k(T)}{k(T_{\text{ref}})} = \exp\left[\frac{E_a}{R}\left(\frac{1}{T_{\text{ref}}} - \frac{1}{T}\right)\right]$$

- **Calibrated Food Matrices**:
  - *Cooked Basmati Rice & Khichdi* ($E_a = 68.5\text{ kJ/mol}$, *Bacillus cereus*)
  - *Paneer Butter Masala & Rich Dairy Curry* ($E_a = 78.2\text{ kJ/mol}$, *Listeria monocytogenes*)
  - *Yellow Dal Tadka & Lentil Gravy* ($E_a = 62.4\text{ kJ/mol}$, *Clostridium perfringens*)
  - *Braised Poultry & Meat Curry* ($E_a = 84.1\text{ kJ/mol}$, *Salmonella enterica* & *Staphylococcus aureus*)
  - *Freshly Cut Fruit & Sprouted Salads* ($E_a = 54.0\text{ kJ/mol}$, Psychrotrophic Coliforms)
- **Thermal Containment Modes**: Switch instantaneously between *Open Air Ambient* (34°C), *Dual-Wall Insulated Box* (22°C), *Active Reefer Van* (4.2°C), and *Commercial Hot-Hold Thermos* (68°C), or fine-tune probe temperature (0°C–75°C) and elapsed time (0.5h–8h) via interactive sliders.
- **Recharts Visualizations**:
  - **Pathogen Colonization Curve (`AreaChart`)**: Projects predicted microbial load ($\log_{10}\text{ CFU/g}$) over 10 hours against ideal cold-chain baselines, HACCP safety limits ($5.0\log_{10}$), and spoilage limits ($6.0\log_{10}$).
  - **Temperature Dwell Log (`LineChart`)**: Plots 6-hour IoT temperature probe telemetry against the Temperature Danger Zone (5°C–60°C).
- **Autonomous Actions**: Validate HACCP Safe Pass, switch containment to Reefer to recover shelf-life hours, open the interactive Arrhenius Formula Guide modal, or auto-dispatch directly to the CVRPTW fleet.

---

## Global Localization (40 Languages)

Managed via `src/context/LanguageContext.tsx`, `src/utils/languageData.ts`, and `src/components/LanguageSelectorModal.tsx` with `localStorage` persistence (`nourishlink_lang`):

- **20 Indian Languages**: Hindi, Bengali, Telugu, Marathi, Tamil, Urdu, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese, Maithili, Santali, Kashmiri, Nepali, Konkani, Sindhi, Dogri, Sanskrit.
- **20 Global Languages**: English (Global), Spanish, French, German, Mandarin Chinese, Arabic, Japanese, Russian, Portuguese, Italian, Korean, Turkish, Vietnamese, Polish, Dutch, Thai, Indonesian, Persian / Farsi, Swahili, Greek.

---

## Theme, Responsive Design & UX Systems

- **Light Cream & Night Mode**:
  - Powered by Tailwind CSS v4 class-based dark variant (`@custom-variant dark (&:where(.dark, .dark *))`).
  - Defaults to warm cream light mode (`#FAF6EE` / `#F5EFE4` with `#006948` emerald accents) and switches cleanly to high-contrast night mode (`#0b111e` / `#131b2e`) via the header toggle, mobile menu drawer, or Command Palette (`⌘ D`), persisted in `localStorage` (`nourishlink_theme`).
- **Responsive Navigation Bars**:
  - **Top Emergency Ticker**: Continuous marquee with 24/7 toll-free rescue line (`1800-668-7474`) and Good Samaritan statutory shield.
  - **Main Header Bar**: Adaptive layout across mobile, tablet, and desktop with portal switcher, search button, theme toggle, language selector, `+ Rescue` CTA, unread notifications indicator, and compact 24/7 Desk profile button.
  - **Secondary Sub-Navigation Bar**: Touch-scrollable horizontal tab bar (`overflow-x-auto whitespace-nowrap`) preventing label overlap on handheld screens.
  - **Mobile Sticky Bottom CTA Bar**: Fixed bottom quick-action bar on small screens for *Emergency Rescue* and *Donate Surplus*.
- **Productivity & Production UI Utilities**:
  - **Command Palette (`CommandPalette.tsx`)**: Quick search and keyboard navigation (`⌘K` / `Ctrl+K`) across portals, Arrhenius Decay, theme toggling, and rescue actions.
  - **Quick Rescue Modal (`QuickRescueModal.tsx`)**: Instant emergency surplus dispatch form.
  - **Notifications Drawer (`NotificationDrawer.tsx`)**: Slide-out operational alerts feed.
  - **Undo Toast Queue (`ToastSystem.tsx`)**: Non-blocking notifications with interactive undo callbacks.
  - **Supporting Systems**: `OfflineBanner.tsx`, `TopProgressBar.tsx`, `SupportFloatingWidget.tsx`, `BackToTopButton.tsx`, `FaqModal.tsx`, `LegalModals.tsx` (Privacy & Terms), `ConfirmModal.tsx`, `CookieConsentBanner.tsx`, and `NotFoundView.tsx`.

---

## Mathematical & Safety Utilities

Core deterministic logic lives in `src/utils/rescueMath.ts`:
- `calculateBatchSlices(batchCount, nodes)`: Distributes meal batches across shelter capacity targets and computes overflow cold-locker buffers.
- `calculateDecayWindow(foodCategory, ambientTempC)`: Estimates safe holding window, HACCP grade (`Class A`, `Class B`, `Critical Warning`), bacterial doubling time, and spoilage probability.
- `validateHaccpTemp(tempC, category)`: Enforces hot-hold (`≥ 63°C`) and cold-chain (`≤ 4°C`) thresholds and triggers automatic bio-gas digester failover when breached.
- `calculateEmissionsDiverted(mealCount)`: Computes diverted food mass (kg), CO₂e avoided (kg), methane avoided (kg), and biogas electricity equivalence (kWh).
- `calculateMapCoordinatesFromClick(xPercent, yPercent)`: Converts interactive map percentage clicks into latitude/longitude coordinates and sector landmarks.
- `validateCensusNode(data)`: Validates new shelter/cluster registrations prior to insertion.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **Backend & AI**: Express 4 (`server.ts`), Google GenAI SDK (`@google/genai` using `gemini-4-hydrogen`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), Plus Jakarta Sans, Inter, JetBrains Mono, Material Symbols Outlined
- **Data Visualization**: Recharts 3 (`AreaChart`, `LineChart`, `BarChart`, `ResponsiveContainer`)
- **Mapping**: Leaflet 1.9
- **Icons & Animation**: Material Symbols, Lucide React, Motion
- **Testing & Tooling**: Node built-in test runner via `tsx`

---

## Project Structure

```text
.
├── index.html                          # HTML entry point, SEO, OpenGraph & Schema.org metadata
├── metadata.json                       # App metadata and capability declarations
├── package.json                        # Dependencies and full-stack scripts
├── server.ts                           # Express full-stack server + /api/gemini/* proxy routes + Vite middleware
├── server/
│   └── gemini.ts                       # Server-side @google/genai client & structured schema helpers
├── vite.config.ts                      # Vite + React + Tailwind v4 configuration
├── .env.example                        # Environment variable template
├── public/                             # Static public assets
└── src/
    ├── main.tsx                        # React root mount
    ├── App.tsx                         # Main application state, routing, modals & theme controller
    ├── index.css                       # Tailwind v4 theme tokens, dark variant & Leaflet styles
    ├── types.ts                        # Shared TypeScript interfaces and tab unions
    ├── context/
    │   └── LanguageContext.tsx         # 40-language React context and localStorage persistence
    ├── utils/
    │   ├── geminiClient.ts             # Typed browser client for /api/gemini/* endpoints
    │   ├── languageData.ts             # 20 Indian + 20 Global language definitions & translations
    │   ├── rescueMath.ts               # Batch slicing, HACCP, decay, emissions & geo utilities
    │   └── rescueMath.test.ts          # Automated unit test suite
    └── components/
        ├── Header.tsx                  # Emergency ticker, main nav, sub-nav & mobile drawer
        ├── Footer.tsx                  # Global footer with legal & FAQ links
        ├── HomePage.tsx                # Landing overview & portal entry cards
        ├── DonorReceiverPortal.tsx     # Community portal shell (Donate, Receive, Aid, Rewards, Leaderboard)
        ├── DonorSurplusPortal.tsx      # Surplus intake workflow & HACCP verification
        ├── DonationHistoryTimeline.tsx # Chronological donor rescue log
        ├── CommunityLeaderboard.tsx    # Top donor rankings & tiers
        ├── DonorProfileModal.tsx       # Profile metrics, badges & tier breakdown
        ├── LiveOperationsHub.tsx       # Admin real-time rescue command & SOS banner
        ├── CorridorSpatialMap.tsx      # Interactive Leaflet & schematic spatial map
        ├── ArrheniusDecayDashboard.tsx # Arrhenius microbial decay & thermal telemetry dashboard
        ├── CvrptwFleetDispatch.tsx     # Fleet dispatch simulator & handover signature canvas
        ├── CommunityNeedCensus.tsx     # Grassroots report review, census grid & batch slicer
        ├── HeadcountTrendsChart.tsx    # 7-day Recharts shelter headcount bar chart
        ├── AddCensusNodeModal.tsx      # Register new shelter/cluster node modal
        ├── LocationSelector.tsx        # Dual GPS detection & interactive map pin selector
        ├── ImpactAndSdgs.tsx           # Carbon diversion & UN SDG 2/12 analytics
        ├── CommandPalette.tsx          # ⌘K quick navigation & action launcher
        ├── QuickRescueModal.tsx        # Urgent food rescue dispatch modal
        ├── InterceptModal.tsx          # Active transit intercept & reroute dialog
        ├── NotificationDrawer.tsx      # Live operational notifications sidebar
        ├── LanguageSelectorModal.tsx   # Searchable 40-language selector modal
        ├── ToastSystem.tsx             # Interactive toast queue with Undo support
        ├── OfflineBanner.tsx           # Network connectivity indicator banner
        ├── TopProgressBar.tsx          # Page scroll progress indicator
        ├── SupportFloatingWidget.tsx   # Floating 24/7 support & hotline widget
        ├── BackToTopButton.tsx         # Smooth scroll-to-top button
        ├── CookieConsentBanner.tsx     # Privacy & cookie preference banner
        ├── FaqModal.tsx                # Frequently asked questions dialog
        ├── LegalModals.tsx             # Privacy Policy & Terms of Service modals
        ├── ConfirmModal.tsx            # Destructive/critical action confirmation dialog
        └── NotFoundView.tsx            # Fallback 404 route handler
```

---

## Getting Started & Scripts

### Prerequisites
- Node.js 20+ (or Bun)

### Installation
```bash
npm install
```

### Available Scripts
- **Start Development Server** (runs on port `3000`):
  ```bash
  npm run dev
  ```
- **Type-Check / Lint**:
  ```bash
  npm run lint
  ```
- **Production Build**:
  ```bash
  npm run build
  ```
- **Preview Production Build**:
  ```bash
  npm run preview
  ```
- **Clean Build Artifacts**:
  ```bash
  npm run clean
  ```

---

## Running Unit Tests

Run the mathematical and safety verification tests with:

```bash
npx tsx --test src/utils/rescueMath.test.ts
```

This verifies:
1. `calculateBatchSlices` meal distribution and surplus buffer allocation.
2. `calculateDecayWindow` thermal shelf-life estimates across food categories.
3. `calculateMapCoordinatesFromClick` coordinate resolution and landmark mapping.
4. `validateCensusNode` input validation for shelter/node entries.
5. Community leaderboard donor ranking and badge tier assignment.

---

## Environment Variables

Refer to `.env.example` for optional runtime variables:

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
```

---

## License & Compliance Notice

Designed around Good Samaritan food donation protections (including **FSSAI Sec. 31-C** and WHO HACCP temperature guidelines) to eliminate edible food waste while protecting donor immunity and beneficiary dignity.
