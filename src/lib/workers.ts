import { seeded } from "./random";

export interface Job {
  id: number;
  lane: number;
  start: number;
  end: number;
}

/** Waiting time of each simulated request, in seconds. Most answer fast, a few are slow, as in a real portal. */
export function waits(count: number, seed = 11): number[] {
  const random = seeded(seed);
  return Array.from({ length: count }, () => (random() < 0.12 ? 3 + random() * 3 : 0.6 + random() * 1.2));
}

/** Each request goes to the first worker that becomes free. */
export function schedule(durations: readonly number[], workers: number): { jobs: Job[]; total: number } {
  const free = Array.from({ length: workers }, () => 0);
  const jobs = durations.map((wait, id) => {
    const lane = free.indexOf(Math.min(...free));
    const start = free[lane];
    free[lane] = start + wait;
    return { id, lane, start, end: free[lane] };
  });
  return { jobs, total: Math.max(...free) };
}
