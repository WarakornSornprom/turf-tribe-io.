import { useMemo } from "react";

// Lightweight decorative QR-style renderer for the demo (not a real encoder).
// Produces a deterministic module grid from the input string.
export function QrCode({ value, size = 200 }: { value: string; size?: number }) {
  const modules = 25;
  const cells = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < value.length; i++) seed = (seed * 131 + value.charCodeAt(i)) >>> 0;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const grid: boolean[][] = [];
    for (let r = 0; r < modules; r++) {
      grid[r] = [];
      for (let c = 0; c < modules; c++) grid[r][c] = rand() > 0.5;
    }
    // finder patterns (corners)
    const drawFinder = (or: number, oc: number) => {
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < 7; c++) {
          const edge = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[or + r][oc + c] = edge || center;
        }
    };
    drawFinder(0, 0);
    drawFinder(0, modules - 7);
    drawFinder(modules - 7, 0);
    return grid;
  }, [value]);

  const cell = size / modules;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="rounded-lg bg-white p-2"
      role="img"
      aria-label="QR code"
    >
      <rect width={size} height={size} fill="white" />
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell}
              height={cell}
              fill="#0a0a0a"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
