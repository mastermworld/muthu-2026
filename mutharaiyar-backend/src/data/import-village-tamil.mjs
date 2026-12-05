/**
 * Builds i18n/villages.ta.json — Tamil display names for Tamil Nadu villages.
 *
 * Sources, highest priority first:
 *   1. LGD official local-language names (via Esri India Living Atlas; ~600 villages)
 *   2. india-village-finder "authoritative" names (LGD in-script spellings)
 *   3. india-village-finder "transliterated" names (machine transliteration — approximate)
 *
 * Hand corrections belong in i18n/locations.ta.json under "villages"; they
 * override this file and survive re-running the import.
 *
 * Run from backend:  node src/data/import-village-tamil.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const locationPath = path.join(__dirname, 'Location_T.csv');
const outPath = path.join(__dirname, 'i18n', 'villages.ta.json');

const FINDER_CSV =
  'https://github.com/mchittineni/india-village-finder/releases/download/v1.3.0/tamil_nadu_villages.csv';
const LGD_QUERY =
  'https://livingatlas.esri.in/server/rest/services/IAB2024/Village_Demographics_2024/MapServer/0/query';

// Sources spell the same place differently ("Tittakudi"/"Titagudi", "Ariyalur (N)"/"Ariyalur (North)"),
// so names are compared on a loose phonetic key and, failing that, by edit distance.
const phonCache = new Map();
const phon = (s) => {
  if (!phonCache.has(s)) phonCache.set(s, phonKey(s));
  return phonCache.get(s);
};
const phonKey = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/\((n|s|e|w)\)/g, (_, d) => ({ n: 'north', s: 'south', e: 'east', w: 'west' })[d])
    .replace(/[^a-z0-9]/g, '')
    .replace(/zh/g, 'l')
    .replace(/([tdpbskcg])h/g, '$1')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/w/g, 'v')
    .replace(/y/g, 'i')
    .replace(/g/g, 'k')
    .replace(/d/g, 't')
    .replace(/(.)\1+/g, '$1');

function similarity(a, b) {
  if (a === b) return 1;
  const m = a.length, n = b.length;
  if (!m || !n) return 0;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

const digits = (s) => (String(s).match(/\d+/g) || []).join(',');

/** Best match for `name` among `candidates` (strings), or null if not close/unambiguous enough. */
function bestMatch(name, candidates, min) {
  const key = phon(name);
  const nums = digits(name);
  let best = null, bestScore = 0, second = 0;
  for (const c of candidates) {
    // "Adayar (Part 1)" must never match "Adayar (Part 2)".
    if (digits(c) !== nums) continue;
    const s = similarity(key, phon(c));
    if (s > bestScore) [second, bestScore, best] = [bestScore, s, c];
    else if (s > second) second = s;
  }
  return bestScore >= min && bestScore - second >= 0.05 ? best : null;
}

// Machine transliteration spells English words phonetically ("பார்ட்" for Part,
// "நோர்த்" for North); swap in the Tamil words.
const WORDS = [
  [/\(?\s*பார்ட்\s*-?\s*(\d+)\s*\)?/g, '(பகுதி $1)'],
  [/நோர்த்|நார்த்/g, 'வடக்கு'],
  [/சவுத்|சௌத்/g, 'தெற்கு'],
  [/ஈஸ்ட்/g, 'கிழக்கு'],
  [/வெஸ்ட்/g, 'மேற்கு'],
];

/** Clean a Tamil name; `en` is our English spelling, used to keep "(A)"/"(B)" suffixes intact. */
const tidy = (ta, en) => {
  let out = WORDS.reduce((s, [re, rep]) => s.replace(re, rep), ta);
  const letter = en.match(/\(([A-Za-z])\)\s*$/);
  if (letter && !/^[NSEW]$/i.test(letter[1])) {
    out = out.replace(/(\s+\(?|\s*\()[\u0B80-\u0BFF]{1,3}\)?\s*$/, '') + ` (${letter[1].toUpperCase()})`;
  }
  return out.replace(/\s{2,}/g, ' ').trim();
};

async function fetchFinder() {
  const res = await fetch(FINDER_CSV);
  if (!res.ok) throw new Error(`india-village-finder download failed: HTTP ${res.status}`);
  const rows = parse(await res.text(), { columns: true, skip_empty_lines: true, bom: true });
  return rows
    .filter((r) => r['Village (Native)'])
    .map((r) => ({
      district: r.District,
      taluk: r.Mandal,
      village: r.Village,
      ta: r['Village (Native)'],
      source: r['Native Source'] === 'authoritative' ? 'finder-authoritative' : 'finder-transliterated',
    }));
}

async function fetchLgdOfficial() {
  const params = new URLSearchParams({
    where: "state='Tamil Nadu' AND villagename_locallang IS NOT NULL AND villagename_locallang <> ''",
    outFields: 'name,subdistrict,district,villagename_locallang',
    returnGeometry: 'false',
    resultRecordCount: '2000',
    f: 'json',
  });
  const res = await fetch(`${LGD_QUERY}?${params}`);
  if (!res.ok) throw new Error(`LGD (Esri) query failed: HTTP ${res.status}`);
  const body = await res.json();
  return (body.features || []).map(({ attributes: a }) => ({
    district: a.district,
    taluk: a.subdistrict,
    village: a.name,
    ta: a.villagename_locallang,
    source: 'lgd-official',
  }));
}

const PRIORITY = ['lgd-official', 'finder-authoritative', 'finder-transliterated'];

async function main() {
  // Location_T.csv's own spelling, which is what the dropdowns and stored slugs use.
  const ours = [];
  for (const line of fs.readFileSync(locationPath, 'utf-8').split(/\r?\n/).slice(1)) {
    const [, state, district, taluk, village] = line.split(',');
    if (state === 'Tamilnadu' && district && taluk && village) ours.push({ district, taluk, village });
  }

  const [lgd, finder] = await Promise.all([
    fetchLgdOfficial().catch((e) => (console.warn(`! ${e.message} — skipping LGD official names`), [])),
    fetchFinder(),
  ]);
  const sourceRows = [...lgd, ...finder].sort(
    (a, b) => PRIORITY.indexOf(a.source) - PRIORITY.indexOf(b.source)
  );

  // Group source rows: district → taluk → village → best-priority row.
  const src = new Map();
  for (const r of sourceRows) {
    if (!src.has(r.district)) src.set(r.district, new Map());
    const taluks = src.get(r.district);
    if (!taluks.has(r.taluk)) taluks.set(r.taluk, new Map());
    const villages = taluks.get(r.taluk);
    if (!villages.has(r.village)) villages.set(r.village, r);
  }

  // Map our district/taluk spellings onto the source's.
  const districtMap = new Map();
  for (const d of new Set(ours.map((o) => o.district))) districtMap.set(d, bestMatch(d, src.keys(), 0.6));
  const talukMap = new Map();
  for (const o of ours) {
    const key = `${o.district}|${o.taluk}`;
    if (talukMap.has(key)) continue;
    const taluks = src.get(districtMap.get(o.district));
    talukMap.set(key, taluks ? bestMatch(o.taluk, taluks.keys(), 0.6) : null);
  }

  // district → (village name → row, or null if the name is ambiguous across taluks)
  const districtCache = new Map();
  const districtVillages = (district, taluks) => {
    if (!districtCache.has(district)) {
      const all = new Map();
      for (const villages of taluks.values()) {
        for (const [name, row] of villages) all.set(name, all.has(name) ? null : row);
      }
      districtCache.set(district, all);
    }
    return districtCache.get(district);
  };

  const out = {};
  const stats = Object.fromEntries(PRIORITY.map((p) => [p, 0]));
  let unmatched = 0;
  for (const o of ours) {
    const taluks = src.get(districtMap.get(o.district));
    const sameTaluk = taluks?.get(talukMap.get(`${o.district}|${o.taluk}`));
    let hit = null;
    // Same taluk: allow looser spelling. Elsewhere in the district: require a close match.
    if (sameTaluk) {
      const v = bestMatch(o.village, sameTaluk.keys(), 0.8);
      if (v) hit = sameTaluk.get(v);
    }
    if (!hit && taluks) {
      const all = districtVillages(districtMap.get(o.district), taluks);
      const v = bestMatch(o.village, all.keys(), 0.9);
      if (v) hit = all.get(v); // null when that name occurs in several taluks
    }
    if (!hit) {
      unmatched++;
      continue;
    }
    (out[o.taluk] ||= {})[o.village] = tidy(hit.ta, o.village);
    stats[hit.source]++;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n', 'utf-8');

  const matched = ours.length - unmatched;
  console.log(`Tamil Nadu villages: ${ours.length}`);
  console.log(`  LGD official:            ${stats['lgd-official']}`);
  console.log(`  Authoritative spelling:  ${stats['finder-authoritative']}`);
  console.log(`  Machine-transliterated:  ${stats['finder-transliterated']}`);
  console.log(`  No match (stay English): ${unmatched}`);
  console.log(`Wrote ${matched} names → ${outPath}`);
  console.log('Restart the backend to load them.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
