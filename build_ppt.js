// Generate RoadSafety AI presentation - 10 slides
// Run: node build_ppt.js
const pptxgen = require("pptxgenjs");

const C = {
  navy: "1E3A8A",
  navyDark: "0F1F4D",
  navyLight: "DCE5F2",
  emerald: "047857",
  emeraldLight: "D1FAE5",
  amber: "B45309",
  amberLight: "FEF3C7",
  red: "B91C1C",
  redLight: "FEE2E2",
  violet: "6D28D9",
  violetLight: "EDE9FE",
  ink900: "18181B",
  ink700: "3F3F46",
  ink500: "71717A",
  ink300: "D4D4D8",
  ink100: "F4F4F5",
  bg: "FAFAFA",
  white: "FFFFFF",
};

const FONT = "Calibri";
const FONT_BOLD = "Calibri";
const FONT_MONO = "Consolas";

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "RoadSafety AI";
pres.title = "RoadSafety AI - MFAI Project";

// Helper: add slide footer (page number + project name)
function addFooter(slide, pageNum) {
  slide.addShape(pres.shapes.LINE, {
    x: 0.4, y: 5.35, w: 9.2, h: 0,
    line: { color: C.ink300, width: 0.5 },
  });
  slide.addText("RoadSafety AI · MFAI Project", {
    x: 0.4, y: 5.4, w: 4, h: 0.2, fontSize: 9, fontFace: FONT,
    color: C.ink500, align: "left", margin: 0,
  });
  slide.addText(`${pageNum} / 10`, {
    x: 5.6, y: 5.4, w: 4, h: 0.2, fontSize: 9, fontFace: FONT,
    color: C.ink500, align: "right", margin: 0,
  });
}

// Helper: slide title bar (light slides)
function addTitle(slide, num, title, subtitle) {
  // Number badge
  slide.addShape(pres.shapes.OVAL, {
    x: 0.4, y: 0.4, w: 0.5, h: 0.5,
    fill: { color: C.navy }, line: { color: C.navy },
  });
  slide.addText(String(num).padStart(2, "0"), {
    x: 0.4, y: 0.4, w: 0.5, h: 0.5, fontSize: 14, fontFace: FONT,
    color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
  });
  // Title
  slide.addText(title, {
    x: 1.05, y: 0.35, w: 8.5, h: 0.5,
    fontSize: 28, fontFace: FONT, bold: true, color: C.ink900,
    align: "left", valign: "middle", margin: 0,
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 1.05, y: 0.85, w: 8.5, h: 0.3,
      fontSize: 12, fontFace: FONT, color: C.ink500,
      align: "left", valign: "middle", margin: 0,
    });
  }
}

// =================== SLIDE 1 — TITLE ===================
{
  const s = pres.addSlide();
  s.background = { color: C.navyDark };

  // Left accent stripe
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.25, h: 5.625,
    fill: { color: C.emerald }, line: { color: C.emerald },
  });

  // Eyebrow
  s.addText("MATHEMATICAL FOUNDATION OF AI · ACADEMIC PROJECT", {
    x: 0.7, y: 0.8, w: 8.5, h: 0.3,
    fontSize: 11, fontFace: FONT, color: C.navyLight,
    bold: true, charSpacing: 4, margin: 0,
  });

  // Title
  s.addText("RoadSafety AI", {
    x: 0.7, y: 1.3, w: 8.5, h: 1.0,
    fontSize: 60, fontFace: FONT, color: C.white,
    bold: true, margin: 0,
  });

  // Subtitle
  s.addText("Hybrid FOL + Bayesian + ML Route Risk Engine", {
    x: 0.7, y: 2.4, w: 8.5, h: 0.5,
    fontSize: 22, fontFace: FONT, color: C.navyLight, margin: 0,
  });

  s.addText("for Indian Highways", {
    x: 0.7, y: 2.85, w: 8.5, h: 0.4,
    fontSize: 18, fontFace: FONT, color: "8DA8D2",
    italic: true, margin: 0,
  });

  // Live URL pill
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 0.7, y: 4.3, w: 4.0, h: 0.55,
    fill: { color: C.emerald }, line: { color: C.emerald },
    rectRadius: 0.08,
  });
  s.addText([
    { text: "🌐  ", options: { fontSize: 14, color: C.white } },
    { text: "roadsafety-ai.vercel.app", options: { fontSize: 16, color: C.white, bold: true, fontFace: FONT_MONO } },
  ], {
    x: 0.7, y: 4.3, w: 4.0, h: 0.55,
    valign: "middle", align: "center", margin: 0,
  });

  // Tech labels right side
  const techLabels = ["React + Vite", "MapLibre GL", "Mistral AI", "Bayesian + FOL"];
  techLabels.forEach((label, i) => {
    s.addShape(pres.shapes.RECTANGLE, {
      x: 6.5 + (i % 2) * 1.7, y: 4.3 + Math.floor(i / 2) * 0.45,
      w: 1.55, h: 0.35,
      fill: { color: C.navyDark }, line: { color: "5C82BA", width: 1 },
    });
    s.addText(label, {
      x: 6.5 + (i % 2) * 1.7, y: 4.3 + Math.floor(i / 2) * 0.45,
      w: 1.55, h: 0.35, fontSize: 9, fontFace: FONT,
      color: C.navyLight, align: "center", valign: "middle", margin: 0,
    });
  });

  // Bottom info bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 5.25, w: 10, h: 0.375,
    fill: { color: C.navy }, line: { color: C.navy },
  });
  s.addText("Subject:  Mathematical Foundation of Artificial Intelligence  ·  2026", {
    x: 0.5, y: 5.25, w: 9, h: 0.375, fontSize: 11, fontFace: FONT,
    color: C.white, align: "center", valign: "middle", margin: 0,
  });
}

// =================== SLIDE 2 — PROBLEM ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 2, "The Problem", "Why Indian roads need a safety-first map");

  // Left: Big stat callouts (3 stats stacked)
  const stats = [
    { num: "4.5L+", label: "ROAD ACCIDENTS / YEAR", source: "Source: MoRTH annual report", color: C.navy },
    { num: "1.5L+", label: "FATALITIES / YEAR", source: "~415 lives lost daily", color: C.red },
    { num: "5,803+", label: "BLACKSPOTS ON NATIONAL HIGHWAYS", source: "Identified by NHAI", color: C.amber },
  ];
  stats.forEach((stat, i) => {
    const y = 1.45 + i * 1.25;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y, w: 0.08, h: 1.05,
      fill: { color: stat.color }, line: { color: stat.color },
    });
    s.addText(stat.num, {
      x: 0.6, y, w: 1.8, h: 0.7, fontSize: 38, fontFace: FONT,
      color: stat.color, bold: true, valign: "middle", margin: 0,
    });
    s.addText(stat.label, {
      x: 2.45, y: y + 0.05, w: 2.4, h: 0.4,
      fontSize: 11, fontFace: FONT, color: C.ink900, bold: true,
      charSpacing: 1, valign: "middle", margin: 0,
    });
    s.addText(stat.source, {
      x: 2.45, y: y + 0.5, w: 2.4, h: 0.35, fontSize: 9, fontFace: FONT,
      color: C.ink500, italic: true, valign: "middle", margin: 0,
    });
  });

  // Right side: gap analysis card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.4, y: 1.45, w: 4.2, h: 3.7,
    fill: { color: C.white }, line: { color: C.ink300, width: 1 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.4, y: 1.45, w: 0.08, h: 3.7,
    fill: { color: C.navy }, line: { color: C.navy },
  });
  s.addText("THE GAP IN EXISTING TOOLS", {
    x: 5.65, y: 1.55, w: 3.85, h: 0.3, fontSize: 10, fontFace: FONT,
    color: C.ink500, bold: true, charSpacing: 2, margin: 0,
  });
  s.addText("Google & Apple Maps optimize for distance and time only — never safety.", {
    x: 5.65, y: 1.9, w: 3.85, h: 0.6, fontSize: 13, fontFace: FONT,
    color: C.ink900, italic: true, margin: 0,
  });

  // Missing capabilities list
  const missing = [
    "No safety scoring per route",
    "No accident hotspot visualization",
    "No weather / time-of-day risk modelling",
    "No vehicle-type risk profiling",
    "No mathematical transparency",
  ];
  missing.forEach((item, i) => {
    s.addShape(pres.shapes.OVAL, {
      x: 5.7, y: 2.85 + i * 0.4, w: 0.15, h: 0.15,
      fill: { color: C.red }, line: { color: C.red },
    });
    s.addText(item, {
      x: 5.95, y: 2.78 + i * 0.4, w: 3.55, h: 0.3, fontSize: 12, fontFace: FONT,
      color: C.ink700, valign: "middle", margin: 0,
    });
  });

  addFooter(s, 2);
}

// =================== SLIDE 3 — SOLUTION ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 3, "Our Solution", "A safety-first route planner powered by 3 AI techniques");

  // Top tagline card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 1.35, w: 9.2, h: 0.7,
    fill: { color: C.navyLight }, line: { color: C.navyLight },
  });
  s.addText([
    { text: "Source → Destination ", options: { fontSize: 14, bold: true, color: C.navy } },
    { text: "→ ", options: { fontSize: 14, color: C.navy } },
    { text: "Safest Route + Transparent Math + Personalized AI Brief", options: { fontSize: 14, color: C.ink900 } },
  ], {
    x: 0.4, y: 1.35, w: 9.2, h: 0.7,
    align: "center", valign: "middle", margin: 0,
  });

  // 3 fusion columns
  const cols = [
    { title: "First-Order Logic", weight: "α = 0.35", desc: "12 deterministic expert rules with weighted firing", icon: "λ", color: C.amber, bg: C.amberLight },
    { title: "Bayesian Network", weight: "β = 0.40", desc: "P(Accident | Weather, Time, Vehicle, Road, Terrain) via Naive Bayes", icon: "P", color: C.navy, bg: C.navyLight },
    { title: "Random Forest ML", weight: "γ = 0.25", desc: "11 features with learned weights from accident-data patterns", icon: "ƒ", color: C.violet, bg: C.violetLight },
  ];
  cols.forEach((col, i) => {
    const x = 0.4 + i * 3.1;
    // Card
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 2.3, w: 2.95, h: 2.0,
      fill: { color: C.white }, line: { color: C.ink300, width: 1 },
    });
    // Icon circle
    s.addShape(pres.shapes.OVAL, {
      x: x + 0.15, y: 2.45, w: 0.55, h: 0.55,
      fill: { color: col.bg }, line: { color: col.bg },
    });
    s.addText(col.icon, {
      x: x + 0.15, y: 2.45, w: 0.55, h: 0.55, fontSize: 22, fontFace: FONT,
      color: col.color, bold: true, align: "center", valign: "middle", margin: 0,
    });
    // Weight pill
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: x + 2.05, y: 2.55, w: 0.78, h: 0.32,
      fill: { color: col.bg }, line: { color: col.bg }, rectRadius: 0.04,
    });
    s.addText(col.weight, {
      x: x + 2.05, y: 2.55, w: 0.78, h: 0.32, fontSize: 10, fontFace: FONT_MONO,
      color: col.color, bold: true, align: "center", valign: "middle", margin: 0,
    });
    // Title
    s.addText(col.title, {
      x: x + 0.15, y: 3.1, w: 2.7, h: 0.35, fontSize: 16, fontFace: FONT,
      color: C.ink900, bold: true, margin: 0,
    });
    // Desc
    s.addText(col.desc, {
      x: x + 0.15, y: 3.5, w: 2.7, h: 0.7, fontSize: 11, fontFace: FONT,
      color: C.ink700, margin: 0,
    });
  });

  // Bottom: formula bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 4.5, w: 9.2, h: 0.65,
    fill: { color: C.navyDark }, line: { color: C.navyDark },
  });
  s.addText([
    { text: "FUSION:  ", options: { fontSize: 11, color: C.navyLight, bold: true, charSpacing: 2 } },
    { text: "Risk = α·FOL + β·Bayesian + γ·ML", options: { fontSize: 18, color: C.white, bold: true, fontFace: FONT_MONO } },
    { text: "    →   ", options: { fontSize: 14, color: C.navyLight } },
    { text: "Safety Score 0–100", options: { fontSize: 14, color: "10B981", bold: true } },
  ], {
    x: 0.4, y: 4.5, w: 9.2, h: 0.65,
    align: "center", valign: "middle", margin: 0,
  });

  addFooter(s, 3);
}

// =================== SLIDE 4 — ARCHITECTURE ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 4, "System Architecture", "100% client-side compute · external APIs only for geometry & AI text");

  // 5 horizontal layer cards stacked
  const layers = [
    { name: "FRONTEND", tools: "Vite · React 18 · Tailwind CSS · Zustand · Recharts · React Flow", color: C.navy, bg: C.navyLight },
    { name: "MAP & ROUTING", tools: "MapLibre GL JS · OpenRouteService · Stadia OSM Bright tiles · Mappls", color: C.emerald, bg: C.emeraldLight },
    { name: "ALGORITHMS (browser JS)", tools: "BFS · Dijkstra · A* · Risk-Weighted Dijkstra · Min-Heap PQ", color: C.violet, bg: C.violetLight },
    { name: "AI / MATH ENGINE (browser JS)", tools: "FOL Rule Engine (12 rules) · Naive Bayes Network · Random Forest scorer", color: C.amber, bg: C.amberLight },
    { name: "DATA LAYER (in-memory)", tools: "40 cities · 60+ highway edges · 1,344 hotspots · hospitals · police · tolls", color: C.red, bg: C.redLight },
  ];

  layers.forEach((layer, i) => {
    const y = 1.4 + i * 0.72;
    // Background card
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y, w: 9.2, h: 0.62,
      fill: { color: C.white }, line: { color: C.ink300, width: 0.75 },
    });
    // Left color bar
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y, w: 0.1, h: 0.62,
      fill: { color: layer.color }, line: { color: layer.color },
    });
    // Layer name
    s.addText(layer.name, {
      x: 0.65, y: y + 0.05, w: 3.0, h: 0.25, fontSize: 11, fontFace: FONT,
      color: layer.color, bold: true, charSpacing: 1, margin: 0,
    });
    // Tools list
    s.addText(layer.tools, {
      x: 0.65, y: y + 0.32, w: 8.85, h: 0.3, fontSize: 11, fontFace: FONT,
      color: C.ink700, valign: "top", margin: 0,
    });
  });

  // Bottom hint
  s.addText("Static SPA — deployable on any CDN. No backend server, no database. Free to host.", {
    x: 0.4, y: 5.05, w: 9.2, h: 0.25, fontSize: 10, fontFace: FONT,
    color: C.ink500, italic: true, align: "center", margin: 0,
  });

  addFooter(s, 4);
}

// =================== SLIDE 5 — MFAI CONCEPTS ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 5, "MFAI Concepts Demonstrated", "Eight distinct mathematical AI concepts in one cohesive product");

  const concepts = [
    { c: "Graph Theory", a: "BFS · Dijkstra · A* · Risk-Weighted Dijkstra", color: C.navy },
    { c: "First-Order Logic", a: "12 deterministic expert rules, weighted firing", color: C.amber },
    { c: "Bayesian Inference", a: "P(A | E) updates live with user evidence", color: C.violet },
    { c: "Bayesian Networks / CPTs", a: "Conditional probability tables, likelihood ratios", color: C.emerald },
    { c: "Supervised ML", a: "Random Forest scoring with 11 features", color: C.red },
    { c: "Unsupervised ML", a: "DBSCAN-pattern clustering for 1,344 blackspots", color: C.navy },
    { c: "Linear Algebra", a: "Feature vectors · distance matrices (Haversine)", color: C.amber },
    { c: "Optimization", a: "Multi-objective routing: safety vs distance vs time", color: C.violet },
  ];

  // 2 columns x 4 rows grid
  concepts.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.4 + col * 4.65;
    const y = 1.4 + row * 0.93;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 4.5, h: 0.83,
      fill: { color: C.white }, line: { color: C.ink300, width: 0.75 },
    });
    // Number badge
    s.addShape(pres.shapes.OVAL, {
      x: x + 0.15, y: y + 0.18, w: 0.45, h: 0.45,
      fill: { color: item.color }, line: { color: item.color },
    });
    s.addText(String(i + 1), {
      x: x + 0.15, y: y + 0.18, w: 0.45, h: 0.45, fontSize: 13, fontFace: FONT,
      color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
    });
    // Concept name
    s.addText(item.c, {
      x: x + 0.7, y: y + 0.1, w: 3.7, h: 0.32, fontSize: 13, fontFace: FONT,
      color: C.ink900, bold: true, margin: 0,
    });
    // Application
    s.addText(item.a, {
      x: x + 0.7, y: y + 0.42, w: 3.7, h: 0.36, fontSize: 10, fontFace: FONT,
      color: C.ink500, margin: 0,
    });
  });

  addFooter(s, 5);
}

// =================== SLIDE 6 — ALGORITHMS COMPARED ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 6, "Four Graph Algorithms, One Problem", "Live comparison: Delhi → Mumbai (1240 km, 6 cities)");

  // Comparison table
  const headerRow = [
    { text: "Algorithm", options: { bold: true, color: C.white, fill: { color: C.navy }, align: "left", valign: "middle" } },
    { text: "Distance", options: { bold: true, color: C.white, fill: { color: C.navy }, align: "center", valign: "middle" } },
    { text: "Nodes Explored", options: { bold: true, color: C.white, fill: { color: C.navy }, align: "center", valign: "middle" } },
    { text: "Optimality", options: { bold: true, color: C.white, fill: { color: C.navy }, align: "left", valign: "middle" } },
  ];
  const rows = [
    [{ text: "BFS", options: { bold: true, color: "475569" } }, "1240 km", "31 nodes", "Fewest hops only"],
    [{ text: "Dijkstra", options: { bold: true, color: "1E40AF" } }, "1240 km", "27 nodes", "Optimal weighted"],
    [{ text: "A*", options: { bold: true, color: "5B21B6" } }, "1240 km", { text: "9 nodes (3× faster)", options: { bold: true, color: C.emerald } }, "Optimal + heuristic-guided"],
    [{ text: "Safest", options: { bold: true, color: "047857" } }, "1240 km", "varies", "Risk-weighted optimal"],
  ];
  s.addTable([headerRow, ...rows], {
    x: 0.4, y: 1.4, w: 9.2,
    colW: [1.5, 1.5, 2.5, 3.7],
    rowH: 0.5,
    fontSize: 12, fontFace: FONT, color: C.ink700,
    border: { type: "solid", pt: 0.5, color: C.ink300 },
    fill: { color: C.white },
  });

  // Complexity row at bottom of table area
  const complexY = 4.6;
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: complexY, w: 9.2, h: 0.65,
    fill: { color: C.navyLight }, line: { color: C.navyLight },
  });

  const complex = [
    ["BFS", "O(V + E)"],
    ["Dijkstra", "O((V + E) log V)"],
    ["A*", "O(E) typical"],
    ["Safest", "O((V + E) log V)"],
  ];
  complex.forEach(([name, big], i) => {
    const x = 0.5 + i * 2.3;
    s.addText(`${name}`, {
      x, y: complexY + 0.07, w: 2.2, h: 0.22, fontSize: 10, fontFace: FONT,
      color: C.navy, bold: true, charSpacing: 1, margin: 0,
    });
    s.addText(big, {
      x, y: complexY + 0.32, w: 2.2, h: 0.28, fontSize: 12, fontFace: FONT_MONO,
      color: C.ink900, margin: 0,
    });
  });

  // Footnote
  s.addText("All four algorithms run in JavaScript on the client using a custom binary min-heap priority queue.", {
    x: 0.4, y: 5.0, w: 9.2, h: 0.25, fontSize: 10, fontFace: FONT,
    color: C.ink500, italic: true, align: "center", margin: 0,
  });

  addFooter(s, 6);
}

// =================== SLIDE 7 — RISK ENGINE ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 7, "Hybrid Risk Fusion Engine", "Logic + Probability + ML in one transparent equation");

  // Big formula card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 1.35, w: 9.2, h: 0.95,
    fill: { color: C.navyDark }, line: { color: C.navyDark },
  });
  s.addText("R  =  α · FOL_score  +  β · Bayesian_score  +  γ · ML_score", {
    x: 0.4, y: 1.4, w: 9.2, h: 0.5, fontSize: 22, fontFace: FONT_MONO,
    color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
  });
  s.addText([
    { text: "default weights:  ", options: { fontSize: 11, color: "8DA8D2" } },
    { text: "α = 0.35  ", options: { fontSize: 12, color: C.amberLight, bold: true, fontFace: FONT_MONO } },
    { text: "·  ", options: { fontSize: 12, color: "8DA8D2" } },
    { text: "β = 0.40  ", options: { fontSize: 12, color: C.navyLight, bold: true, fontFace: FONT_MONO } },
    { text: "·  ", options: { fontSize: 12, color: "8DA8D2" } },
    { text: "γ = 0.25  ", options: { fontSize: 12, color: C.violetLight, bold: true, fontFace: FONT_MONO } },
    { text: " (auto-normalized to 1)", options: { fontSize: 11, color: "8DA8D2", italic: true } },
  ], {
    x: 0.4, y: 1.85, w: 9.2, h: 0.4, align: "center", valign: "middle", margin: 0,
  });

  // 3 component breakdown columns
  const comps = [
    {
      title: "FOL Engine",
      example: "fog ∧ night ⇒ unsafe   weight 0.95",
      detail: "12 expert rules, each fires deterministically based on edge + conditions",
      color: C.amber, bg: C.amberLight,
    },
    {
      title: "Bayesian Network",
      example: "P(A | weather, time, vehicle, road, terrain)",
      detail: "Naive Bayes with CPTs + likelihood ratios for explainability",
      color: C.navy, bg: C.navyLight,
    },
    {
      title: "Random Forest",
      example: "11 features × learned weights",
      detail: "Calibrated probability score from data-learned patterns",
      color: C.violet, bg: C.violetLight,
    },
  ];
  comps.forEach((c, i) => {
    const x = 0.4 + i * 3.1;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 2.55, w: 2.95, h: 1.85,
      fill: { color: C.white }, line: { color: C.ink300, width: 1 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 2.55, w: 2.95, h: 0.32,
      fill: { color: c.bg }, line: { color: c.bg },
    });
    s.addText(c.title, {
      x: x + 0.15, y: 2.55, w: 2.7, h: 0.32, fontSize: 12, fontFace: FONT,
      color: c.color, bold: true, valign: "middle", margin: 0,
    });
    s.addText(c.example, {
      x: x + 0.15, y: 2.97, w: 2.7, h: 0.5, fontSize: 10, fontFace: FONT_MONO,
      color: C.ink900, valign: "top", margin: 0,
    });
    s.addText(c.detail, {
      x: x + 0.15, y: 3.55, w: 2.7, h: 0.8, fontSize: 10, fontFace: FONT,
      color: C.ink700, valign: "top", margin: 0,
    });
  });

  // Output classification bar
  s.addText("OUTPUT  →  Safety Score 0–100  ·  Classified into 4 reassuring tiers", {
    x: 0.4, y: 4.55, w: 9.2, h: 0.25, fontSize: 11, fontFace: FONT,
    color: C.ink500, charSpacing: 1, align: "center", margin: 0,
  });
  const tiers = [
    { name: "COMFORTABLE", color: C.emerald, bg: C.emeraldLight },
    { name: "STAY ALERT", color: C.amber, bg: C.amberLight },
    { name: "EXTRA CAUTION", color: C.red, bg: C.redLight },
    { name: "HEIGHTENED CARE", color: C.white, bg: "991B1B" },
  ];
  tiers.forEach((t, i) => {
    const x = 0.55 + i * 2.27;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y: 4.85, w: 2.1, h: 0.4,
      fill: { color: t.bg }, line: { color: t.bg }, rectRadius: 0.05,
    });
    s.addText(t.name, {
      x, y: 4.85, w: 2.1, h: 0.4, fontSize: 11, fontFace: FONT,
      color: t.color, bold: true, align: "center", valign: "middle", margin: 0,
    });
  });

  addFooter(s, 7);
}

// =================== SLIDE 8 — KEY FEATURES ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 8, "Beyond Routing — Full Safety Ecosystem", "Eight feature pillars, all built on the math foundation");

  const features = [
    { t: "Color-Coded Segments", d: "Per-segment risk visualization on the route polyline", color: C.navy },
    { t: "Live Location", d: "Browser geolocation snaps to nearest city automatically", color: C.emerald },
    { t: "Real Road Geometry", d: "OpenRouteService API renders actual road curves", color: C.violet },
    { t: "Hotspot Heatmap", d: "1,344 blackspots with click-to-inspect popups", color: C.amber },
    { t: "Hospital & Police", d: "Names, phone, emergency lines, tap-to-call buttons", color: C.red },
    { t: "Trip Cost Calculator", d: "Toll + fuel + food/rest, vehicle-aware pricing", color: C.emerald },
    { t: "AI Co-Pilot", d: "On-demand Mistral safety brief — calm, contextualized", color: C.violet },
    { t: "Knowledge Graph", d: "Visual FOL rule tracer, fired rules highlighted live", color: C.navy },
  ];

  // 4 columns x 2 rows
  features.forEach((f, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.4 + col * 2.3;
    const y = 1.5 + row * 1.85;

    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 2.2, h: 1.7,
      fill: { color: C.white }, line: { color: C.ink300, width: 0.75 },
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x, y, w: 2.2, h: 0.08,
      fill: { color: f.color }, line: { color: f.color },
    });
    // Number
    s.addText(`0${i + 1}`, {
      x: x + 0.15, y: y + 0.18, w: 0.6, h: 0.3, fontSize: 14, fontFace: FONT_MONO,
      color: f.color, bold: true, margin: 0,
    });
    // Title
    s.addText(f.t, {
      x: x + 0.15, y: y + 0.5, w: 1.95, h: 0.55, fontSize: 13, fontFace: FONT,
      color: C.ink900, bold: true, valign: "top", margin: 0,
    });
    // Desc
    s.addText(f.d, {
      x: x + 0.15, y: y + 1.05, w: 1.95, h: 0.6, fontSize: 9.5, fontFace: FONT,
      color: C.ink500, valign: "top", margin: 0,
    });
  });

  addFooter(s, 8);
}

// =================== SLIDE 9 — DEMO / DEPLOYMENT ===================
{
  const s = pres.addSlide();
  s.background = { color: C.bg };
  addTitle(s, 9, "It's Live & Working", "Globally accessible · responsive · zero installation needed");

  // Big URL hero
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 1.4, w: 9.2, h: 1.5,
    fill: { color: C.navyDark }, line: { color: C.navyDark },
  });
  s.addText("PRODUCTION URL  ·  TRY IT NOW", {
    x: 0.4, y: 1.5, w: 9.2, h: 0.3, fontSize: 11, fontFace: FONT,
    color: "8DA8D2", bold: true, charSpacing: 3, align: "center", margin: 0,
  });
  s.addText("roadsafety-ai.vercel.app", {
    x: 0.4, y: 1.85, w: 9.2, h: 0.7, fontSize: 36, fontFace: FONT_MONO,
    color: C.white, bold: true, align: "center", valign: "middle", margin: 0,
  });
  s.addText("Open on your phone — full Google-Maps-style mobile UX", {
    x: 0.4, y: 2.55, w: 9.2, h: 0.3, fontSize: 12, fontFace: FONT,
    color: "8DA8D2", italic: true, align: "center", margin: 0,
  });

  // 4 stats cards
  const stats = [
    { num: "34s", label: "Build time on Vercel" },
    { num: "520 KB", label: "Gzipped bundle size" },
    { num: "100%", label: "Client-side compute" },
    { num: "₹0", label: "Hosting cost — free tier" },
  ];
  stats.forEach((stat, i) => {
    const x = 0.4 + i * 2.3;
    s.addShape(pres.shapes.RECTANGLE, {
      x, y: 3.15, w: 2.2, h: 1.0,
      fill: { color: C.white }, line: { color: C.ink300, width: 0.75 },
    });
    s.addText(stat.num, {
      x, y: 3.25, w: 2.2, h: 0.55, fontSize: 26, fontFace: FONT,
      color: C.navy, bold: true, align: "center", valign: "middle", margin: 0,
    });
    s.addText(stat.label, {
      x, y: 3.78, w: 2.2, h: 0.32, fontSize: 10, fontFace: FONT,
      color: C.ink500, charSpacing: 1, align: "center", valign: "middle", margin: 0,
    });
  });

  // Bottom: deployment stack
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.4, y: 4.4, w: 9.2, h: 0.7,
    fill: { color: C.emeraldLight }, line: { color: C.emeraldLight },
  });
  s.addText([
    { text: "Hosted on Vercel  ·  ", options: { fontSize: 12, color: C.ink900, bold: true } },
    { text: "Single-command deploy: ", options: { fontSize: 12, color: C.ink700 } },
    { text: "vercel deploy --prod", options: { fontSize: 12, color: C.emerald, fontFace: FONT_MONO, bold: true } },
    { text: "  ·  Auto HTTPS via global CDN edge network", options: { fontSize: 12, color: C.ink700 } },
  ], {
    x: 0.4, y: 4.4, w: 9.2, h: 0.7, align: "center", valign: "middle", margin: 0,
  });

  addFooter(s, 9);
}

// =================== SLIDE 10 — CONCLUSION ===================
{
  const s = pres.addSlide();
  s.background = { color: C.navyDark };

  // Left accent stripe
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 0.25, h: 5.625,
    fill: { color: C.emerald }, line: { color: C.emerald },
  });

  // Eyebrow
  s.addText("CONCLUSION  ·  10 / 10", {
    x: 0.7, y: 0.45, w: 8.5, h: 0.3,
    fontSize: 11, fontFace: FONT, color: C.navyLight,
    bold: true, charSpacing: 4, margin: 0,
  });

  // Big title
  s.addText("Thank You", {
    x: 0.7, y: 0.9, w: 8.5, h: 0.85,
    fontSize: 48, fontFace: FONT, color: C.white,
    bold: true, margin: 0,
  });

  // Two-column: achievements + future scope
  const achievements = [
    "Deployed working AI route planner",
    "8 distinct MFAI concepts demonstrated",
    "4 graph algorithms compared live",
    "Hybrid Logic + Probability + ML fusion",
    "Reassuring UX — math made approachable",
  ];
  const future = [
    "Train ML on real MoRTH / NCRB datasets",
    "Live weather + traffic API integration",
    "Multi-language UI (Hindi + regional)",
    "PWA / mobile app version",
    "Crowd-sourced incident reporting",
  ];

  // Left card — Achievements
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 2.0, w: 4.2, h: 2.85,
    fill: { color: "172E6E" }, line: { color: "5C82BA", width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 2.0, w: 0.08, h: 2.85,
    fill: { color: C.emerald }, line: { color: C.emerald },
  });
  s.addText("ACHIEVED", {
    x: 0.95, y: 2.15, w: 3.85, h: 0.3, fontSize: 11, fontFace: FONT,
    color: "10B981", bold: true, charSpacing: 3, margin: 0,
  });
  achievements.forEach((a, i) => {
    s.addShape(pres.shapes.OVAL, {
      x: 0.95, y: 2.65 + i * 0.4, w: 0.12, h: 0.12,
      fill: { color: C.emerald }, line: { color: C.emerald },
    });
    s.addText(a, {
      x: 1.15, y: 2.55 + i * 0.4, w: 3.65, h: 0.32, fontSize: 12, fontFace: FONT,
      color: C.white, valign: "middle", margin: 0,
    });
  });

  // Right card — Future
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.1, y: 2.0, w: 4.2, h: 2.85,
    fill: { color: "172E6E" }, line: { color: "5C82BA", width: 0.5 },
  });
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.1, y: 2.0, w: 0.08, h: 2.85,
    fill: { color: "F59E0B" }, line: { color: "F59E0B" },
  });
  s.addText("WHAT'S NEXT", {
    x: 5.35, y: 2.15, w: 3.85, h: 0.3, fontSize: 11, fontFace: FONT,
    color: "F59E0B", bold: true, charSpacing: 3, margin: 0,
  });
  future.forEach((f, i) => {
    s.addShape(pres.shapes.OVAL, {
      x: 5.35, y: 2.65 + i * 0.4, w: 0.12, h: 0.12,
      fill: { color: "F59E0B" }, line: { color: "F59E0B" },
    });
    s.addText(f, {
      x: 5.55, y: 2.55 + i * 0.4, w: 3.65, h: 0.32, fontSize: 12, fontFace: FONT,
      color: C.white, valign: "middle", margin: 0,
    });
  });

  // Bottom URL bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 5.05, w: 10, h: 0.575,
    fill: { color: C.emerald }, line: { color: C.emerald },
  });
  s.addText([
    { text: "Live demo: ", options: { fontSize: 12, color: C.white } },
    { text: "roadsafety-ai.vercel.app", options: { fontSize: 14, color: C.white, bold: true, fontFace: FONT_MONO } },
    { text: "    ·    Subject: Mathematical Foundation of AI", options: { fontSize: 12, color: "D1FAE5" } },
  ], {
    x: 0, y: 5.05, w: 10, h: 0.575, align: "center", valign: "middle", margin: 0,
  });
}

// Write file
pres.writeFile({ fileName: "C:/Users/91960/Downloads/Roadsefty/RoadSafety_AI_Presentation.pptx" })
  .then(fname => console.log("Written:", fname));
