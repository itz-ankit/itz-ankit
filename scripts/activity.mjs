/**
 * The activity wall: one column per week, one block per level of activity.
 * Run daily by .github/workflows/activity.yml.
 *   GITHUB_TOKEN=... node scripts/activity.mjs [user]
 */
import { BLOCK, CELL, RX, THEMES, rect, save, svg } from './lib.mjs';

const user = process.argv[2] ?? 'itz-ankit';
const query = 'query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}';
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'profile-activity' },
  body: JSON.stringify({ query, variables: { u: user } }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
if (!res.ok || !cal) throw new Error(`GitHub answered ${res.status}: ${JSON.stringify(json.errors ?? json.message)}`);

const weeks = cal.weeks.map((w) => ({
  start: w.contributionDays[0].date,
  total: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
}));
const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' });
const HEIGHT = 9;

function wall(t, { w, h, last, step, base, x0, big, small, note }) {
  const list = weeks.slice(-last);
  const best = Math.max(...list.map((k) => k.total), 1);
  const bestAt = list.findIndex((k) => k.total === best);
  let labels = '', prev = '', lastX = -99;
  const cols = list.map(({ start, total }, i) => {
    const x = x0 + i * step;
    // Square root, so one busy week doesn't flatten the rest.
    const n = total ? Math.max(1, Math.round(Math.sqrt(total / best) * HEIGHT)) : 0;
    const m = month(start);
    if (m !== prev && x - lastX > small * 2.6 && x < w - x0 - small * 1.4) { labels += `<text x="${x}" y="${base + CELL + small + 6}" font-size="${small}" fill="${t.dim}">${m}</text>`; lastX = x; }
    prev = m;
    return `<g class="w" style="animation-delay:${(i * 0.018).toFixed(2)}s">`
      + Array.from({ length: n }, (_, k) => rect(x, base - k * CELL, i === bestAt ? t.accent : t.tones[Math.min(3, Math.floor((n - 1 - k) / 2))])).join('') + '</g>';
  }).join('');
  const css = `.w{animation:w .7s both cubic-bezier(.2,.9,.3,1)}@keyframes w{from{opacity:0;transform:translateY(-70px)}}@media (prefers-reduced-motion:reduce){.w{animation:none}}`;
  const total = cal.totalContributions.toLocaleString('en');
  const body = `
<defs><pattern id="g" x="${x0}" y="${base % CELL}" width="${step}" height="${CELL}" patternUnits="userSpaceOnUse"><rect width="${BLOCK}" height="${BLOCK}" rx="${RX}" fill="${t.slot}"/></pattern></defs>
<rect x="${x0}" y="${base - (HEIGHT - 1) * CELL}" width="${(list.length - 1) * step + BLOCK}" height="${HEIGHT * CELL}" fill="url(#g)"/>
<text class="b" x="${x0}" y="${big + 18}" font-size="${big}" fill="${t.text}">${total} contributions</text>
<text x="${w - x0}" y="${big + 16}" font-size="${small + 2}" fill="${t.dim}" text-anchor="end">${note}</text>
${cols}
${labels}`;
  return svg({ w, h, t, title: `${total} contributions in the last year, by week`, css, body });
}

for (const [name, t] of Object.entries(THEMES)) {
  save(`activity-${name}.svg`, wall(t, { w: 1280, h: 330, last: 53, step: 22, base: 262, x0: 61, big: 50, small: 18, note: 'in the last year, by week' }));
  save(`activity-${name}-phone.svg`, wall(t, { w: 640, h: 340, last: 27, step: 22, base: 266, x0: 26, big: 48, small: 20, note: 'last 6 months shown' }));
}
