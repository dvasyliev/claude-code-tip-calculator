# Proposal

## Why

Splitting a bill equally is unfair when people ordered different things. A group that shared a pizza and a bottle of wine, while one person also had a dessert, cannot get the right amount per person from "total divided by head count". Users need to list the items on the bill and say who shares each one.

## What Changes

- When the split section is open, the user builds a list of items. Each item has a name, a price and the people who share it.
- A shared item is divided equally between the people who share it. The first of them pays any extra cent, so the shares always add up to the item price.
- The bill is the sum of the item prices. The tip is applied to each person's share, and the page shows what each person owes.
- An empty item list shows the message "Add an item to split the bill", shows no totals and disables the Save button.
- A saved history entry may carry the list of items. Entries saved before this change have no items and keep showing as they do now.
- The equal "total per person" split in the open split section is replaced by the per-person amounts built from items. The split section closed behaves as today.
- The old tests that describe the equal split are updated to the new behavior.

## Capabilities

### New Capabilities

- `split-by-item`: build an item list, divide each item between the people who share it, show what each person owes and save the items with a history entry.

### Modified Capabilities

None. The history requirements stay as they are: an entry saved with items still reads the same line, and the items are extra data on the entry.

## Impact

- `src/utils/validation.ts`: new item list schema.
- `src/utils/split-items.ts`: new function that splits items between people.
- `src/app/page.tsx`: item list form in the split section, per-person amounts, disabled Save on an empty list.
- `src/app/history/history.types.ts`: an optional list of items on a history entry.
- Updated tests: `src/app/page.spec.tsx`, `src/utils/validation.spec.ts` and the end-to-end specs that open the split section.
- No new dependencies. `react-hook-form` already provides `useFieldArray`.
