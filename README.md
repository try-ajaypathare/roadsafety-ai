<div align="center">

# 🛣️ RoadSafety AI

### Hybrid First-Order Logic + Bayesian Inference + Machine Learning Route Risk Engine for Indian Highways

**A safety-first reimagining of route planning, built on rigorous mathematical AI foundations.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-roadsafety--ai.vercel.app-1E3A8A?style=for-the-badge)](https://roadsafety-ai.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Subject](https://img.shields.io/badge/Subject-MFAI-F59E0B?style=for-the-badge)](#mfai-concepts-demonstrated)

[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MapLibre](https://img.shields.io/badge/MapLibre-GL-396CB2?style=flat&logo=maplibre&logoColor=white)](https://maplibre.org/)
[![Mistral AI](https://img.shields.io/badge/AI-Mistral-FA520F?style=flat)](https://mistral.ai/)
[![Vercel](https://img.shields.io/badge/Hosted-Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)

---

```
┌──────────────────────────────────────────────────────────────────────┐
│  Source ──→ Destination                                              │
│       │                                                              │
│       ├─→ 4 Graph Algorithms run in parallel                         │
│       │     · BFS · Dijkstra · A* · Risk-Weighted Dijkstra           │
│       │                                                              │
│       └─→ Hybrid Risk Fusion: R = α·FOL + β·Bayesian + γ·ML          │
│              ├─→ Safety Score 0–100                                  │
│              ├─→ Per-segment colored risk timeline                   │
│              ├─→ Trip cost (toll + fuel + food/rest)                 │
│              └─→ Hospitals · Police · Fuel · Toll plazas (on route)  │
└──────────────────────────────────────────────────────────────────────┘
```

</div>

---

## 📖 Table of Contents

- [What It Does](#-what-it-does)
- [Why It Matters](#-why-it-matters)
- [MFAI Concepts Demonstrated](#-mfai-concepts-demonstrated)
- [The Math, At a Glance](#-the-math-at-a-glance)
- [Tech Stack](#-tech-stack)
- [Feature Tour](#-feature-tour)
- [Quick Start](#-quick-start)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Deployment](#-deployment)
- [Documentation](#-documentation)

---

## 🎯 What It Does

You enter **Source → Destination** between major Indian cities. RoadSafety AI then:

| Step | What Happens |
|:---:|:---|
| **1** | Runs **4 graph algorithms in parallel** (BFS, Dijkstra, A*, Risk-Weighted Dijkstra) on a 40-city × 60-edge highway graph |
| **2** | Fetches **real road geometry** from OpenRouteService for each route |
| **3** | Scores each route via **hybrid fusion** — FOL rules + Bayesian inference + Random Forest |
| **4** | Renders the safest route on a Google-Maps-style premium map with **color-coded segments**, numbered waypoints, animated dashes, and clickable hotspot markers |
| **5** | Surfaces **route-filtered hospitals & police stations** with names, phones, emergency lines, and tap-to-call buttons |
| **6** | Computes **estimated trip cost** — toll plazas + fuel + food/rest, all vehicle-aware |
| **7** | On user demand, asks **Mistral AI** for a personalized, reassuring safety brief |

---

## 🚦 Why It Matters

> **India sees 4.5 lakh+ road accidents and 1.5 lakh+ fatalities every year** — yet Google Maps and Apple Maps optimize purely for distance and time. **No mainstream tool surfaces accident risk per route.**

This project closes that gap with rigorous math, not magic — every safety number is **inspectable, explainable, and reproducible**.

---

## 🧮 MFAI Concepts Demonstrated

Eight distinct mathematical AI concepts, each visibly demonstrated in the running app:

<table>
<tr>
<td width="33%" valign="top">

### 📊 Graph Theory
- **BFS** — fewest hops
- **Dijkstra** — shortest distance
- **A\*** — heuristic-guided (3× faster)
- **Safest** — risk-weighted Dijkstra
- Custom **min-heap priority queue**

</td>
<td width="33%" valign="top">

### 🔣 First-Order Logic
- 12 deterministic expert rules
- Weighted firing
- Visual rule tracer (knowledge graph)

```
unsafe(R) ← weather(R, fog)
          ∧ time(R, night)
          (weight 0.95)
```

</td>
<td width="33%" valign="top">

### 🎲 Bayesian Inference
- Conditional Probability Tables
- Naive Bayes posterior
- Likelihood ratio explainability
- Live evidence updates

```
P(A|E) = P(A)·∏P(Eᵢ|A) / P(E)
```

</td>
</tr>
<tr>
<td valign="top">

### 🌲 Random Forest
- 11 features
- Calibrated risk scoring
- Feature-importance UI

</td>
<td valign="top">

### 🔍 Unsupervised ML
- DBSCAN-pattern clustering
- 1,344 accident hotspots
- Heatmap visualization

</td>
<td valign="top">

### ⚙️ Optimization
- Multi-objective routing
- Pareto trade-off (safety vs distance)
- Yen-style alternative path

</td>
</tr>
<tr>
<td valign="top">

### 📐 Linear Algebra
- Feature vectors
- Distance matrices
- Haversine geometry

</td>
<td valign="top">

### 📈 Statistics
- National accident dashboard
- State / cause / year breakdowns
- Severity distribution

</td>
<td valign="top">

### 🤖 LLM Integration
- Mistral AI safety briefs
- On-demand only (free-tier safe)
- Reassuring framing

</td>
</tr>
</table>

---

## 🧪 The Math, At a Glance

### Hybrid Risk Fusion (the heart of the engine)

<div align="center">

> ### **R = α · FOL_score + β · Bayesian_score + γ · ML_score**
> *where α = 0.35, β = 0.40, γ = 0.25 (auto-normalized)*

</div>

### Naive Bayes Posterior
```
                         P(A) · ∏ P(Eᵢ | A)
P(A | E₁, …, Eₙ)  =  ─────────────────────────────────
                     P(A)·∏P(Eᵢ|A) + P(¬A)·∏P(Eᵢ|¬A)
```

### A* Priority Function
```
f(n) = g(n) + h(n)        where  h(n) = haversine(coords[n], coords[target])
```

### Safety Score (UI)
```
Safety = round((1 − R) × 100)        ∈ [0, 100]
```

📐 **For full derivations, CPTs, pseudocode and 12 formulas see [PROJECT_REPORT.md](PROJECT_REPORT.md).**

---

## 🛠 Tech Stack

<table>
<tr>
<td><strong>Frontend</strong></td>
<td>Vite 8 · React 18 · Tailwind CSS 3 · Zustand</td>
</tr>
<tr>
<td><strong>Maps</strong></td>
<td>MapLibre GL JS · Stadia OSM Bright tiles · OpenRouteService · Mappls</td>
</tr>
<tr>
<td><strong>AI</strong></td>
<td>Mistral AI <code>mistral-small-latest</code> (on-demand only)</td>
</tr>
<tr>
<td><strong>Charts</strong></td>
<td>Recharts · React Flow (knowledge graph)</td>
</tr>
<tr>
<td><strong>Compute</strong></td>
<td>100% client-side JavaScript — no backend, no database</td>
</tr>
<tr>
<td><strong>Hosting</strong></td>
<td>Vercel free tier · global CDN edge</td>
</tr>
</table>

---

## 🌟 Feature Tour

<table>
<tr>
<td width="50%" valign="top">

### 🗺️ Map Experience
- Premium **Stadia OSM Bright** tile style (Google-Maps-like)
- **4 routes drawn in parallel** with line-offset (no overlap)
- **Color-coded route segments** (green = calm, amber = alert, red = caution)
- **Numbered waypoint badges** at each city
- **Animated white dashes** flowing along the selected route
- **Pulsing A/B endpoint markers**
- **Heatmap overlay** of 1,344 accident hotspots
- **Clickable blackspot pins** → cause, severity, count

</td>
<td width="50%" valign="top">

### 🏥 Route-Aware POIs
- Hospitals & police filtered to **within 12 km of the actual route polyline**
- Custom **SVG icon markers** (green cross / navy shield)
- Click any marker → popup with:
  - Name, type, beds, specialties
  - **Tap-to-call** phone number
  - Emergency line (108 / 100)
  - Address
  - Rating · 24×7 status
- Toggleable from compact Layers panel

</td>
</tr>
<tr>
<td valign="top">

### 🎚️ Conditional Risk Engine
- **Weather** toggle: Clear · Rain · Fog · Storm
- **Time** toggle: Day · Peak · Night · Dawn
- **Vehicle** toggle: Car · Bike · Truck · Bus
- All routes **re-score live** on change
- **Fusion weight sliders** (advanced) with auto-normalization

</td>
<td valign="top">

### 💰 Trip Cost Calculator
- **Toll** by vehicle type, real plaza count
- **Fuel** — petrol/diesel · mileage · current Indian prices
- **Food / rest** estimated by driving hours
- **Total trip budget** in ₹

</td>
</tr>
<tr>
<td valign="top">

### 🤖 AI Co-pilot (Mistral)
- **On-demand button** — never auto-called (free-tier safe)
- Generates **3-4 sentence reassuring brief**
- Plus **4 condition-aware safety tips**
- Falls back to static essentials when not requested

</td>
<td valign="top">

### 📊 Analytics Views
- **Why this route?** — fired FOL rules, Bayesian factors, ML breakdown
- **Bayesian Inference** panel — formula card + LR bar chart
- **Algorithm Comparison** — 3 charts + complexity table
- **Knowledge Graph** — visual FOL rule network with React Flow
- **Statistics Dashboard** — KPIs · state-wise · trend · severity

</td>
</tr>
</table>

### 📱 Responsive UX
- **Desktop (≥ 1024 px)** — Persistent left sidebar · center map · right routes panel
- **Mobile (< 1024 px)** — Hamburger menu · slide-in panels with backdrop blur · horizontal route strip · 3-state bottom drawer

---

## 🚀 Quick Start

```bash
# 1. Clone
git clone https://github.com/try-ajaypathare/roadsafety-ai.git
cd roadsafety-ai/frontend

# 2. Install
npm install

# 3. Configure API keys (optional — app has fallbacks)
cp .env.example .env
# Edit .env and add your keys

# 4. Run
npm run dev          # → http://localhost:5173
```

### 🔑 API Keys

All three providers offer free tiers. **The app works without any keys** (falls back gracefully):

| Service | Get Key | Used For | Free Tier |
|---------|---------|----------|:---:|
| **OpenRouteService** | [openrouteservice.org/dev/#/signup](https://openrouteservice.org/dev/#/signup) | Real road geometry | 2,000 reqs/day |
| **Mistral AI** | [console.mistral.ai](https://console.mistral.ai/) | AI safety brief (on-demand) | Generous |
| **Mappls** | [mappls.com/api](https://www.mappls.com/api) | Tile fallback | Limited |

### 🏗 Production Build
```bash
npm run build      # → frontend/dist/  (deploy to any CDN)
npm run preview    # local prod preview
```

---

## 🏛 Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                         BROWSER (Static SPA)                          │
│                                                                       │
│  ┌────────────┐    ┌───────────────────────┐    ┌────────────────┐  │
│  │  React UI  │◀──▶│   Zustand Store       │◀──▶│   MapLibre GL  │  │
│  └────────────┘    │ routes · stats · UI   │    │ + custom layers│  │
│                    └───────────┬───────────┘    └────────────────┘  │
│                                │                                     │
│             ┌──────────────────┴──────────────────┐                 │
│             ▼                                      ▼                 │
│  ┌─────────────────────┐              ┌──────────────────────┐    │
│  │   Algorithm Layer   │              │     Data Layer       │    │
│  │ ─────────────────── │              │ ──────────────────── │    │
│  │  BFS  Dijkstra  A*  │              │  40 cities           │    │
│  │  Safest  PriorityQ  │              │  60+ highway edges   │    │
│  │  FOL Rule Engine    │              │  1,344 hotspots      │    │
│  │  Naive Bayes        │              │  Hospitals · Police  │    │
│  │  Random Forest      │              │  Fuel · Toll plazas  │    │
│  │  Risk Fusion        │              │                      │    │
│  └─────────────────────┘              └──────────────────────┘    │
└────────────────────────┬─────────────────────────────────────────────┘
                         │  on user action
       ┌─────────────────┼─────────────────┐
       ▼                 ▼                 ▼
  ┌─────────┐      ┌──────────┐     ┌──────────┐
  │   ORS   │      │ Mistral  │     │  Stadia  │
  │ routing │      │    AI    │     │  tiles   │
  └─────────┘      └──────────┘     └──────────┘
```

---

## 📂 Project Structure

```
roadsafety-ai/
├── README.md                        # ← you are here
├── PROJECT_REPORT.md                # full math + algorithm walkthrough
├── PLAN.md                          # initial planning doc
├── RoadSafety_AI_Presentation.pptx  # 10-slide academic deck
├── vercel.json                      # deployment config
└── frontend/
    ├── .env.example
    ├── package.json · vite.config.js · tailwind.config.js
    └── src/
        ├── App.jsx                  # responsive layout root
        ├── data/
        │   ├── cities.js            # 40 major cities
        │   ├── highways.js          # 60+ edges, Haversine, adjacency
        │   ├── hotspots.js          # 1,344 blackspots + aggregations
        │   └── poi.js               # hospitals, police, fuel, tolls
        ├── algorithms/
        │   ├── graph.js             # BFS, Dijkstra, A*, Safest, Yen-alt
        │   ├── fol.js               # 12 FOL rules + evaluator
        │   ├── bayesian.js          # CPTs + Naive Bayes
        │   ├── risk.js              # ML scoring + fusion engine
        │   └── routeStats.js        # toll, fuel, POIs aggregator
        ├── services/
        │   ├── tiles.js             # tile provider chain
        │   ├── routing.js           # ORS client
        │   ├── ai.js                # Mistral client
        │   └── location.js          # geolocation + nearest-city
        ├── store/useStore.js        # Zustand global state
        └── components/              # 11 React components
            ├── Header · Sidebar · MapView · MobileRouteStrip
            ├── RoutesPanel · BottomDrawer · ExplainabilityPanel
            ├── BayesianViz · AlgorithmComparison
            └── KnowledgeGraphView · Dashboard
```

---

## 🚢 Deployment

Deployed to Vercel with a single command:

```bash
vercel deploy --prod --name roadsafety-ai
```

The `vercel.json` config tells Vercel to build from `frontend/` and serve `frontend/dist/`. Build time: **~34 seconds**. Bundle: **520 KB gzipped**.

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **[PROJECT_REPORT.md](PROJECT_REPORT.md)** | Complete math/algorithm walkthrough — 17 sections, every formula, every CPT, every line of pseudocode explained |
| **[PLAN.md](PLAN.md)** | Initial design plan and feature scoping |
| **[RoadSafety_AI_Presentation.pptx](RoadSafety_AI_Presentation.pptx)** | 10-slide academic deck for viva / classroom presentation |

---

## 🎨 Design Philosophy

### "Don't Scare the Driver"
Raw numbers like "*1,500 fatalities/year on this route*" are alarming in isolation. The UX deliberately reframes:

| Internal Label | UI Label |
|---|---|
| LOW | **COMFORTABLE** |
| MODERATE | **STAY ALERT** |
| HIGH | **EXTRA CAUTION** |
| EXTREME | **HEIGHTENED CARE** |

A permanent disclaimer reminds users: *"These numbers represent the route's full annual traffic across all vehicles — your individual drive carries far less risk with safe practices."*

### Single map mode, single light theme
No tile switcher, no dark-mode toggle. **One opinionated, premium experience** — clean, professional, easy to present.

### AI on demand only
The Mistral co-pilot button is opt-in. Never auto-called. Free-tier-safe.

---

## 📜 License

**MIT** — use this freely as a reference for your own MFAI / AI projects.

---

## 🙏 Acknowledgments

- **MoRTH** (Ministry of Road Transport & Highways) — Indian accident statistics inspiration
- **OpenStreetMap** community — base map data
- **Stadia Maps** — premium raster tile hosting
- **OpenRouteService** — real road routing API
- **Mistral AI** — language model for safety briefs
- **MapLibre** community — open-source GL map renderer

---

<div align="center">

### Built with care for safer Indian roads.
**[🌐 Try the live demo →](https://roadsafety-ai.vercel.app)**

</div>
