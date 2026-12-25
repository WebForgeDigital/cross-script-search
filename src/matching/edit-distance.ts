export function editDistance(left: string, right: string, transpositions = false): number {
  const a = Array.from(left);
  const b = Array.from(right);

  const matrix = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );

  for (let i = 0; i <= a.length; i++) {
    matrix[i]![0] = i;
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      let distance = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost,
      );

      if (transpositions && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        distance = Math.min(distance, matrix[i - 2]![j - 2]! + 1);
      }

      matrix[i]![j] = distance;
    }
  }

  return matrix[a.length]![b.length]!;
}
