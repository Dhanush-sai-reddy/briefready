import type { Evidence } from "./types";

export interface Normalized {
  text: string;
  /** Map a [start, end) range in normalized text back to the original request. */
  toOriginal: (start: number, end: number) => Evidence;
}

/**
 * Collapse whitespace runs to a single space so offsets are predictable,
 * while keeping a map back to the untouched original string.
 */
export function normalize(request: string): Normalized {
  const out: string[] = [];
  const map: number[] = [];
  let prevSpace = false;
  for (let i = 0; i < request.length; i++) {
    const c = request[i];
    if (/\s/.test(c)) {
      if (out.length > 0 && !prevSpace) {
        out.push(" ");
        map.push(i);
        prevSpace = true;
      }
    } else {
      out.push(c);
      map.push(i);
      prevSpace = false;
    }
  }
  while (out.length > 0 && out[out.length - 1] === " ") {
    out.pop();
    map.pop();
  }
  const text = out.join("");
  return {
    text,
    toOriginal(start: number, end: number): Evidence {
      const s = map[start];
      const e = map[end - 1] + 1;
      return { text: request.slice(s, e), start: s, end: e };
    },
  };
}
