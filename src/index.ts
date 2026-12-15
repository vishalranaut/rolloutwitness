type Domains = Record<string, string[]>;
type Rule = { id: string; when: Domains };
export type Input = { domains: Domains; rules: Rule[] };
type Box = string[][];

function volume(box: Box) {
  return box.reduce((acc, axis) => acc * BigInt(axis.length), 1n);
}

/** Subtract the intersection axis by axis. Earlier axes stay inside the cut,
 *  so each point is assigned to its first differing axis exactly once. */
function split(box: Box, filter: (Set<string> | null)[]) {
  const inside = box.map((values, i) => {
    const allowed = filter[i];
    return allowed ? values.filter((v) => allowed.has(v)) : values;
  });
  if (inside.some((axis) => !axis.length))
    return { outside: [box], inside: null };
  const outside: Box[] = [];
  for (let i = 0; i < box.length; i++) {
    const allowed = filter[i];
    if (!allowed || box[i].length === inside[i].length) continue;
    const rest = box[i].filter((v) => !allowed.has(v));
    outside.push([...inside.slice(0, i), rest, ...box.slice(i + 1)]);
  }
  return { outside, inside };
}

function axis(values: string[]) {
  if (
    !Array.isArray(values) ||
    !values.length ||
    values.some((x) => typeof x !== "string") ||
    new Set(values).size !== values.length
  )
    throw Error("Expected distinct string values");
  return new Set(values);
}

export function solve({ domains, rules }: Input) {
  if (
    !domains ||
    typeof domains !== "object" ||
    Array.isArray(domains) ||
    !Array.isArray(rules) ||
    rules.length > 500
  )
    throw Error("Invalid input");
  const keys = Object.keys(domains).sort();
  if (!keys.length || keys.length > 32)
    throw Error("Expected 1 to 32 dimensions");
  const sets = keys.map((k) => axis(domains[k]));
  const initial = sets.map((s) => [...s]);
  let remaining: Box[] = [initial];
  const seen = new Set<string>();
  let work = 0;
  const reports = rules.map(({ id, when }) => {
    if (
      typeof id !== "string" ||
      !id.trim() ||
      seen.has(id) ||
      !when ||
      typeof when !== "object" ||
      Array.isArray(when)
    )
      throw Error("Invalid rule");
    seen.add(id);
    if (Object.keys(when).some((k) => !Object.hasOwn(domains, k)))
      throw Error("Unknown dimension");
    const filter = keys.map((key, i) => {
      if (!Object.hasOwn(when, key)) return null;
      const allowed = axis(when[key]);
      for (const v of allowed)
        if (!sets[i].has(v)) throw Error("Unknown value");
      return allowed;
    });
    const potential = volume(filter.map((f, i) => (f ? [...f] : initial[i])));
    const next: Box[] = [];
    let won = 0n;
    let witness: Record<string, string> | null = null;
    for (const box of remaining) {
      if (++work > 250000) throw Error("Comparison budget exceeded");
      const { inside, outside } = split(box, filter);
      next.push(...outside);
      if (next.length > 20000) throw Error("Fragmentation budget exceeded");
      if (!inside) continue;
      won += volume(inside);
      witness ??= Object.fromEntries(keys.map((key, i) => [key, inside[i][0]]));
    }
    remaining = next;
    return {
      id,
      matches: String(won),
      shadowed: String(potential - won),
      witness,
    };
  });
  return {
    total: String(volume(initial)),
    rules: reports,
    unmatched: String(remaining.reduce((sum, b) => sum + volume(b), 0n)),
  };
}
