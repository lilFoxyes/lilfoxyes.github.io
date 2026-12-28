import { describe, expect, it } from "vitest";
import { en } from "../src/content/en";
import { pt } from "../src/content/pt";
import { readHeader } from "../src/lib/firebird";
import { fit, PLAYERS, rank, SKILLS, STYLES, type Profile } from "../src/lib/fit";
import { buildTiles, COLS, REJECTED, ROWS } from "../src/lib/tiles";
import { schedule, waits } from "../src/lib/workers";

const places = (spots: { col: number; row: number }[]) => new Set(spots.map((s) => `${s.col},${s.row}`)).size;

describe("tiles", () => {
  const tiles = buildTiles();
  it("fills every place once, before and after", () => {
    expect(tiles).toHaveLength(COLS * ROWS);
    expect(places(tiles.map((t) => t.raw))).toBe(COLS * ROWS);
    expect(places(tiles.map((t) => t.modelled))).toBe(COLS * ROWS);
    expect(tiles.filter((t) => t.bad)).toHaveLength(REJECTED);
  });
  it("draws the same wall every time", () => expect(buildTiles()).toEqual(tiles));
});

describe("workers", () => {
  const w = waits(60);
  it("one worker takes the sum of the waits", () => {
    expect(schedule(w, 1).total).toBeCloseTo(w.reduce((a, b) => a + b));
  });
  it("never overlaps two requests in one lane and never beats the longest wait", () => {
    const { jobs, total } = schedule(w, 12);
    for (const a of jobs)
      for (const b of jobs) if (a.id < b.id && a.lane === b.lane) expect(b.start).toBeGreaterThanOrEqual(a.end);
    expect(total).toBeGreaterThanOrEqual(Math.max(...w));
  });
});

describe("firebird header", () => {
  it("reads the bytes of the recovered database", () => {
    expect(readHeader([0x00, 0x40, 0x0d, 0x80])).toEqual({
      pageSize: 16384, ods: 13, release: "4.0 / 5.0", validPage: true,
    });
  });
  it("does not guess an unknown version", () => {
    expect(readHeader([1, 0, 99, 0])).toMatchObject({ release: null, validPage: false });
  });
});

describe("fit", () => {
  const zero = Object.fromEntries(SKILLS.map((s) => [s, 0])) as Profile;
  it("has no score without weights", () => expect(fit(PLAYERS[0].profile, zero)).toBeNull());
  it("is the skill itself when only one counts", () => {
    expect(fit(PLAYERS[0].profile, { ...zero, finishing: 3 })).toBe(91);
  });
  it("a different style puts a different player on top", () => {
    expect(new Set(Object.values(STYLES).map((s) => rank(s)[0].name)).size).toBe(3);
  });
});

describe("content", () => {
  it("has the same projects and the same shape in both languages", () => {
    const shape = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(shape)
        : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
        : typeof v;
    expect(shape(pt)).toEqual(shape(en));
    expect(pt.projects.map((p) => p.slug)).toEqual(en.projects.map((p) => p.slug));
  });
});
