# Execution model

```mermaid
flowchart TD
  A["JSON file or stdin"] --> B["Parse input"]
  B --> C["Validate finite domains input"]
  C --> D["symbolic splitting"]
  D --> E["first-match analysis"]
  E --> F["witness generation"]
  C -->|invalid| G["Exit with status 1"]
  F --> H["JSON result"]
```

Begin with a Cartesian product of all values. For each rule intersect it with every surviving region. Subtract the intersection as disjoint pieces by choosing the first dimension outside the rule. Count matching profiles by multiplying axis cardinalities with BigInt. Keep one member of the first matching region as evidence.

## Operating limits

Worst-case fragmentation is exponential. The engine stops after 250,000 comparisons, 20,000 live fragments, 32 dimensions or 500 rules. Profile counts assume a finite unweighted domain. They do not measure real traffic.
