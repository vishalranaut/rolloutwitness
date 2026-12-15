# Decision 1 · symbolic splitting

Accepted for the local engine.

## Problem

An early rollout rule can silently take every customer intended for a later rule. Quantify the overlap and get a concrete example of a user who still reaches each rule.

## Decision

Begin with a Cartesian product of all values. For each rule intersect it with every surviving region. Subtract the intersection as disjoint pieces by choosing the first dimension outside the rule. Count matching profiles by multiplying axis cardinalities with BigInt. Keep one member of the first matching region as evidence.

## Consequences

Worst-case fragmentation is exponential. The engine stops after 250,000 comparisons, 20,000 live fragments, 32 dimensions or 500 rules. Profile counts assume a finite unweighted domain. They do not measure real traffic.

## Validation

150 generated policies compare coverage, shadowing, unmatched counts and witnesses to explicit truth tables.
