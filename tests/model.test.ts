import { test } from "node:test";
import assert from "node:assert/strict";
import { plus, stats, seed, move } from "../src/model";
const sprint = () => seed().tasks.filter((t) => t.sprint === 1);

test("a drop updates delivery by effort, preserving the undo snapshot", () => {
  const original = sprint();
  const next = move(original, 142, 3, 151);
  assert.deepEqual(stats(original), {
    points: 57,
    earned: 15,
    done: 4,
    percent: 26,
  });
  assert.deepEqual(stats(next), {
    points: 57,
    earned: 23,
    done: 5,
    percent: 40,
  });
  assert.deepEqual(
    next.filter((t) => t.status === 3).map((t) => t.id),
    [142, 151, 152, 153, 154],
  );
  assert.equal(original[0].log.length, 0);
  assert.equal(next.find((t) => t.id === 142)?.log.at(-1), "Moved to Done");
});
test("same-column reorder does not record a status change", () => {
  const tasks = move(sprint(), 142, 0, 143, true);
  assert.deepEqual(
    tasks.filter((t) => !t.status).map((t) => t.id),
    [143, 142, 144],
  );
  assert.deepEqual(tasks.find((t) => t.id === 142)?.log, []);
});
test("invalid and self drops are no-ops", () => {
  const list = sprint();
  assert.equal(move(list, 142, 0, 142), list);
  assert.equal(move(list, 999, 1), list);
  assert.equal(move(list, 142, -1), list);
});
test("a drop into an empty lane preserves every other sprint", () => {
  const all = seed().tasks;
  const moved = move(all, 159, 3);
  assert.deepEqual(
    moved.filter((t) => t.sprint !== 2),
    all.filter((t) => t.sprint !== 2),
  );
  assert.equal(moved.at(-1)?.sprint, 2);
  assert.equal(moved.at(-1)?.status, 3);
});
test("zero effort and empty results stay finite", () => {
  assert.equal(stats([]).percent, 0);
  assert.equal(stats([{ ...sprint()[0], points: 0, status: 3 }]).percent, 0);
});
test("date arithmetic crosses year, leap-day and daylight-saving boundaries", () => {
  assert.equal(plus("2026-12-31", 1), "2027-01-01");
  assert.equal(plus("2024-03-01", -1), "2024-02-29");
  assert.equal(plus("2026-03-07", 2), "2026-03-09");
});
