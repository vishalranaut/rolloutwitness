import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { solve } from "../src/index.ts";
import example from "../example.json" with { type: "json" };

const cli = (args, input) =>
  spawnSync(process.execPath, ["src/cli.mjs", ...args], {
    cwd: new URL("../", import.meta.url),
    encoding: "utf8",
    input,
  });
test("file and stdin produce the same JSON as the library", () => {
  for (const result of [
    cli(["example.json"]),
    cli(["-"], JSON.stringify(example)),
  ]) {
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), solve(example));
  }
});
test("malformed or invalid input produces an error without partial JSON", () => {
  for (const bad of ["{", "{}", "null"]) {
    const result = cli([], bad);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.ok(result.stderr.trim());
  }
});

test("reject invalid UTF-8 and accept a leading BOM", () => {
  const bytes = Buffer.from(JSON.stringify({ ...example, note: "sample" }));
  bytes[bytes.lastIndexOf("sample")] = 0xff;
  const bad = cli(["-"], bytes);
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, "");
  assert.ok(bad.stderr.trim());
  const bom = cli(["-"], "\uFEFF" + JSON.stringify(example));
  assert.equal(bom.status, 0, bom.stderr);
  assert.deepEqual(JSON.parse(bom.stdout), solve(example));
});
