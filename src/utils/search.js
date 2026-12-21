/**
 * Fast fuzzy search over IPL players without exposing teams, country, or stats.
 */
export function searchPlayers(query, players, limit = 12) {
  const q = (query || '').trim().toLowerCase();
  if (!q) {
    return players.slice(0, limit).map((p) => ({ id: p.id, name: p.name }));
  }

  const scored = [];
  for (const p of players) {
    const nameLower = p.name.toLowerCase();
    let score = 0;

    if (nameLower === q) {
      score = 1000;
    } else if (nameLower.startsWith(q)) {
      score = 850;
    } else if (p.aliases?.some((a) => a === q)) {
      score = 800;
    } else if (p.aliases?.some((a) => a.startsWith(q))) {
      score = 700;
    } else {
      const words = nameLower.split(/\s+/);
      if (words.some((w) => w.startsWith(q))) {
        score = 620;
      } else if (nameLower.includes(q)) {
        score = 500;
      } else if (p.aliases?.some((a) => a.includes(q))) {
        score = 450;
      } else if (isSubsequence(q, nameLower)) {
        score = 200;
      }
    }

    if (score > 0) {
      // Slight tie-breaker by match count so well-known players surface first
      scored.push({
        id: p.id,
        name: p.name,
        score: score + Math.min(p.matches || 0, 250) * 0.1,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scored.slice(0, limit).map(({ id, name }) => ({ id, name }));
}

function isSubsequence(needle, haystack) {
  if (needle.length > haystack.length) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (needle[i] === haystack[j]) i++;
  }
  return i === needle.length;
}
