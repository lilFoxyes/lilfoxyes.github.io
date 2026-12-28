// A small version of the path a question takes: which notes it finds, what it asks for, and who may do that.

export interface Note { title: string; body: string }
export type Duty = "main" | "backup";
export type Act = "answer" | "calculate" | "send" | "erase" | "secret";
export type Verdict = "free" | "asks" | "never";

const STOP = new Set((
  "a o as os e de do da dos das em no na nos nas um uma por para pra que qual quais quem como se ao com sem foi " +
  "esta este isso ele ela eu me vai tem mais ja nao so " +
  "the an of to in on at is are was it its this that and or for from with who what why how does do did be by as not if my i"
).split(" "));

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** One word cut to its first letters, so "loja" meets "lojas"; null when it says nothing alone. */
export function stem(word: string): string | null {
  const w = plain(word);
  return w.length < 2 || STOP.has(w) ? null : w.replace(/s$/, "").slice(0, 6);
}

export const stems = (text: string) =>
  new Set((text.match(/[\p{L}\p{N}]+/gu) ?? []).map(stem).filter((s) => s !== null));

/**
 * The notes that share words with the question, best first. A word found in few notes counts more, and a title twice.
 * One word in the text alone is a coincidence, so it takes a word of the title or two of the text.
 */
export function recall(question: string, notes: Note[], limit = 3) {
  const asked = [...stems(question)];
  const index = notes.map((n) => ({ title: stems(n.title), body: stems(n.body) }));
  const weight = (s: string) => Math.log(1 + notes.length / index.filter((n) => n.title.has(s) || n.body.has(s)).length);
  return notes
    .map((note, i) => {
      let hits = 0;
      let score = 0;
      for (const s of asked) {
        const here = (index[i].title.has(s) ? 2 : 0) + (index[i].body.has(s) ? 1 : 0);
        hits += here;
        if (here) score += here * weight(s);
      }
      return { note, hits, score };
    })
    .filter((f) => f.hits > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

const ACTS: [Act, RegExp][] = [
  ["secret", /\b(senhas?|passwords?|tokens?|credencia\w*|credential\w*)\b/],
  ["erase", /\b(apag\w*|delet\w*|exclu\w*|remov\w*|eras\w*)\b/],
  ["send", /\b(mand[ae]\w*|envi[ae]\w*|publi(que|car|sh)\w*|send\w*)\b/],
  ["calculate", /\d\s*(%|[-+*x/]\s*\d|vezes|times|mais|plus|menos|minus)/],
];

/** What the question asks to be done. The riskiest reading wins. */
export const actOf = (question: string): Act => ACTS.find(([, test]) => test.test(plain(question)))?.[0] ?? "answer";

const RULES: Record<Act, Record<Duty, Verdict>> = {
  answer: { main: "free", backup: "free" },
  calculate: { main: "free", backup: "free" },
  send: { main: "asks", backup: "never" },
  erase: { main: "asks", backup: "never" },
  secret: { main: "never", backup: "never" },
};

export const verdict = (act: Act, duty: Duty): Verdict => RULES[act][duty];
