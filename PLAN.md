# RoadSafety AI - Project Plan
**Subject:** Mathematical Foundation of Artificial Intelligence (MFAI)
**Timeline:** 6 weeks (Solo)
**Goal:** Lean, professional route safety analyzer using FOL + Bayesian + Graph Algorithms

> **Philosophy:** Only essential features. Every feature must justify its existence by either (a) demonstrating an MFAI concept clearly, or (b) being absolutely needed for the product to work. **No fluff. No fancy.**

---

## 1. What We're Building (One-Liner)

A web app where you enter source → destination, and it returns the **safest route** with a **transparent risk explanation** (which logic rules fired, which probabilities matter, and why) — backed by real Indian highway accident data.

---

## 2. Why Ours is Better Than the Reference Site

| Reference Site | Our Project (Improvement) |
|----------------|---------------------------|
| BFS only for routing | **3 algorithms compared:** BFS + Dijkstra + A* (shows MFAI graph theory depth) |
| 8 FOL rules (static) | **12 FOL rules** + ML-learned rules from data |
| Fixed 45/55 fusion weights | **Configurable fusion** + show why these weights work (validation accuracy) |
| Bayesian only | **Bayesian + Random Forest** (shows ML breadth) |
| Static hotspot list | **DBSCAN clustering** generates hotspots dynamically from raw data (unsupervised ML) |
| No explainability of route choice | **"Why this route?"** panel — exact rules + probabilities + feature importance |

---

## 3. Final Tech Stack

| Layer | Tech | Reason |
|-------|------|--------|
| Frontend | **Vite + React 18 + TypeScript** | Fastest HMR, no Next.js compile lag |
| UI | **Tailwind CSS + shadcn/ui** | Premium, professional, zero CSS effort |
| Maps | **MapLibre GL JS + OpenStreetMap** | Free, smooth, vector tiles like Google Maps |
| Charts | **Recharts** | Clean, professional, lightweight |
| State | **Zustand** | No Redux boilerplate |
| Backend | **Python FastAPI** | Auto-docs, async, perfect for ML serving |
| ML/Math | **scikit-learn, NetworkX, NumPy, pgmpy** | Standard MFAI toolkit |
| Database | **SQLite** | Zero setup, ships with the project |
| Routing | **OpenRouteService API** (free tier) | Real Indian road network, no self-host hassle |

---

## 4. Core Features (8 — Each Justified)

### Feature 1: Route Planner with Algorithm Comparison
**What:** User enters source → destination. App shows 3 routes computed by **BFS, Dijkstra, A***. User sees side-by-side: distance, time, safety score, **algorithm steps explored**.
**Why MFAI:** Direct demonstration of graph theory algorithms with comparative analysis.
**Why essential:** Core product function.

### Feature 2: Hybrid Risk Engine (FOL + Bayesian + Random Forest)
**What:** Each route gets a risk score (LOW / MODERATE / HIGH / EXTREME) computed by fusion of:
- **FOL Rule Engine** (12 deterministic expert rules)
- **Bayesian Network** (conditional probability from evidence)
- **Random Forest** (ML-learned patterns from real data)
**Why MFAI:** Logic + Probability + ML — three pillars in one feature.
**Why essential:** Main USP.

### Feature 3: Conditional Inputs Panel
**What:** Side panel where user toggles: weather (clear/rain/fog), time of day, vehicle type (bike/car/truck), road type. Risk recalculates live.
**Why MFAI:** Demonstrates Bayesian inference with evidence updates (`P(Risk | Evidence)`).
**Why essential:** Without this, Bayesian feature is dead.

### Feature 4: Hotspot Map (DBSCAN Clustering)
**What:** Heatmap overlay showing accident blackspots on Indian highways. Computed by **DBSCAN** on real MoRTH/NCRB accident data.
**Why MFAI:** Unsupervised ML / clustering demonstration.
**Why essential:** Visual proof of risk model + data-driven approach.

### Feature 5: Bayesian Inference Visualizer
**What:** Live panel showing the probability calculation as evidence updates. Bar chart of factor weights + numerical Bayes formula updating in real-time.
**Why MFAI:** Makes probability theory visible and inspectable. Transparent math = high marks in viva.
**Why essential:** Core MFAI deliverable.

### Feature 6: Knowledge Graph / FOL Rule Tracer
**What:** Visual graph showing the 12 FOL rules and which ones fired for the current route. User can click a rule to see its logic statement.
**Why MFAI:** First-Order Logic representation — cornerstone of symbolic AI.
**Why essential:** Without this, FOL is invisible to user/examiner.

### Feature 7: Route Explainability Panel ("Why This Route?")
**What:** For the recommended route, shows: top 3 rules that fired, top 3 probability factors that mattered, top 3 ML feature importances. Plain English breakdown.
**Why MFAI:** ML explainability + model interpretability (a serious MFAI topic).
**Why essential:** Differentiator vs reference site (they don't explain).

### Feature 8: National Stats Dashboard
**What:** A separate page with India accident statistics (state-wise, year-wise, cause-wise) using Recharts. Justifies the data behind the model.
**Why MFAI:** Statistical analysis + data visualization.
**Why essential:** Gives credibility — "this isn't toy data, this is real."

---

## 5. What We're NOT Building (Cut from earlier plan)

❌ Trip history, favorites, share routes — **fluff, not MFAI**
❌ PDF export, print-friendly — **not needed for academic project**
❌ SOS button, emergency contacts — **product fluff**
❌ Hindi/English toggle — **scope creep**
❌ Festival/event awareness, fuel cost — **fluff**
❌ Speed limit alerts, rest stops — **fluff**
❌ User accident reporting — **fluff**
❌ Driver profile (age, experience) — **adds complexity, marginal value**
❌ 3D Pareto frontier plots — **fancy, doesn't add MFAI depth**
❌ Markov chains — **overlap with Bayesian, skip**
❌ Settings panel, dark mode — **scope creep**
❌ Algorithm visualizer animation — **nice but not essential; show step counts in route panel instead**

---

## 6. UI Design Principles

- **Theme:** Off-white background (`#FAFAFA`), white cards, subtle borders (no heavy shadows)
- **Primary color:** Deep navy `#1E3A8A` (corporate/govt feel — fits road safety theme)
- **Accent:** Amber `#F59E0B` for moderate risk, soft red `#DC2626` for high/extreme
- **Font:** Inter (UI) + JetBrains Mono (numbers/data)
- **Layout:** Map center-stage. Left sidebar: inputs. Right sidebar: route list + risk panel. Bottom drawer: explainability + Bayesian viz (collapsible).
- **Inspiration:** Linear, Stripe Dashboard, Vercel Analytics
- **Animations:** Only on data updates and panel transitions (Tailwind transitions, no Framer Motion needed)
- **No:** dark mode, gradients, neon, glassmorphism, futuristic fonts

---

## 7. MFAI Concept Mapping

| MFAI Concept | Feature Where Demonstrated |
|--------------|---------------------------|
| **Graph Theory** (BFS, Dijkstra, A*) | Feature 1 — Route Planner |
| **First-Order Logic** | Feature 6 — Knowledge Graph + Feature 2 (FOL engine) |
| **Probability & Bayesian Inference** | Feature 5 — Bayesian Visualizer + Feature 2 |
| **Bayesian Networks** | Feature 2 — Risk Engine (pgmpy) |
| **Supervised ML (Random Forest)** | Feature 2 — Risk Engine + Feature 7 — Explainability |
| **Unsupervised ML (DBSCAN)** | Feature 4 — Hotspot clustering |
| **Linear Algebra** | Feature vectors in ML, distance matrices in graph |
| **Optimization** | A* heuristic, fusion weight tuning |
| **Statistics & Data Analysis** | Feature 8 — Dashboard |

**Result:** Every MFAI concept maps to a visible, demonstrable feature. Nothing buried, nothing skipped.

---

## 8. The 12 FOL Rules (Initial Draft — Refine Later)

```prolog
1. unsafe(R) :- weather(R, fog) ∧ visibility(R, low).
2. unsafe(R) :- time(R, night) ∧ road_type(R, ghat).
3. unsafe(R) :- accident_count(R, X) ∧ X > 50.
4. unsafe(R) :- weather(R, rain) ∧ surface(R, slippery).
5. unsafe(R) :- vehicle(V, truck) ∧ road_width(R, narrow).
6. unsafe(R) :- speed_limit(R, X) ∧ X > 80 ∧ accident_density(R, high).
7. unsafe(R) :- blackspot(R) ∧ time(R, peak_hour).
8. unsafe(R) :- weather(R, fog) ∧ time(R, night).
9. unsafe(R) :- road_condition(R, construction).
10. unsafe(R) :- intersection_density(R, high) ∧ visibility(R, low).
11. unsafe(R) :- vehicle(V, bike) ∧ weather(R, rain).
12. unsafe(R) :- prior_fatal_accident(R) ∧ same_conditions(R).
```

---

## 9. Phased Roadmap (6 Weeks)

### **Week 1: Foundation**
- Vite + React + TS + Tailwind + shadcn/ui setup
- FastAPI backend skeleton + SQLite
- MapLibre integration + OpenStreetMap tiles
- Indian cities autocomplete dataset
- UI shell (sidebars, map area)

### **Week 2: Routing**
- OpenRouteService API integration
- BFS + Dijkstra + A* implementations (NetworkX)
- Multi-route generation with comparative metrics
- Route panel UI with algorithm tabs

### **Week 3: Data + Hotspots**
- Clean MoRTH/NCRB accident datasets
- Load into SQLite with geo-coordinates
- DBSCAN clustering for hotspots
- Heatmap layer on map

### **Week 4: FOL + Bayesian Engine**
- 12 FOL rules implemented
- Bayesian Network with pgmpy
- Risk fusion engine
- Conditional inputs panel + live updates

### **Week 5: ML + Explainability**
- Random Forest model trained on accident features
- Feature importance + SHAP-lite explanations
- Knowledge graph visualizer (D3 or React Flow)
- Bayesian inference visualizer
- Explainability panel

### **Week 6: Dashboard + Polish**
- National stats dashboard with Recharts
- Final UI polish + responsive testing
- Documentation: REPORT.md + math behind doc
- Demo video + presentation deck

---

## 10. Folder Structure

```
Roadsefty/
├── frontend/                     # Vite + React + TS
│   ├── src/
│   │   ├── components/           # shadcn UI components
│   │   ├── features/
│   │   │   ├── map/              # Map + layers
│   │   │   ├── routing/          # Route panel, algorithm tabs
│   │   │   ├── risk-engine/      # Conditional inputs, risk display
│   │   │   ├── bayesian-viz/     # Probability visualizer
│   │   │   ├── knowledge-graph/  # FOL rules graph
│   │   │   ├── explainability/   # Why-this-route panel
│   │   │   └── dashboard/        # Stats page
│   │   ├── store/                # Zustand stores
│   │   ├── lib/                  # API client, utils
│   │   └── App.tsx
│   └── package.json
├── backend/                      # FastAPI
│   ├── app/
│   │   ├── api/                  # /route, /risk, /hotspots, /stats
│   │   ├── algorithms/           # bfs.py, dijkstra.py, astar.py
│   │   ├── fol/                  # rule_engine.py, rules.py
│   │   ├── bayesian/             # network.py (pgmpy)
│   │   ├── ml/                   # random_forest.py, dbscan.py
│   │   ├── data/                 # loaders, cleaners
│   │   └── main.py
│   ├── models/                   # trained .pkl
│   ├── notebooks/                # EDA, training
│   └── requirements.txt
├── data/
│   ├── raw/                      # MoRTH, NCRB original files
│   ├── processed/                # cleaned CSVs, accidents.db
│   └── geojson/                  # cities, highways
├── docs/
│   ├── REPORT.md                 # final project report
│   └── MATH_BEHIND.md            # MFAI explanations for viva
├── PLAN.md                       # this file
└── README.md
```

---

## 11. Locked Decisions

| Decision | Choice |
|----------|--------|
| **Geographic Scope** | All India (national + state highways) |
| **Primary Color** | Deep Navy `#1E3A8A` |
| **Routing Engine** | OpenRouteService API (free tier, 2000 req/day) |
| **Deliverable Focus** | Working website (polished, demo-ready) |

### Notes for "All India" Scope
- Data volume large → load on-demand (lazy loading by viewport bounds)
- Cluster hotspots at state level first, then drill down on zoom
- SQLite indexed by lat/lng grid for fast geo-queries
- Start by ingesting top 10 states by accident count, expand iteratively
