export function normalizeMinMax(dataset, attrs) {
  const stats = {};
  attrs.forEach((a) => {
    const vals = dataset.map((d) => Number(d[a]) || 0);
    stats[a] = { min: Math.min(...vals), max: Math.max(...vals) };
  });
  return dataset.map((d) =>
    attrs.map((a) => {
      const { min, max } = stats[a];
      return max === min ? 0.5 : ((Number(d[a]) || 0) - min) / (max - min);
    })
  );
}

export function euclideanDist(p1, p2) {
  let s = 0;
  for (let i = 0; i < p1.length; i++) s += (p1[i] - p2[i]) ** 2;
  return Math.sqrt(s);
}

export function runKMeansCore(points, k, maxIter = 50) {
  const n = points.length;
  const dims = points[0].length;
  k = Math.min(k, n);

  let centroids = [points[0].slice()];
  while (centroids.length < k) {
    let bestIdx = 0;
    let maxMin = -1;
    for (let i = 0; i < n; i++) {
      const md = Math.min(...centroids.map((c) => euclideanDist(points[i], c)));
      if (md > maxMin) {
        maxMin = md;
        bestIdx = i;
      }
    }
    centroids.push(points[bestIdx].slice());
  }

  let assignments = new Array(n).fill(0);
  let distances = new Array(n).fill(0);
  let logs = [];
  let iter = 0;

  while (iter < maxIter) {
    iter++;
    let changed = 0;
    for (let i = 0; i < n; i++) {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = euclideanDist(points[i], centroids[c]);
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) changed++;
      assignments[i] = bestC;
      distances[i] = bestD;
    }

    const nextC = Array.from({ length: k }, () => new Array(dims).fill(0));
    const cnt = new Array(k).fill(0);
    for (let i = 0; i < n; i++) {
      cnt[assignments[i]]++;
      for (let d = 0; d < dims; d++) nextC[assignments[i]][d] += points[i][d];
    }
    for (let c = 0; c < k; c++) {
      if (cnt[c] > 0) {
        for (let d = 0; d < dims; d++) nextC[c][d] /= cnt[c];
      } else {
        nextC[c] = centroids[c].slice();
      }
    }
    centroids = nextC;

    let wcss = 0;
    for (let i = 0; i < n; i++) {
      wcss += euclideanDist(points[i], centroids[assignments[i]]) ** 2;
    }
    logs.push(`Iterasi #${iter}: perubahan=${changed} buku | WCSS=${wcss.toFixed(4)}`);
    if (changed === 0) break;
  }

  let finalWCSS = 0;
  for (let i = 0; i < n; i++) {
    finalWCSS += euclideanDist(points[i], centroids[assignments[i]]) ** 2;
  }

  let silSum = 0;
  for (let i = 0; i < n; i++) {
    const ci = assignments[i];
    let sD = 0;
    let sC = 0;
    const oSum = {};
    const oCnt = {};
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const d = euclideanDist(points[i], points[j]);
      if (assignments[j] === ci) {
        sD += d;
        sC++;
      } else {
        oSum[assignments[j]] = (oSum[assignments[j]] || 0) + d;
        oCnt[assignments[j]] = (oCnt[assignments[j]] || 0) + 1;
      }
    }
    const a = sC > 0 ? sD / sC : 0;
    let b = Infinity;
    Object.keys(oSum).forEach((cj) => {
      b = Math.min(b, oSum[cj] / oCnt[cj]);
    });
    silSum += !isFinite(b) || Math.max(a, b) === 0 ? 0 : (b - a) / Math.max(a, b);
  }

  return {
    assignments,
    distances,
    iterations: iter,
    wcss: finalWCSS,
    silhouette: silSum / n,
    logs,
  };
}

export function computeClustering(booksList, k, attrs, historyCount = 0) {
  const points = normalizeMinMax(booksList, attrs);
  const res = runKMeansCore(points, k);

  const evalResults = [];
  for (let tk = 2; tk <= Math.min(6, booksList.length); tk++) {
    const tr = runKMeansCore(points, tk);
    evalResults.push({ k: tk, wcss: tr.wcss, silhouette: tr.silhouette });
  }

  const cStats = Array.from({ length: k }, (_, c) => ({ c, count: 0, sum: 0 }));
  booksList.forEach((b, i) => {
    cStats[res.assignments[i]].count++;
    cStats[res.assignments[i]].sum += Number(b.frekuensi_pinjam) || 0;
  });
  cStats.forEach((s) => {
    s.avg = s.count > 0 ? s.sum / s.count : 0;
  });

  const sorted = [...cStats].sort((a, b) => b.avg - a.avg);
  const rankMap = {};
  sorted.forEach((s, r) => {
    rankMap[s.c] = r;
  });

  const zoneMap = [
    { zona: "Zona A", lantai: "Lantai 1", desc: "Prioritas / Sangat Populer", prefix: "Rak A-0" },
    { zona: "Zona B", lantai: "Lantai 2", desc: "Umum / Tinggi-Sedang", prefix: "Rak B-0" },
    { zona: "Zona C", lantai: "Lantai 2", desc: "Akademik / Sedang", prefix: "Rak C-0" },
    { zona: "Zona D", lantai: "Lantai 3", desc: "Koleksi Khusus / Rendah", prefix: "Rak D-0" },
  ];
  const labels = [
    "Sangat Populer (Tinggi)",
    "Populer (Sedang-Tinggi)",
    "Akademik (Sedang)",
    "Jarang Dipinjam (Rendah)",
    "Arsip Khusus",
    "Referensi Lama",
  ];

  const updatedBooks = booksList.map((b, i) => {
    const r = rankMap[res.assignments[i]];
    const z = zoneMap[Math.min(r, zoneMap.length - 1)];
    return {
      ...b,
      cluster: r,
      clusterName: `Cluster ${r + 1}`,
      clusterLabel: labels[Math.min(r, labels.length - 1)],
      jarak_centroid: res.distances[i].toFixed(3),
      zona: z.zona,
      zonaDesc: z.desc,
      lantai: z.lantai,
      rak: `${z.prefix}${(i % 3) + 1}`,
    };
  });

  const record = {
    id: `CL-2026-00${historyCount + 1}`,
    time: new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    count: booksList.length,
    k,
    iter: res.iterations,
    wcss: res.wcss,
    silhouette: res.silhouette,
    evalResults,
    logs: res.logs,
  };

  return { updatedBooks, record };
}
