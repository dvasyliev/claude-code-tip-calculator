# Tasks

Spec: `specs/split-by-item/spec.md` in this change. Each scenario maps to one named test. Test changes come first, code changes after. Run only the touched files with `npx vitest run <files>`.

## 1. Test changes

- [x] 1.1 In `src/utils/validation.spec.ts`, replace the test "rejects an item nobody shares" (inside `describe("itemListSchema")`) with "accepts an item nobody shares", asserting `ok([item({ sharedBy: [] })])` is `true`. This is the test for the scenario "Item with no sharers is accepted". Verify: `npx vitest run src/utils/validation.spec.ts` fails on this test only.
- [x] 1.2 In `src/utils/split-items.spec.ts`, add the test "divides an item nobody shares between all the people" inside `describe("splitItems")`: an item priced 10.00 with `sharedBy: []` and `splitItems(items, 3)` returns `[334, 333, 333]`. This is the test for the scenario "Item nobody shares". Verify: `npx vitest run src/utils/split-items.spec.ts` fails on this test only.
- [x] 1.3 Check that the existing tests for the scenarios "Item shared by three people", "Extra cent goes to the first person" and "Item for one person" ("divides 10.00 between three people as 3.34, 3.33, 3.33", "gives the extra cent to the first person", "gives an item for one person to that person") stay unchanged and keep passing. Verify: `npx vitest run src/utils/split-items.spec.ts` shows them passing.

## 2. Code changes

- [x] 2.1 In `src/utils/validation.ts`, remove `.min(1)` from `sharedBy` in `itemListSchema`, keeping the range 1 to 50 for each person. Verify: `npx vitest run src/utils/validation.spec.ts` passes, including "accepts an item nobody shares" and "rejects a sharer outside 1 to 50".
- [x] 2.2 In `src/utils/split-items.ts`, make `splitItems` use every person from 1 to `people` as the sharers of an item whose `sharedBy` is empty, with the same cent rule as any item. Verify: `npx vitest run src/utils/split-items.spec.ts` passes, including "divides an item nobody shares between all the people".
- [x] 2.3 Run the specs that use item lists, `src/app/history/use-history.spec.ts` and `src/app/history/history-list.spec.tsx`, and fix any that relied on the old rejection. Verify: `npx vitest run src/app/history` passes.

## Workflow follow-up

- Browser check, end-to-end tests and code review follow `.claude/rules/feature-workflow.md`.
- Archive the change after review.
