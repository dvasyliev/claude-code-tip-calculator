# Split by Item Implementation Plan

> **For agentic workers:** Implement through `/openspec-apply-change`, test-first with `superpowers:test-driven-development`. Steps use checkbox syntax for tracking. This file is the only plan.

**Goal:** While the split section is open, the user lists the bill's items, says who shares each, and sees what every person owes.

**Architecture:** A pure function splits item prices in whole cents between the people who share them. A zod schema describes the item list, and the page keeps the list in its form with `useFieldArray`. A history entry gets an optional `items` field, so older entries stay valid.

**Tech Stack:** Next.js 16, React 19, TypeScript, react-hook-form, zod, Vitest, Testing Library.

**Spec:** `specs/split-by-item/spec.md` and `design.md` in this change.

## Global Constraints

- Empty-list message is exactly `Add an item to split the bill`.
- Per-person result label is `Person N owes`; an item's sharer checkbox label is `Person N`; row controls are labelled `Item name`, `Item price`, `Remove item`; the list button is `Add item`.
- A new item is shared by everyone; the last sharer of an item cannot be unchecked.
- The first sharer pays every extra cent. Money is computed in whole cents.
- Tip is applied once per person: `Math.round(share * (100 + tip) / 100)` in cents.
- An item price follows the bill rules: up to 2 decimals, at most 100000. An item name has at most 40 characters. A list has at most 50 items.
- Entry text is unchanged: `Bill 50.00 · Tip 15% · 2 people · 28.75 each`, with the average of the per-person amounts as the amount each.
- Closed split section behaves exactly as before.
- Item rows use `key={field.id}`, never the index.

## Review Focus

- An empty or `.` price counts as 0.00 and never gives `NaN` (test in 2.1).
- A very large price (100000.00 shared by 3) still adds up exactly (test in 2.1).
- Lowering the number of people removes the missing people from every item, and an item left with nobody goes back to everyone (test in 3.2).
- Removing a middle row keeps the typed name and price of the rows that stay (test in 3.2).
- A stored entry whose `items` are damaged still loads, as an entry without items (test in 3.3).

## 1. Item list schema

- [x] 1.1 Add `itemListSchema` to `src/utils/validation.ts` and export `ItemList`. Verify: `npx vitest run src/utils/validation.spec.ts` passes the new `itemListSchema` tests.
  - Test first, in `src/utils/validation.spec.ts`, under `describe("itemListSchema")`: accepts `[]`; accepts `{ name: "Pizza", price: "30.00", sharedBy: [1, 2] }`; rejects price `"1.555"`, `"100001"`, `"abc"`; rejects `sharedBy: []`; rejects a name of 41 characters; rejects 51 items; accepts price `""` and `"."` (they are half-typed input).
  - Signature: `export const itemListSchema: z.ZodArray<...>` and `export type ItemList = z.infer<typeof itemListSchema>`, an array of `{ name: string; price: string; sharedBy: number[] }` where each `sharedBy` entry is an integer from 1 to 50.
  - Reuse the bill regex and the 100000 limit by pulling them into one shared constant instead of copying them.
- [x] 1.2 Add `items: itemListSchema` to `tipFormSchema` so `TipForm` carries the list. Verify: `npx tsc --noEmit` has no new errors and `npx vitest run src/utils/validation.spec.ts` still passes.

## 2. Split function

- [x] 2.1 Create `src/utils/split-items.ts` with `splitItems(items: ItemList, people: number): number[]`, which returns cents owed per person, index 0 is Person 1. Verify: `npx vitest run src/utils/split-items.spec.ts` passes.
  - Test first, in `src/utils/split-items.spec.ts`, `describe("splitItems")`:
    - `divides 10.00 between three people as 3.34, 3.33, 3.33`: `splitItems([{ name: "", price: "10.00", sharedBy: [1, 2, 3] }], 3)` equals `[334, 333, 333]`.
    - `gives the extra cent to the first person`: price `"0.05"` shared by `[1, 2]` gives `[3, 2]`.
    - `gives an item for one person to that person`: price `"20.00"`, `sharedBy: [2]`, 2 people gives `[0, 2000]`.
    - `adds up the shares of several items`: `10.00` shared by `[1, 2]` and `4.00` shared by `[2]` gives `[500, 900]`.
    - `counts an empty or "." price as zero`: prices `""` and `"."` give `[0, 0]`.
    - `adds up exactly for a very large price`: `"100000.00"` shared by 3 gives `[3333334, 3333333, 3333333]`.
    - `returns zeros for an empty list`.
  - Implement by converting each price with `Math.round((parseFloat(price) || 0) * 100)`, then `floor(cents / n)` for each sharer and the remainder added to `sharedBy[0]`'s share after sorting `sharedBy` ascending.
- [x] 2.2 Add `withTip(shares: number[], tip: number): number[]` to `src/utils/split-items.ts`, returning `Math.round(share * (100 + tip) / 100)` per person. Verify: `npx vitest run src/utils/split-items.spec.ts` passes.
  - Test first, `describe("withTip")`: `applies the tip to each person's share`: `withTip([2000, 1000], 10)` equals `[2200, 1100]`; `leaves shares alone at tip 0`.

## 3. Form in the page

- [x] 3.1 Let a history entry carry items. In `src/app/history/history.types.ts` add `items?: ItemList` to `HistoryEntry`. Verify: `npx vitest run src/app/history` passes.
  - Test first: in `src/app/history/use-history.spec.ts`, `keeps an entry with items after a reload` (add, then a fresh `renderHook` returns the same entry including `items`) and `loads an entry whose items are damaged as an entry without items` (stored `items: "oops"` loads the entry with its four numbers and no `items`). In `src/app/history/history-list.spec.tsx`, `lists an entry without items as before` and `lists an entry with items with the same text` (both read `Bill 20.00 · Tip 10% · 1 person · 22.00 each` style text).
  - In `src/app/history/use-history.ts`, when parsing, keep `items` only if `itemListSchema.safeParse` accepts it; otherwise drop it. The four-number check stays as it is.
- [x] 3.2 Build the item list in `src/app/page.tsx`. Verify: `npx vitest run src/app/page.spec.tsx -t "split by item"` passes.
  - Test first, new `describe("App – split by item")` in `src/app/page.spec.tsx`:
    - `shows the empty message, no totals and a disabled Save` (open the split section: text `Add an item to split the bill`, no `Person 1 owes`, Save disabled).
    - `adding the first item hides the message, shows the totals and enables Save`.
    - `removing the last item brings the message back and disables Save`.
    - `adds an item shared by everyone and shows the bill`: add item, type name `Pizza` and price `30`, both `Person 1` and `Person 2` checked, Bill reads `30.00`.
    - `removes an item and keeps the other`: three rows, remove the middle, the first and third keep their typed name and price.
    - `does not remove the last person from an item`: uncheck Person 2, then Person 1 stays checked.
    - `shows what each person owes with the tip`: tip 10, item `20` for Person 1 only and item `10` for Person 2 only, `Person 1 owes` 22.00 and `Person 2 owes` 11.00.
    - `shows shares of several items added up`: tip 0, items as in spec, 5.00 and 9.00.
    - `shows an item shared by three with the extra cent first`: 3 people, item 10, 3.34 / 3.33 / 3.33.
    - `lowering the people count removes missing people from items`: 3 people, item shared by all, set people to 2, item shows only Person 1 and Person 2; an item shared only by Person 3 goes back to Person 1 and Person 2.
  - Implement: `useFieldArray({ control, name: "items" })`, rows with `key={field.id}`, plain inputs labelled `Item name` and `Item price` (price filtered with `itemListSchema` keystroke rules and normalised on blur with `billValueSchema`), `Person N` checkboxes, `Remove item`, and an `Add item` button that appends `{ name: "", price: "0.00", sharedBy: [1..people] }`. Default values are `{ ...DEFAULTS, items: [] }`. While the split section is open, render the bill as `ComputedField` `Bill` showing the item sum in place of the Bill input, feed that sum to `useTipCalculator`, replace "Tip per person" and "Total per person" with one `ComputedField` `Person N owes` per person from `withTip(splitItems(items, people), tip)`, and show the empty message and no totals when `items.length === 0`.
- [x] 3.3 Save and Reset. Verify: `npx vitest run src/app/page.spec.tsx -t "split by item"` passes.
  - Test first, in the same `describe`:
    - `saves the items with the entry`: tip 15, 2 people, item 30 shared by both, item 20 for Person 1 only, Save; the list item reads `Bill 50.00 · Tip 15% · 2 people · 28.75 each` and the stored entry has 2 items.
    - `keeps the saved entry with items after a remount`.
    - `Reset empties the item list`: add items, Reset, open the split section again, the empty message shows.
  - Implement: Save is `disabled` when the split section is open and `items.length === 0`. With the section open, `handleSave` adds `{ bill: sum, tip, people, totalPerPerson: average of withTip(...) in dollars, items }`. `handleReset` resets to `{ ...DEFAULTS, items: [] }`.

## 4. Update the old tests

- [x] 4.1 Update the old unit tests that describe the equal split. Verify: `npx vitest run src/app/page.spec.tsx src/utils` passes.
  - `src/app/page.spec.tsx`: in `describe("App – split section toggle")`, `shows per-person fields when open` now expects the empty message and no `Person 1 owes`; rewrite `describe("App – per-person calculations")` to add one item for everyone and check the `Person N owes` values: bill 100 / tip 10 / 2 people gives 55.00 each, bill 100 / tip 10 / 4 people gives 27.50 each, bill 75 / tip 15 / 3 people gives 28.75 each; in `describe("App – history")`, `Save adds the current calculation` adds an item of 50 shared by both before Save.
  - `src/utils/validation.spec.ts`: check the `isValid` helper still compiles with `items` in the schema shape; change nothing else if it does.
- [x] 4.2 Update the old end-to-end specs that open the split section. Verify: `npx playwright test tests/tip-calculator/split-bill.spec.ts tests/tip-calculator/reset.spec.ts tests/history/save-and-reload.spec.ts` passes.
  - `tests/tip-calculator/split-bill.spec.ts`: add an item of 100 for 4 people and expect `Person 1 owes` 30.00 with tip 20.
  - `tests/history/save-and-reload.spec.ts`: add an item of 50 shared by 2 people before Save so the entry still reads `Bill 50.00 · Tip 15% · 2 people · 28.75 each`.
  - `tests/tip-calculator/reset.spec.ts`: keep as is if `Number of people` is still hidden after Reset.
- [x] 4.3 Verify nothing else broke. Run `npm run test:run`, `npm run lint` and `npm run build`; all three finish without errors.

## Scenario map

| Scenario                                   | Test                                                                                                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add an item                                | `page.spec.tsx` › `Add an item` and `page.spec.tsx` › `adds an item shared by everyone and shows the bill`                                                                                                                                           |
| Remove an item                             | `page.spec.tsx` › `Remove an item` and `page.spec.tsx` › `removes an item and keeps the other`                                                                                                                                                       |
| Last person cannot be removed from an item | `page.spec.tsx` › `does not remove the last person from an item`                                                                                                                                                                                     |
| Item shared by three people                | `split-items.spec.ts` › `divides 10.00 between three people as 3.34, 3.33, 3.33` and `page.spec.tsx` › `shows an item shared by three with the extra cent first` and `tests/split-by-item/shared-item-split.spec.ts` › `Item shared by three people` |
| Extra cent goes to the first person        | `split-items.spec.ts` › `gives the extra cent to the first person`                                                                                                                                                                                   |
| Item for one person                        | `split-items.spec.ts` › `gives an item for one person to that person`                                                                                                                                                                                |
| Tip applies to each person's share         | `split-items.spec.ts` › `applies the tip to each person's share` and `page.spec.tsx` › `shows what each person owes with the tip`                                                                                                                    |
| Shares of several items add up             | `split-items.spec.ts` › `adds up the shares of several items` and `page.spec.tsx` › `shows shares of several items added up`                                                                                                                         |
| Open the split section with no items       | `page.spec.tsx` › `shows the empty message, no totals and a disabled Save` and `tests/split-by-item/empty-list.spec.ts` › `Open the split section with no items`                                                                                     |
| Remove the last item                       | `page.spec.tsx` › `removing the last item brings the message back and disables Save`                                                                                                                                                                 |
| Add the first item                         | `page.spec.tsx` › `adding the first item hides the message, shows the totals and enables Save`                                                                                                                                                       |
| Save a split by item                       | `page.spec.tsx` › `saves the items with the entry`                                                                                                                                                                                                   |
| Entry with items after a reload            | `use-history.spec.ts` › `keeps an entry with items after a reload` and `page.spec.tsx` › `keeps the saved entry with items after a remount`                                                                                                          |
| Entry saved before this feature            | `history-list.spec.tsx` › `Entry saved before this feature` and `history-list.spec.tsx` › `lists an entry without items as before`                                                                                                                   |
| Reset with items                           | `page.spec.tsx` › `Reset with items` and `page.spec.tsx` › `Reset empties the item list`                                                                                                                                                             |
