// votes: [{voter, picks:{titleIndex: kidIndex}}]
export function tally(votes, titles, kids) {
  const t = Array.from({ length: titles }, () => Array(kids).fill(0));
  for (const v of votes)
    for (const [title, kid] of Object.entries(v.picks || {}))
      if (t[title] && Number.isInteger(kid) && kid >= 0 && kid < kids && kid !== v.voter) t[title][kid]++;
  return t;
}

// Нэг сурагч = нэг цол, нийт санал хамгийн их байхаар (Hungarian algorithm).
// Санал аваагүй бол -1 буцаана (гараар сонгоно).
export function assign(t) {
  const rows = t.length, n = Math.max(rows, t[0].length);
  const cost = (i, j) => -((t[i] && t[i][j]) || 0);
  const u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const min = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = cost(i0 - 1, j - 1) - u[i0] - v[j];
        if (cur < min[j]) { min[j] = cur; way[j] = j0; }
        if (min[j] < delta) { delta = min[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else min[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const out = Array(rows).fill(-1);
  for (let j = 1; j <= n; j++) {
    const i = p[j] - 1;
    if (i < rows && t[i][j - 1] > 0) out[i] = j - 1;
  }
  return out;
}
