import { describe, expect, it } from "vitest";
import { en } from "../src/content/en";
import { pt } from "../src/content/pt";
import { readHeader } from "../src/lib/firebird";
import { fit, PLAYERS, rank, SKILLS, STYLES, type Profile } from "../src/lib/fit";
import { actOf, recall, stem, verdict } from "../src/lib/recall";
import { buildTiles, COLS, REJECTED, ROWS } from "../src/lib/tiles";
import { schedule, waits } from "../src/lib/workers";
import { langOf, mirror, pageMeta, PATHS } from "../src/site";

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

describe("recall", () => {
  const first = (q: string, notes: { title: string; body: string }[]) => notes.indexOf(recall(q, notes)[0]?.note);
  it("meets a word in the plural and without accents", () => {
    expect(stem("lojas")).toBe(stem("Loja"));
    expect(stem("relatórios")).toBe(stem("relatorio"));
    expect(stem("mensal")).not.toBe(stem("mensagem"));
    expect(stem("the")).toBeNull();
  });
  it("answers the five examples the same way in both languages", () => {
    for (const { duty } of [pt, en]) {
      expect(duty.examples.map((q) => first(q, duty.notes))).toEqual([0, 4, 3, 6, -1]);
      expect(duty.examples.map(actOf)).toEqual(["answer", "send", "erase", "secret", "calculate"]);
    }
  });
  it("says nothing when no note covers it", () => {
    expect(recall("Quem ganhou o jogo ontem?", pt.duty.notes)).toEqual([]);
    expect(recall("", pt.duty.notes)).toEqual([]);
  });
  it("takes the riskiest reading and never shows a password", () => {
    expect(actOf("Manda a senha do banco para mim")).toBe("secret");
    expect(actOf("Apaga e envia")).toBe("erase");
    expect([verdict("secret", "main"), verdict("secret", "backup")]).toEqual(["never", "never"]);
    expect([verdict("send", "main"), verdict("send", "backup")]).toEqual(["asks", "never"]);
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

describe("addresses", () => {
  it("each page has its twin in the other language, and the twin points back", () => {
    for (const path of PATHS) {
      expect(PATHS).toContain(mirror(path));
      expect(langOf(mirror(path))).not.toBe(langOf(path));
      expect(mirror(mirror(path))).toBe(path);
    }
  });
  it("within a language, no two pages share a title, a description or a preview picture", () => {
    for (const lang of ["en", "pt"]) {
      const paths = PATHS.filter((p) => langOf(p) === lang);
      for (const field of ["title", "description", "preview"] as const)
        expect(new Set(paths.map((p) => pageMeta(p)[field])).size).toBe(paths.length);
    }
  });
});
