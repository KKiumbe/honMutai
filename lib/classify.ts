import { WARDS } from "./site";

// Keyword-based tagging in English, Swahili and common Kalenjin/Sheng terms.
const RULES: [string, RegExp][] = [
  ["Education", /\b(school|shule|bursar(y|ies)|fees|karo|elimu|student|wanafunzi|university|college|tvc|ecde|teacher|mwalimu|exam)/i],
  ["Youth & Jobs", /\b(job|jobs|kazi|ajira|youth|vijana|boda|unemploy|hustler|biashara|business|loan|mkopo|empower)/i],
  ["Agriculture", /\b(tea|chai|majani|ktda|factory|dairy|maziwa|milk|cow|ng'?ombe|fertili[sz]er|mbolea|farm|shamba|kilimo|maize|mahindi|avocado)/i],
  ["Health", /\b(hospital|hospitali|clinic|dispensary|afya|health|dawa|medicine|doctor|daktari|nurse|sha\b|nhif|sick|mgonjwa)/i],
  ["Roads & Infrastructure", /\b(road|barabara|bridge|daraja|murram|tarmac|electricity|stima|power|street ?light|culvert)/i],
  ["Water", /\b(water|maji|borehole|kisima|dam|pipe|tap)/i],
  ["Security", /\b(security|usalama|police|polisi|theft|wizi|thieves|wezi|chang'?aa|drugs|madawa ya kulevya|crime)/i],
  ["Sports & Talent", /\b(football|volleyball|sport|michezo|ball|mpira|tournament|talent|music|athlet|pitch|uwanja)/i],
  ["Support & Praise", /\b(support|tuko na wewe|tuko nyuma|incoming mp|mp ainamoi|we are with you|asante|thank|hongera|congrat|blessed|mungu akubariki)/i],
];

const POSITIVE = /\b(asante|thanks?|thank you|good|great|poa|safi|support|hongera|congrat|love|bless|proud|tuko na wewe|mzuri|excellent)/i;
const NEGATIVE = /\b(bad|mbaya|shida|problem|tatizo|corrupt|ufisadi|hakuna|poor|neglect|stolen|angry|hasira|disappoint|failed|imeharibika|broken|no water|hatuna)/i;

export function classify(text: string): { category: string; sentiment: string; ward: string | null } {
  const category = RULES.find(([, re]) => re.test(text))?.[0] ?? "General";
  const pos = POSITIVE.test(text);
  const neg = NEGATIVE.test(text);
  const sentiment = pos && !neg ? "positive" : neg && !pos ? "negative" : "neutral";
  return { category, sentiment, ward: detectWard(text) };
}

export function detectWard(text: string): string | null {
  const t = text.toLowerCase();
  return WARDS.find((w) => t.includes(w.toLowerCase())) ?? null;
}
