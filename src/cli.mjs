import { readFileSync } from "node:fs";
import { solve } from "./index.ts";

try {
  if (process.argv.length > 3) throw Error("Expected one JSON file or stdin");
  const source =
    !process.argv[2] || process.argv[2] === "-" ? 0 : process.argv[2];
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const payload = decoder.decode(readFileSync(source));
  const result = solve(JSON.parse(payload));
  console.log(JSON.stringify(result, null, 2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
