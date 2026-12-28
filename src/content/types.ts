import type { Skill } from "../lib/fit";
import type { Act, Duty, Note, Verdict } from "../lib/recall";

export type Lang = "en" | "pt";
export type Demo = "workers" | "firebird" | "fit" | "duty";

export interface Project {
  slug: string;
  title: string;
  summary: string;
  figure: string;
  figureLabel: string;
  mascot?: { src: string; alt: string };
  context: string;
  stack: string[];
  problem: string[];
  role: string;
  flowTitle?: string;
  flow: { title: string; note: string }[];
  can?: { title: string; items: { name: string; note: string }[] };
  hard: { title: string; body: string[] };
  demo?: Demo;
  table?: { head: string[]; rows: string[][] };
  image?: { src: string; alt: string; caption: string };
  results: string[];
  change: string;
  extra?: { title: string; body: string[] };
}

export interface Content {
  lang: Lang;
  meta: { title: string; description: string };
  nav: { work: string; career: string; contact: string; other: string; home: string; skip: string };
  hero: { name: string; role: string; pitch: string; resume: string; resumeFile: string; email: string };
  wall: {
    label: string;
    stages: { raw: string; checked: string; modelled: string };
    status: { raw: string; checked: string; modelled: string };
  };
  work: { title: string; open: string };
  project: {
    problem: string; role: string; flow: string; results: string; change: string; next: string; missing: string;
  };
  workers: { title: string; intro: string; slider: string; one: string; now: string; faster: string; axis: string; note: string };
  firebird: {
    title: string; intro: string; byte: string; presets: string; samples: { label: string; bytes: string[] }[];
    pageSize: string; ods: string; release: string; unknown: string; invalid: string; note: string;
  };
  fit: {
    title: string; intro: string; styles: { possession: string; press: string; counter: string }; skills: Record<Skill, string>;
    player: string; ranking: string; empty: string; note: string;
  };
  duty: {
    title: string; intro: string; examplesLabel: string; examples: string[]; input: string; found: string; none: string;
    whoLabel: string; who: Record<Duty, string>; wants: string; acts: Record<Act, string>; may: string;
    verdicts: Record<Verdict, string>; reasons: Record<Act, Record<Duty, string>>; learns: string; keeps: Record<Duty, string>;
    notes: Note[]; note: string;
  };
  career: { title: string; jobs: { when: string; what: string; where: string; note: string }[] };
  skills: { title: string; groups: { name: string; items: string }[] };
  contact: { title: string; body: string; built: string };
  projects: Project[];
}
