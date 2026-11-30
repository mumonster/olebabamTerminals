export type NewsCategory = "Ekonomi" | "Politik" | "Global" | "Komoditas" | "Kripto" | "Perusahaan" | "Umum";

const IMPACT =
  /\b(fed|fomc|powell|federal reserve|suku bunga|rate hike|rate cut|inflasi|inflation|cpi|pdb|gdp|resesi|recession|default|perang|war|sanksi|krisis|crash|anjlok|jeblok|bailout|bank sentral|ecb|boj|nonfarm|nfp)\b/i;

const RULES: { category: NewsCategory; pattern: RegExp }[] = [
  { category: "Kripto", pattern: /bitcoin|ethereum|kripto|crypto|solana|altcoin/i },
  { category: "Komoditas", pattern: /emas|minyak|gold|oil|nikel|batu bara|komoditas|tembaga|perak/i },
  { category: "Politik", pattern: /politik|pemilu|presiden|dpr|kebijakan|perang|war|geopolitik|sanksi/i },
  { category: "Global", pattern: /fed|fomc|ecb|boj|powell|global|dunia|china|eropa|amerika|the fed/i },
  { category: "Ekonomi", pattern: /ekonomi|inflasi|saham|ihsg|pasar|suku bunga|pdb|gdp|rupiah|dolar/i },
  { category: "Perusahaan", pattern: /laba|dividen|emiten|earnings|akuisisi|merger|rights issue/i },
];

export function classifyNews(title: string) {
  const category = RULES.find((rule) => rule.pattern.test(title))?.category ?? "Umum";
  return { category, impact: IMPACT.test(title) };
}
