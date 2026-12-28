export const SKILLS = ["finishing", "creation", "buildUp", "carrying", "highPress", "marking"] as const;
export type Skill = (typeof SKILLS)[number];
export type Profile = Record<Skill, number>;

export interface Player {
  name: string;
  profile: Profile;
}

const profile = (...v: [number, number, number, number, number, number]): Profile =>
  Object.fromEntries(SKILLS.map((skill, i) => [skill, v[i]])) as Profile;

/** Invented players: percentiles from 0 to 100 against an equally invented reference group. */
export const PLAYERS: Player[] = [
  { name: "A", profile: profile(91, 48, 35, 52, 40, 22) },
  { name: "B", profile: profile(55, 88, 84, 61, 38, 41) },
  { name: "C", profile: profile(62, 66, 44, 90, 71, 37) },
  { name: "D", profile: profile(46, 52, 63, 49, 93, 82) },
  { name: "E", profile: profile(70, 71, 68, 66, 69, 58) },
  { name: "F", profile: profile(28, 45, 90, 34, 57, 88) },
];

export const STYLES: Record<"possession" | "press" | "counter", Profile> = {
  possession: profile(2, 4, 5, 2, 1, 1),
  press: profile(2, 1, 1, 1, 5, 4),
  counter: profile(4, 2, 0, 5, 2, 1),
};

/** Weighted mean of the percentiles. With every weight at zero there is no question being asked, so no score. */
export function fit(player: Profile, weights: Profile): number | null {
  const sum = SKILLS.reduce((acc, skill) => acc + weights[skill], 0);
  if (sum === 0) return null;
  return SKILLS.reduce((acc, skill) => acc + player[skill] * weights[skill], 0) / sum;
}

/** Players ordered by how well they fit the style. */
export function rank(weights: Profile): { name: string; score: number }[] {
  return PLAYERS.map((p) => ({ name: p.name, score: fit(p.profile, weights) ?? 0 })).sort((a, b) => b.score - a.score);
}
