#!/usr/bin/env node
// apply-azure-targeting.mjs - add India location filter, Azure architect titles and
// LinkedIn/Naukri/Workday Azure queries to portals.yml. Text-level edits (comments kept),
// backup first, YAML re-validated, idempotent (safe to run twice).
// Usage (from ~/career-ops):  node ~/bin/apply-azure-targeting.mjs [portals.yml] [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const file = path.resolve(args.find(a => !a.startsWith('--')) || 'portals.yml');
const require = createRequire(path.join(path.dirname(file), 'package.json'));
const yaml = require('js-yaml');

const POS_ADD = ['Infrastructure Architect', 'Platform Architect', 'DevOps Architect',
  'Enterprise Architect + cloud', 'principal + devops', 'principal + cloud'];
const NEG_ADD = ['Fresher', 'word:Associate'];
const LOCATION = {
  always_allow: ['India', 'Hyderabad', 'Secunderabad', 'Bengaluru', 'Bangalore'],
  allow: ['Remote', 'Pune', 'Chennai', 'Gurugram', 'Noida', 'Mumbai', 'Asia Pacific', 'APAC'],
};
const QUERIES = [
  ['LinkedIn — Azure Architect India',
   `site:linkedin.com/jobs/view ("Azure Architect" OR "Azure Solutions Architect" OR "Azure Cloud Architect") (Hyderabad OR Bengaluru OR India)`],
  ['LinkedIn — Azure DevOps Lead/Architect India',
   `site:linkedin.com/jobs/view "Azure DevOps" ("Lead" OR "Architect" OR "Principal" OR "Manager") (Hyderabad OR Bengaluru OR India)`],
  ['LinkedIn — Cloud Infrastructure / Landing Zone India',
   `site:linkedin.com/jobs/view ("Landing Zone" OR "Cloud Infrastructure Architect" OR "Platform Architect") Azure India`],
  ['Naukri — Azure Architect Hyderabad',
   `site:naukri.com/job-listings ("azure-architect" OR "azure-solution-architect" OR "azure-cloud-architect" OR "azure-devops-architect") (hyderabad OR bengaluru)`],
  ['Workday — Azure / Cloud Architect India',
   `site:myworkdayjobs.com ("Azure Architect" OR "Cloud Architect" OR "DevOps Architect") (India OR Hyderabad OR Bengaluru)`],
];

const src = fs.readFileSync(file, 'utf8');
const before = yaml.load(src);
let lines = src.split('\n');
const changes = [];
const q = s => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

// index of a top-level key line ("key:" at column 0)
const topKey = key => lines.findIndex(l => new RegExp(`^${key}:\\s*(#.*)?$`).test(l));
// end (exclusive) of the block that starts at idx: next column-0 non-comment line
const blockEnd = idx => {
  for (let i = idx + 1; i < lines.length; i++) if (/^[^\s#]/.test(lines[i])) return i;
  return lines.length;
};

// insert list items at the end of a nested list "  <sub>:" inside a top-level block
function addToList(top, sub, items, existing) {
  const t = topKey(top);
  if (t < 0) throw new Error(`${top}: not found`);
  const end = blockEnd(t);
  const s = lines.slice(t + 1, end).findIndex(l => new RegExp(`^\\s+${sub}:\\s*(#.*)?$`).test(l));
  if (s < 0) throw new Error(`${top}.${sub}: not found`);
  const start = t + 1 + s;
  const subIndent = lines[start].match(/^\s*/)[0].length;
  let last = start, itemIndent = null;
  for (let i = start + 1; i < end; i++) {
    const l = lines[i];
    if (!l.trim() || l.trim().startsWith('#')) continue;
    const ind = l.match(/^\s*/)[0].length;
    if (ind <= subIndent && !l.trim().startsWith('-')) break;
    if (l.trim().startsWith('- ')) { itemIndent ??= ind; if (ind !== itemIndent) break; last = i; }
    else if (ind <= subIndent) break;
  }
  const pad = ' '.repeat(itemIndent ?? subIndent + 2);
  const have = new Set((existing || []).map(x => String(x).toLowerCase()));
  const add = items.filter(x => !have.has(x.toLowerCase()));
  if (!add.length) return;
  lines.splice(last + 1, 0, ...add.map(x => `${pad}- ${q(x)}`));
  changes.push(`${top}.${sub} += ${add.join(', ')}`);
}

addToList('title_filter', 'positive', POS_ADD, before.title_filter?.positive);
addToList('title_filter', 'negative', NEG_ADD, before.title_filter?.negative);

// location_filter: add only if not configured yet
if (!before.location_filter || !Object.keys(before.location_filter).length) {
  const existing = topKey('location_filter');
  if (existing >= 0) lines.splice(existing, blockEnd(existing) - existing);
  const block = ['', '# -- India-first location filter (added by apply-azure-targeting.mjs) --', 'location_filter:'];
  for (const [k, v] of Object.entries(LOCATION)) block.push(`  ${k}:`, ...v.map(x => `    - ${q(x)}`));
  const anchor = topKey('title_filter');
  lines.splice(anchor, 0, ...block, '');
  changes.push('location_filter added (India-first, Remote allowed, no block list)');
} else {
  changes.push('location_filter already set - left unchanged');
}

// search_queries: append new ones (by name)
{
  const t = topKey('search_queries');
  if (t < 0) throw new Error('search_queries: not found');
  const names = new Set((before.search_queries || []).map(x => x.name));
  const add = QUERIES.filter(([n]) => !names.has(n));
  if (add.length) {
    const end = blockEnd(t);
    let last = t, ind = 2;
    for (let i = t + 1; i < end; i++) {
      if (/^\s+-\s+name:/.test(lines[i])) ind = lines[i].match(/^\s*/)[0].length;
      if (lines[i].trim() && !lines[i].trim().startsWith('#')) last = i;
    }
    const p = ' '.repeat(ind);
    const block = ['', `${p}# -- Azure architect / DevOps lead, India (added by apply-azure-targeting.mjs) --`];
    for (const [n, qq] of add) block.push(`${p}- name: ${q(n)}`, `${p}  query: ${q(qq)}`, `${p}  enabled: true`, '');
    lines.splice(last + 1, 0, ...block);
    changes.push(`search_queries += ${add.length} (${add.map(a => a[0]).join('; ')})`);
  }
}

const out = lines.join('\n');
const after = yaml.load(out);                       // throws if YAML broke
const enabled = (after.search_queries || []).filter(x => x.enabled !== false).length;
if (after.title_filter.positive.length < before.title_filter.positive.length ||
    (after.tracked_companies || []).length !== (before.tracked_companies || []).length)
  throw new Error('sanity check failed - nothing written');

console.log(changes.map(c => '  ' + c).join('\n') || '  nothing to change');
console.log(`  positive: ${after.title_filter.positive.length}  negative: ${after.title_filter.negative.length}  enabled queries: ${enabled}  companies: ${(after.tracked_companies || []).length}`);
if (dry) { console.log('dry run - portals.yml not written'); process.exit(0); }
if (out !== src) {
  const bak = `${file}.bak-${new Date().toISOString().slice(0, 10)}`;
  fs.copyFileSync(file, bak);
  fs.writeFileSync(file, out);
  console.log(`written ${file}  (backup: ${bak})`);
}
