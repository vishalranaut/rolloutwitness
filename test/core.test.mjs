import { test } from "node:test";
import assert from "node:assert/strict";
import { solve } from "../src/index.ts";
import example from "../example.json" with { type: "json" };

test("partially and fully shadowed rules", () => {
  const result = solve(example);
  assert.deepEqual(
    result.rules.map((r) => [r.matches, r.shadowed]),
    [
      ["4", "0"],
      ["1", "2"],
      ["0", "1"],
    ],
  );
  assert.equal(result.rules[2].witness, null);
  assert.equal(result.unmatched, "1");
});
test("counts are exact beyond the safe integer range", () => {
  const domains = Object.fromEntries(
    Array.from({ length: 32 }, (_, i) => ["key" + i, ["a", "b", "c", "d"]]),
  );
  assert.equal(solve({ domains, rules: [] }).unmatched, String(4n ** 32n));
});
test("duplicate rule ids and undeclared values fail even behind catch-all rules", () => {
  for (const rule of [
    { id: "x", when: {} },
    { id: "z", when: { plan: ["basic"] } },
    { id: "z", when: { bad: ["1"] } },
  ])
    assert.throws(() =>
      solve({ domains: example.domains, rules: [{ id: "x", when: {} }, rule] }),
    );
});
test("150 random policies match the full cartesian truth table", () => {
  let seed = 4583;
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const domains = { a: ["0", "1", "2"], b: ["a", "b"], c: ["p", "q", "r"] };
  const points = domains.a.flatMap((a) =>
    domains.b.flatMap((b) => domains.c.map((c) => ({ a, b, c }))),
  );
  for (let i = 0; i < 150; i++) {
    const rules = Array.from({ length: 1 + rand(8) }, (_, k) => {
      const when = {};
      for (const [key, vals] of Object.entries(domains)) {
        const choices = vals.filter(() => rand(2));
        if (choices.length) when[key] = choices;
      }
      return { id: String(k), when };
    });
    const hit = (p, r) =>
      Object.entries(r.when).every(([k, vs]) => vs.includes(p[k]));
    const winner = (p) => rules.findIndex((r) => hit(p, r));
    const result = solve({ domains, rules });
    assert.equal(+result.unmatched, points.filter((p) => winner(p) < 0).length);
    result.rules.forEach((r, k) => {
      const won = points.filter((p) => winner(p) === k).length;
      assert.equal(+r.matches, won);
      assert.equal(
        +r.shadowed,
        points.filter((p) => hit(p, rules[k])).length - won,
      );
      if (won) assert.equal(winner(r.witness), k);
      else assert.equal(r.witness, null);
    });
  }
});
