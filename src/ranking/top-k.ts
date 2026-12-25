import type { SearchDocument, SearchResult } from "../types";

export function compareResults<T extends SearchDocument>(
  a: SearchResult<T>,
  b: SearchResult<T>,
): number {
  return (
    b.score - a.score ||
    (a.document.id < b.document.id ? -1 : a.document.id > b.document.id ? 1 : 0)
  );
}

export function createTopK<T extends SearchDocument>(limit: number) {
  const heap: SearchResult<T>[] = [];

  function swap(a: number, b: number): void {
    [heap[a], heap[b]] = [heap[b]!, heap[a]!];
  }

  function siftUp(index: number): void {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);

      if (compareResults(heap[index]!, heap[parent]!) <= 0) {
        break;
      }

      swap(index, parent);
      index = parent;
    }
  }

  function siftDown(index: number): void {
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;

      let worst = index;

      if (left < heap.length && compareResults(heap[left]!, heap[worst]!) > 0) {
        worst = left;
      }

      if (right < heap.length && compareResults(heap[right]!, heap[worst]!) > 0) {
        worst = right;
      }

      if (worst === index) break;

      swap(index, worst);
      index = worst;
    }
  }

  return {
    get size() {
      return heap.length;
    },

    add(result: SearchResult<T>): void {
      if (limit === 0) return;

      if (heap.length < limit) {
        heap.push(result);
        siftUp(heap.length - 1);
        return;
      }

      if (compareResults(result, heap[0]!) < 0) {
        heap[0] = result;
        siftDown(0);
      }
    },

    results(): readonly SearchResult<T>[] {
      return [...heap].sort(compareResults);
    },
  };
}
