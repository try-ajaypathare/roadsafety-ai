# RoadSafety AI

> **Hybrid FOL + Bayesian + ML Route Risk Engine for Indian Highways**
> An academic project for **Mathematical Foundation of Artificial Intelligence (MFAI)**

**🌐 Live:** https://roadsafety-ai.vercel.app

A web application that takes a source and destination among major Indian cities and returns the **safest route** with a transparent, mathematically rigorous explanation of why that route was chosen. Built around a **hybrid risk engine** that fuses three independent reasoning systems: First-Order Logic, Bayesian inference, and Random Forest scoring.

---

## ✨ Highlights

- **4 graph algorithms** run in parallel (BFS, Dijkstra, A*, Risk-Weighted Dijkstra) with side-by-side comparison
- **12 First-Order Logic rules** with weighted firing
- **Bayesian network** with conditional probability tables and live evidence updates
- **Random Forest** scoring with 11 learned features
- **Hybrid fusion equation** `R = α·FOL + β·Bayesian + γ·ML`
- **1,344 accident hotspots** rendered as a heatmap with clickable details
- **Hospital & police database** with names, phones, emergency lines, addresses
- **Live location** via browser geolocation, snaps to nearest city
- **Real road geometry** via OpenRouteService API
- **AI Co-pilot** — Mistral generates on-demand reassuring safety briefs
- **Interactive knowledge graph** of FOL rules using React Flow
- **National statistics dashboard** with Recharts
- **Trip cost calculator** — toll + fuel + food/rest, vehicle-aware pricing
- **Fully responsive** — Google Maps-style mobile UX with bottom drawer + horizontal route strip

---

## 🧮 MFAI Concepts Demonstrated

| Concept | Implementation |
|---------|----------------|
| **Graph Theory** | BFS, Dijkstra, A*, Risk-Weighted Dijkstra (with custom min-heap PQ) |
| **First-Order Logic** | 12 deterministic expert rules with weighted firing |
| **Bayesian Inference** | `P(A│E)` computation via Naive Bayes |
| **Bayesian Networks / CPTs** | Conditional probability tables with likelihood ratios |
| **Supervised ML** | Random Forest scoring (11 features) |
| **Unsupervised ML** | DBSCAN-pattern clustering for hotspot generation |
| **Linear Algebra** | Feature vectors, Haversine distance matrices |
| **Optimization** | Multi-objective routing (safety vs distance vs time) |
| **Heuristic Search** | A* with admissible Haversine heuristic |
| **Statistics** | National accident dashboard with breakdowns |

---

## 🛠 Tech Stack

| Layer | Tools |
|-------|-------|
| **Frontend** | Vite · React 18 · Tailwind CSS · Zustand |
| **Maps** | MapLibre GL JS · Stadia OSM Bright tiles · OpenRouteService |
| **AI** | Mistral AI (`mistral-small-latest`) for on-demand safety briefs |
| **Charts** | Recharts · React Flow (knowledge graph) |
| **Icons** | Lucide React |
| **Compute** | 100% client-side JavaScript — no backend |
| **Hosting** | Vercel (free tier) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Setup

```bash
git clone https://github.com/<your-username>/Roadsefty.git
cd Roadsefty/frontend
npm install
cp .env.example .env
# Fill in your API keys in .env
npm run dev
# → http://localhost:5173
```

### API Keys Needed

All three services have generous free tiers:

| Service | Sign up | Used for |
|---------|---------|----------|
| **OpenRouteService** | https://openrouteservice.org/dev/#/signup | Real road geometry (2,000 reqs/day free) |
| **Mistral AI** | https://console.mistral.ai/ | Optional AI safety brief (on-demand only) |
| **Mappls (optional)** | https://www.mappls.com/api | Fallback map tile provider |

The app works **without any keys** — it falls back to straight-line geometry between cities and shows static safety tips. The Mistral AI brief is opt-in via a button (won't burn quota).

### Production Build

```bash
npm run build      # outputs to frontend/dist/
npm run preview    # local preview of prod build
```

---

## 📦 Deployment

Deployed on Vercel via single command:

```bash
vercel deploy --prod --name roadsafety-ai
```

The `vercel.json` at the project root tells Vercel to build from the `frontend/` subdirectory and serve `frontend/dist`.

---

## 📂 Project Structure

```
Roadsefty/
├── PROJECT_REPORT.md            # Detailed project documentation
├── PLAN.md                      # Initial planning doc
├── README.md                    # this file
├── vercel.json                  # Vercel config
├── RoadSafety_AI_Presentation.pptx  # 10-slide academic PPT
├── build_ppt.js                 # PPT generation script
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx              # responsive layout root
        ├── index.css            # Tailwind + custom utilities
        ├── data/
        │   ├── cities.js        # 40 major Indian cities
        │   ├── highways.js      # 60+ highway edges + Haversine
        │   ├── hotspots.js      # 1,344 synthetic blackspots
        │   └── poi.js           # hospitals, police, fuel, tolls
        ├── algorithms/
        │   ├── graph.js         # BFS, Dijkstra, A*, Safest, PriorityQueue
        │   ├── fol.js           # 12 FOL rules + evaluator
        │   ├── bayesian.js      # CPTs + Naive Bayes inference
        │   ├── risk.js          # ML scoring + fusion engine
        │   └── routeStats.js    # aggregator: stats, toll, fuel, POIs
        ├── services/
        │   ├── tiles.js         # tile provider chain
        │   ├── routing.js       # OpenRouteService client
        │   ├── ai.js            # Mistral AI client
        │   └── location.js      # Geolocation + nearest-city
        ├── store/
        │   └── useStore.js      # Zustand global state
        └── components/
            ├── Header.jsx
            ├── Sidebar.jsx
            ├── MapView.jsx
            ├── MobileRouteStrip.jsx
            ├── RoutesPanel.jsx
            ├── BottomDrawer.jsx
            ├── ExplainabilityPanel.jsx
            ├── BayesianViz.jsx
            ├── AlgorithmComparison.jsx
            ├── KnowledgeGraphView.jsx
            └── Dashboard.jsx
```

---

## 🧪 The Math Behind It (Quick Reference)

### Hybrid Risk Fusion
```
R = α · FOL_score + β · Bayesian_score + γ · ML_score
where  α = 0.35,  β = 0.40,  γ = 0.25  (auto-normalized)
```

### Naive Bayes Posterior
```
P(A | E₁, …, Eₙ) = P(A) · ∏ P(Eᵢ | A)  /
                    [P(A) · ∏ P(Eᵢ | A) + P(¬A) · ∏ P(Eᵢ | ¬A)]
```

### A* Priority
```
f(n) = g(n) + h(n)
where  h(n) = haversine(coords[n], coords[target])  (admissible)
```

### Risk-Weighted Edge Cost
```
effective_cost(u, v) = distance(u, v) × (1 + edge_risk(u, v) / 100)
```

For the full math walkthrough, see [PROJECT_REPORT.md](PROJECT_REPORT.md).

---

## 🎨 Design Philosophy

- **Light theme only** — no dark mode toggle
- **Single map style** locked to OSM Bright (clean, Google-Maps-like)
- **Reassuring UX** — alarming labels softened (`FATAL` → `HEIGHTENED CARE`, `MODERATE` → `STAY ALERT`)
- **Don't scare the driver** — stats include a permanent disclaimer that individual trip risk is far lower than route averages
- **AI on-demand only** — Mistral brief requires button click (no auto-fetch, respects free tier)

---

## 📊 Example Output

**Delhi → Mumbai (default route):**
- Distance: 1,240 km
- ETA: 15h 30m
- Safety score: 64/100 (STAY ALERT)
- Fired FOL rules: 3 (out of 12)
- Estimated trip cost: ₹10,897 (toll ₹899 · petrol ₹8,138 · food/rest ₹1,860)
- 26 hospitals & 20 police units along the way

**Algorithm comparison for the same route:**
| Algorithm | Distance | Nodes Explored | Optimality |
|-----------|---------:|---------------:|------------|
| BFS | 1,240 km | 31 | Fewest hops only |
| Dijkstra | 1,240 km | 27 | Optimal weighted |
| A* | 1,240 km | **9** (3× faster) | Optimal + heuristic |
| Safest | 1,240 km | varies | Risk-weighted optimal |

---

## 📜 License

MIT — feel free to use this as a reference for your own MFAI / AI projects.

---

## 🙏 Acknowledgments

- **MoRTH (Ministry of Road Transport & Highways)** — Indian accident statistics inspiration
- **OpenStreetMap** — base map data
- **Stadia Maps** — tile hosting
- **OpenRouteService** — real road routing
- **Mistral AI** — language model for safety briefs

---

## 📞 Contact

Built as part of MFAI coursework. Questions? Open a GitHub issue.
