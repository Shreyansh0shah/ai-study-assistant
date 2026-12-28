const stop = new Set("what why when who how is are the and for from can could you this that with about please explain does did was were into document pdf page".split(" "));

function counts(text) {
  const map = new Map();
  for (const word of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []) {
    if (!stop.has(word) && (word.length > 1 || /^\d$/.test(word))) {
      map.set(word, (map.get(word) || 0) + 1);
    }
  }
  return map;
}

// Keep each overlapping passage inside one PDF page for accurate references.
export function indexPages(pages) {
  const chunks = [];
  const frequencies = new Map();
  pages.forEach((raw, i) => {
    const text = raw.replace(/\s+/g, " ").trim();
    for (let start = 0; start < text.length; start += 960) {
      const passage = text.slice(start, start + 1120);
      const terms = counts(passage);
      for (const word of terms.keys()) frequencies.set(word, (frequencies.get(word) || 0) + 1);
      chunks.push({ page: i + 1, text: passage, terms });
      if (start + 1120 >= text.length) break;
    }
  });
  if (!chunks.length) throw Error("No selectable text found. Scanned PDFs need OCR first.");

  // Unit-length sparse TF-IDF vectors make the dot product cosine similarity.
  function embed(terms) {
    const v = new Map();
    let norm = 0;
    for (const [word, n] of terms) {
      if (!frequencies.has(word)) continue;
      const weight = (1 + Math.log(n)) * (1 + Math.log((1 + chunks.length) / (1 + frequencies.get(word))));
      v.set(word, weight);
      norm += weight * weight;
    }
    for (const [word, weight] of v) v.set(word, weight / Math.sqrt(norm));
    return v;
  }
  const vectors = chunks.map(c => embed(c.terms));
  return (question, previous = "") => {
    const query = embed(counts(question));
    const prior = embed(counts(previous));
    const score = (v, q) => {
      let sum = 0;
      for (const [word, weight] of q) sum += (v.get(word) || 0) * weight;
      return sum;
    };
    const requested = Number(question.match(/\bpage\s+(\d+)/i)?.[1]);
    if (requested && !chunks.some(c => c.page === requested)) throw Error("That page is missing or has no selectable text.");
    const ranked = vectors.map((v, i) => ({
      i, value: score(v, query) + 0.2 * score(v, prior) + (chunks[i].page === requested ? 2 : 0)
    })).sort((a,b) => b.value - a.value);
    const selected = ranked.filter(r => r.value > 0).slice(0, 5).map(r => r.i);
    if (!selected.length || (!requested && /summari[sz]e|summary|overview|quiz me/i.test(question))) {
      for (let k = 0; k < Math.min(5, chunks.length); k++) {
        const i = Math.round(k * (chunks.length - 1) / Math.max(1, Math.min(5, chunks.length) - 1));
        if (!selected.includes(i)) selected.push(i);
      }
    }
    return selected.slice(0, 5).map(i => ({page: chunks[i].page, text: chunks[i].text}));
  };
}
