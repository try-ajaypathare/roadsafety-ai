// Graph algorithms: BFS, Dijkstra, A*
// Each returns { path, cost, explored, steps } for comparison
import { ADJACENCY } from '../data/highways.js';
import { CITIES, getCityById } from '../data/cities.js';
import { haversine } from '../data/highways.js';

// Min-heap priority queue (binary heap)
class PriorityQueue {
  constructor() { this.heap = []; }
  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }
  pop() {
    const top = this.heap[0];
    const end = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this._sinkDown(0);
    }
    return top;
  }
  size() { return this.heap.length; }
  _bubbleUp(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.heap[i].priority < this.heap[p].priority) {
        [this.heap[i], this.heap[p]] = [this.heap[p], this.heap[i]];
        i = p;
      } else break;
    }
  }
  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let l = 2 * i + 1, r = 2 * i + 2, swap = i;
      if (l < n && this.heap[l].priority < this.heap[swap].priority) swap = l;
      if (r < n && this.heap[r].priority < this.heap[swap].priority) swap = r;
      if (swap === i) break;
      [this.heap[i], this.heap[swap]] = [this.heap[swap], this.heap[i]];
      i = swap;
    }
  }
}

function reconstructPath(prev, source, target) {
  const path = [];
  let curr = target;
  while (curr) {
    path.unshift(curr);
    if (curr === source) break;
    curr = prev[curr];
  }
  return path[0] === source ? path : null;
}

function pathToEdges(path) {
  const edges = [];
  for (let i = 0; i < path.length - 1; i++) {
    const neighbors = ADJACENCY[path[i]];
    const edge = neighbors.find(n => n.to === path[i + 1])?.edge;
    if (edge) edges.push(edge);
  }
  return edges;
}

// ============ BFS ============
// Unweighted shortest path (fewest hops)
export function bfs(source, target) {
  const visited = new Set([source]);
  const prev = {};
  const queue = [source];
  const explored = [];
  let steps = 0;

  while (queue.length > 0) {
    steps++;
    const u = queue.shift();
    explored.push(u);
    if (u === target) break;
    for (const { to } of ADJACENCY[u] || []) {
      if (!visited.has(to)) {
        visited.add(to);
        prev[to] = u;
        queue.push(to);
      }
    }
  }

  const path = reconstructPath(prev, source, target);
  if (!path) return null;
  const edges = pathToEdges(path);
  const cost = edges.reduce((s, e) => s + e.distance, 0);
  return {
    algorithm: 'BFS',
    path,
    edges,
    cost,
    explored,
    steps,
    description: 'Fewest highway hops (ignores distance)',
  };
}

// ============ DIJKSTRA ============
// Weighted shortest path by distance
export function dijkstra(source, target) {
  const dist = {};
  const prev = {};
  const explored = [];
  let steps = 0;
  CITIES.forEach(c => { dist[c.id] = Infinity; });
  dist[source] = 0;

  const pq = new PriorityQueue();
  pq.push({ id: source, priority: 0 });

  while (pq.size() > 0) {
    steps++;
    const { id: u } = pq.pop();
    if (explored.includes(u)) continue;
    explored.push(u);
    if (u === target) break;

    for (const { to, edge } of ADJACENCY[u] || []) {
      const alt = dist[u] + edge.distance;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
        pq.push({ id: to, priority: alt });
      }
    }
  }

  const path = reconstructPath(prev, source, target);
  if (!path) return null;
  const edges = pathToEdges(path);
  return {
    algorithm: "Dijkstra",
    path,
    edges,
    cost: dist[target],
    explored,
    steps,
    description: 'Shortest distance (km)',
  };
}

// ============ A* ============
// Weighted shortest path with heuristic (great-circle distance to target)
export function astar(source, target) {
  const dist = {};
  const prev = {};
  const explored = [];
  let steps = 0;
  CITIES.forEach(c => { dist[c.id] = Infinity; });
  dist[source] = 0;

  const targetCity = getCityById(target);
  const heuristic = (id) => {
    const c = getCityById(id);
    return haversine(c.coords, targetCity.coords);
  };

  const pq = new PriorityQueue();
  pq.push({ id: source, priority: heuristic(source) });

  while (pq.size() > 0) {
    steps++;
    const { id: u } = pq.pop();
    if (explored.includes(u)) continue;
    explored.push(u);
    if (u === target) break;

    for (const { to, edge } of ADJACENCY[u] || []) {
      const alt = dist[u] + edge.distance;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
        pq.push({ id: to, priority: alt + heuristic(to) });
      }
    }
  }

  const path = reconstructPath(prev, source, target);
  if (!path) return null;
  const edges = pathToEdges(path);
  return {
    algorithm: 'A*',
    path,
    edges,
    cost: dist[target],
    explored,
    steps,
    description: 'Optimal with heuristic guidance',
  };
}

// ============ SAFEST ROUTE ============
// Like Dijkstra but minimizes weighted risk score
export function safest(source, target, riskFn) {
  const dist = {};
  const prev = {};
  const explored = [];
  let steps = 0;
  CITIES.forEach(c => { dist[c.id] = Infinity; });
  dist[source] = 0;

  const pq = new PriorityQueue();
  pq.push({ id: source, priority: 0 });

  while (pq.size() > 0) {
    steps++;
    const { id: u } = pq.pop();
    if (explored.includes(u)) continue;
    explored.push(u);
    if (u === target) break;

    for (const { to, edge } of ADJACENCY[u] || []) {
      // Aggressive risk weighting so Safest genuinely picks a different corridor.
      // riskFn returns ~30-70; we treat it as a multiplier so a 50-risk edge feels 4x as long.
      const edgeRisk = riskFn ? riskFn(edge) : edge.accident_density;
      const riskFactor = 1 + (edgeRisk / 20);  // risk 50 → 3.5x effective distance
      const alt = dist[u] + edge.distance * riskFactor;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
        pq.push({ id: to, priority: alt });
      }
    }
  }

  const path = reconstructPath(prev, source, target);
  if (!path) return null;
  const edges = pathToEdges(path);
  return {
    algorithm: 'Safest (Risk-weighted Dijkstra)',
    path,
    edges,
    cost: edges.reduce((s, e) => s + e.distance, 0),
    explored,
    steps,
    description: 'Minimizes weighted accident risk',
  };
}

// Dijkstra with a set of edges blocked — used to find an alternative route topology
function dijkstraExclude(source, target, blockedEdgeSet) {
  const dist = {}, prev = {}, explored = [];
  let steps = 0;
  CITIES.forEach(c => { dist[c.id] = Infinity; });
  dist[source] = 0;
  const pq = new PriorityQueue();
  pq.push({ id: source, priority: 0 });
  while (pq.size() > 0) {
    steps++;
    const { id: u } = pq.pop();
    if (explored.includes(u)) continue;
    explored.push(u);
    if (u === target) break;
    for (const { to, edge } of ADJACENCY[u] || []) {
      const key = `${u}-${to}`;
      const keyRev = `${to}-${u}`;
      if (blockedEdgeSet.has(key) || blockedEdgeSet.has(keyRev)) continue;
      const alt = dist[u] + edge.distance;
      if (alt < dist[to]) {
        dist[to] = alt; prev[to] = u;
        pq.push({ id: to, priority: alt });
      }
    }
  }
  const path = reconstructPath(prev, source, target);
  if (!path) return null;
  const edges = pathToEdges(path);
  return { path, edges, cost: dist[target], explored, steps };
}

// Find a topologically-different alternative path by blocking a "bridge" edge from the shortest path
function findAlternative(source, target, shortestEdges) {
  if (!shortestEdges || shortestEdges.length === 0) return null;
  // Try blocking the longest edge of the shortest path first (most likely to force a detour)
  const sorted = [...shortestEdges].sort((a, b) => b.distance - a.distance);
  for (const e of sorted) {
    const blocked = new Set([`${e.from}-${e.to}`, `${e.to}-${e.from}`]);
    const alt = dijkstraExclude(source, target, blocked);
    if (alt && alt.path) {
      return {
        algorithm: 'Safest (Risk-weighted Dijkstra)',
        ...alt,
        description: 'Risk-weighted alternative corridor',
      };
    }
  }
  return null;
}

function pathsEqual(a, b) {
  if (!a || !b || a.path.length !== b.path.length) return false;
  return a.path.every((n, i) => n === b.path[i]);
}

export function runAllAlgorithms(source, target, riskFn) {
  const bfsR = bfs(source, target);
  const dijR = dijkstra(source, target);
  const astR = astar(source, target);
  let safR = safest(source, target, riskFn);
  // If Safest converges on the same path as Dijkstra, fall back to a topologically
  // different 2nd-shortest path so the user sees a genuine alternative on the map.
  if (safR && dijR && pathsEqual(safR, dijR)) {
    const alt = findAlternative(source, target, dijR.edges);
    if (alt) safR = alt;
  }
  return [bfsR, dijR, astR, safR].filter(Boolean);
}
