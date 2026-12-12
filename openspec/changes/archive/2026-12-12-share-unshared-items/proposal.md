# Proposal

## Why

An item that nobody shares has no rule today. `splitItems` would divide its price by zero sharers, and the data check (`itemListSchema` in `src/utils/validation.ts`) rejects such an item with `sharedBy: z.array(...).min(1)`. The bill should still add up, so an item that nobody shares needs a defined result.

## What Changes

- An item that nobody shares is divided equally between all the people, with the same cent rule as any shared item (the first person pays every extra cent).
- The data check accepts an item whose `sharedBy` list is empty, so such an item is no longer rejected.
- `splitItems` in `src/utils/split-items.ts` treats an item with no sharers as shared by everyone.
- The rule that the last person cannot be removed from an item in the list editor stays as it is; this change covers the data check and the division rule only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `split-by-item`: the requirement "Divide shared items equally" gains the rule for an item that nobody shares, and a new requirement "Accept an item with no sharers" makes the data check accept it.

## Impact

- `src/utils/validation.ts`: drop `.min(1)` from `sharedBy` in `itemListSchema`.
- `src/utils/split-items.ts`: use all people as the sharers when `sharedBy` is empty.
- Tests: `src/utils/validation.spec.ts` and `src/utils/split-items.spec.ts`; the history specs only if they rely on the rejection.
- No new dependencies and no change to the history entry format.
