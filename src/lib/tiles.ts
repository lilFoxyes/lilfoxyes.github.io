import { seeded, shuffled } from "./random";

export const COLS = 12;
export const GOOD_ROWS = 8;
export const REJECTED = 12;
export const ROWS = GOOD_ROWS + REJECTED / COLS;

export type Stage = "raw" | "checked" | "modelled";
export type Kind = "light" | "dark";
export interface Spot {
  col: number;
  row: number;
  turn: number;
}
export interface Tile {
  id: number;
  kind: Kind;
  bad: boolean;
  raw: Spot;
  modelled: Spot;
}

/**
 * Where a valid tile ends up. Every 2x2 block closes a disc or opens into a star, and the blocks alternate
 * between light and dark, which is what turns loose tiles into a pattern.
 */
function finalSpot(index: number): { spot: Spot; kind: Kind } {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const block = Math.floor(col / 2) + Math.floor(row / 2);
  // Turn 0 draws the quarter disc in the top-left corner; these turns move it to the centre of the block.
  const inward = [[2, 3], [1, 0]][row % 2][col % 2];
  const star = Math.floor(row / 2) % 2 === 1 && block % 2 === 0;
  return { spot: { col, row, turn: star ? inward + 2 : inward }, kind: block % 2 === 0 ? "dark" : "light" };
}

/** 108 tiles: 96 that find their place and 12 that fail the checks. */
export function buildTiles(seed = 7): Tile[] {
  const random = seeded(seed);
  const total = COLS * ROWS;
  const start = shuffled(Array.from({ length: total }, (_, i) => i), random);
  return start.map((place, id) => {
    const bad = id >= total - REJECTED;
    const raw = { col: place % COLS, row: Math.floor(place / COLS), turn: Math.floor(random() * 4) };
    if (bad) {
      const modelled = { col: id - (total - REJECTED), row: GOOD_ROWS, turn: 0 };
      return { id, bad, raw, modelled, kind: random() < 0.5 ? "dark" : "light" };
    }
    const { spot, kind } = finalSpot(id);
    return { id, bad, raw, modelled: spot, kind };
  });
}
