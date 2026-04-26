// Mistral AI service — generates friendly, reassuring safety briefs
// We deliberately frame data in a calming, actionable way (not alarming)
const MISTRAL_KEY = import.meta.env.VITE_MISTRAL_KEY;
const MISTRAL_URL = 'https://api.mistral.ai/v1/chat/completions';
const MODEL = 'mistral-small-latest';

const cache = new Map();
function cacheKey(obj) { return JSON.stringify(obj); }

const SYSTEM_PROMPT = `You are a friendly Indian road-safety co-pilot inside a route planner app.
Your job: turn raw safety statistics into reassuring, practical advice for the driver.
Style:
- Warm, concise, max 4 sentences total.
- Lead with reassurance, not alarm. Numbers like "252 accidents/year" sound scary in isolation — contextualize ("across thousands of vehicles, your individual risk is very small with safe driving").
- End with 1-2 specific, actionable safety tips relevant to the conditions.
- Never use words: "danger", "death", "fatal" (use "incidents", "stay alert", "serious").
- Use plain English, no jargon, no markdown headings, no bullet points (just sentences).
- Speak in second person ("you").`;

export async function generateSafetyBrief({ source, target, stats, conditions, classification }) {
  if (!MISTRAL_KEY) return null;

  const key = cacheKey({ src: source, tgt: target, lvl: classification?.level, w: conditions.weather, t: conditions.time, v: conditions.vehicle });
  if (cache.has(key)) return cache.get(key);

  const userMessage = `Route: ${source} → ${target}
Distance: ${stats.totalDistance} km
Annual accidents on route: ${stats.totalAccidents}
Reported incidents per year: ${stats.totalFatalities}
Hotspot zones: ${stats.blackspots}
Hospitals nearby: ${stats.hospitalsNearby}
Conditions: weather=${conditions.weather}, time=${conditions.time}, vehicle=${conditions.vehicle}
Risk level: ${classification.level}

Write a 3-4 sentence reassuring safety brief.`;

  try {
    const res = await fetch(MISTRAL_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MISTRAL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage },
        ],
        max_tokens: 220,
        temperature: 0.4,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.warn('[Mistral] error', res.status, text);
      return null;
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (content) cache.set(key, content);
    return content;
  } catch (err) {
    console.warn('[Mistral] fetch failed', err);
    return null;
  }
}

export async function generateSafetyTips({ stats, conditions, classification }) {
  if (!MISTRAL_KEY) return null;
  const key = cacheKey({ tips: true, lvl: classification?.level, w: conditions.weather, t: conditions.time, v: conditions.vehicle });
  if (cache.has(key)) return cache.get(key);

  const userMessage = `Generate exactly 4 short, actionable safety tips for this trip.
Conditions: weather=${conditions.weather}, time=${conditions.time}, vehicle=${conditions.vehicle}
Top hotspot causes: ${stats.topCauses?.slice(0,3).map(c => c.cause).join(', ')}
Format: return ONLY a JSON array of 4 strings, no markdown, no explanation.
Example: ["Tip one here", "Tip two here", "Tip three here", "Tip four here"]
Keep each tip under 15 words. Be specific to the conditions, not generic.`;

  try {
    const res = await fetch(MISTRAL_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MISTRAL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You output ONLY a JSON array of strings. No markdown, no prose.' },
          { role: 'user', content: userMessage },
        ],
        max_tokens: 200,
        temperature: 0.5,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    // Extract JSON array
    const match = content?.match(/\[[\s\S]*\]/);
    if (!match) return null;
    try {
      const tips = JSON.parse(match[0]);
      if (Array.isArray(tips)) {
        cache.set(key, tips);
        return tips;
      }
    } catch { /* fallthrough */ }
    return null;
  } catch (err) {
    console.warn('[Mistral tips] fetch failed', err);
    return null;
  }
}
