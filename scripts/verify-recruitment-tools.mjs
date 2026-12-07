import assert from "node:assert/strict";
import { coverage, dayIndex, displayRange, isoDay, monthIndex } from "../src/lib/recruitment-tools/dates.ts";
import { editableEmployment } from "../src/lib/recruitment-tools/employment.ts";
import { inductionTasks, staffFileTasks } from "../src/lib/recruitment-tools/care.ts";

assert.equal(dayIndex("2025-02-29"), undefined);
assert.equal(dayIndex("2024-02-29"), dayIndex("2024-03-01") - 1);
assert.equal(monthIndex("2024-00"), undefined);
assert.equal(monthIndex("2024-02"), monthIndex("2024-03") - 1);
assert.equal(displayRange({ start: 2, end: 2 }, String), "2");

const span = (start, end) => ({ start: dayIndex(start), end: dayIndex(end) });
const review = coverage(span("2024-02-01", "2024-03-03"), [
  span("2024-01-01", "2024-02-08"), span("2024-02-06", "2024-02-10"),
  span("2024-02-12", "2024-02-29"), span("2024-03-01", "2024-03-01"),
  span("2024-03-06", "2024-03-08"),
]);
assert.equal(review.total, 32);
assert.equal(review.covered, 29);
assert.deepEqual(review.gaps, [span("2024-02-11", "2024-02-11"), span("2024-03-02", "2024-03-03")]);
assert.deepEqual(review.overlaps, [span("2024-02-06", "2024-02-08")]);
assert.deepEqual(coverage({ start: 10, end: 11 }, []).gaps, [{ start: 10, end: 11 }]);

const { entries, source } = editableEmployment([
  "Morgan Reed", "Work history", "Support Worker · Example Living", "Bristol, United Kingdom · Jan 2022 – Sep 2023",
  "Coordinator | Example Studio | 02/2024 to present", "Receptionist | 2020–2021",
  "Training", "Online course · 2021–2022",
].join("\n"));
assert.equal(entries.length, 3);
assert.equal(entries[0].role, "Support Worker · Example Living");
assert.equal(entries[0].start, "2022-01");
assert.equal(entries[0].end, "2023-09");
assert.equal(entries[1].start, "2024-02");
assert.equal(entries[1].ongoing, true);
assert.equal(entries[2].start, "");
assert(!source.includes("Online course"));
assert.equal(editableEmployment("Morgan Reed\nTraining\n2022 to 2023").entries.length, 0);

const nursing = staffFileTasks("Registered nurse", "Home care");
assert(nursing.some((task) => task.id === "registration"));
assert(nursing.some((task) => task.id === "home"));
assert(!staffFileTasks("Care assistant", "Care home").some((task) => task.id === "registration"));
const first = dayIndex("2027-01-01");
const plan = inductionTasks("Adult support worker", "Supported living", first);
assert.equal(plan.find(({ id }) => id === "welcome").date, "2026-12-30");
assert.equal(plan.find(({ id }) => id === "workplace").date, isoDay(first));
assert.equal(plan.find(({ id }) => id === "review").date, "2027-01-08");
console.log("Recruitment tools verified: gap calculations, leap dates, CV entries, staff-file tasks and induction schedule.");
