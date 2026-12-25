export function editDistance(left: string, right: string, transpositions = false): number {
  if (left === right) return 0;

  let a = Array.from(left);
  let b = Array.from(right);

  if (a.length < b.length) {
    [a, b] = [b, a];
  }

  if (!b.length) return a.length;

  const width = b.length + 1;

  let older = new Uint32Array(width);
  let previous = new Uint32Array(width);
  let current = new Uint32Array(width);

  for (let j = 0; j < width; j++) {
    previous[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    current[0] = i;

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      let distance = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost);

      if (transpositions && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        distance = Math.min(distance, older[j - 2]! + 1);
      }

      current[j] = distance;
    }

    const reusable = older;

    older = previous;
    previous = current;
    current = reusable;
  }

  return previous[b.length]!;
}
