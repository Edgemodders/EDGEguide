// What ui_run says after a command, in words Claude can repeat (EDGEweb's run of 2026-12-31 asked for "it finished").
import assert from "node:assert/strict";
import { test } from "node:test";
import { ranSays, StillRunning } from "../src/tools";

test("a command that finished says so", () => {
  assert.equal(ranSays(undefined), "it finished.");
  assert.equal(ranSays({ deployed: 2 }), 'it finished and returned {"deployed":2}.');
});

test("a command still going after the wait says that, not that it finished", () => {
  const said = ranSays(`${StillRunning} after 20 s (it may be waiting for the modder)`);
  assert.equal(said, "started; still running after 20 s (it may be waiting for the modder).");
  assert.ok(!said.includes("finished"));
});
