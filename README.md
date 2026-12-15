# rolloutwitness

An early rollout rule can silently take every customer intended for a later rule. Quantify the overlap and get a concrete example of a user who still reaches each rule.

## Try the example

Use Node.js 24.12 or newer. There are no runtime dependencies. Run these commands from this directory.

```sh
node src/cli.mjs example.json
node --test
node bench.mjs
```

The command also accepts JSON on stdin using `node src/cli.mjs -`. Invalid input produces a diagnostic on stderr and exit code 1.

## Development checks

Run `npm ci --ignore-scripts` and then `npm run check` to verify source formatting, strict TypeScript and all tests. Development tool versions are locked in package-lock.json.

## Input

The domains object lists possible string values per dimension. Rules use unique ids and an object named when. Values within a dimension are alternatives. Different dimensions must all match. Omit a dimension for a wildcard. The first matching rule wins.

[Sample input](example.json) · [Typed API](src/index.ts)

```ts
import { solve } from "./src/index.ts"
import sample from "./example.json" with { type: "json" }
console.log(solve(sample))
```

## Reading the result

The sample covers six possible profiles. The pilot rule takes four, the pro rule takes one, the blocked rule takes none and one is unmatched. Counts are decimal strings so they stay exact beyond the safe integer range. A null witness marks an unreachable rule.

```json
{
  "total": "6",
  "rules": [
    {
      "id": "pilot",
      "matches": "4",
      "shadowed": "0",
      "witness": {
        "plan": "free",
        "region": "in"
      }
    },
    {
      "id": "pro",
      "matches": "1",
      "shadowed": "2",
      "witness": {
        "plan": "pro",
        "region": "us"
      }
    },
    {
      "id": "blocked",
      "matches": "0",
      "shadowed": "1",
      "witness": null
    }
  ],
  "unmatched": "1"
}
```

## Design

Begin with a Cartesian product of all values. For each rule intersect it with every surviving region. Subtract the intersection as disjoint pieces by choosing the first dimension outside the rule. Count matching profiles by multiplying axis cardinalities with BigInt. Keep one member of the first matching region as evidence.

[Architecture](docs/architecture.md) · [Decision record](docs/adr/001-engine.md)

## Test and benchmark

150 generated policies compare coverage, shadowing, unmatched counts and witnesses to explicit truth tables. See [tests](test/core.test.mjs). The benchmark times 75 ordered rules over 400 profiles after eight warm-up calls. The [local run](validation.json) records the machine, runtime, iteration count, median and p95. Parsing and file I/O are excluded. This is one local measurement.

## Limits and next step

Worst-case fragmentation is exponential. The engine stops after 250,000 comparisons, 20,000 live fragments, 32 dimensions or 500 rules. Profile counts assume a finite unweighted domain. They do not measure real traffic.

Next step — Support numeric intervals.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Apache 2.0](LICENSE)
