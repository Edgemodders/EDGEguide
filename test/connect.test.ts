// The line the "Connect an Assistant (MCP)..." item copies is the one the README gives.
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { test } from "node:test";
import { ConnectCommand } from "../src/connect";

test("the copied line is the README's and the hand tests'", () => {
  for (const file of ["README.marketplace.md", "docs/testing.md"]) assert.ok(fs.readFileSync(file, "utf8").includes(ConnectCommand), file);
});
