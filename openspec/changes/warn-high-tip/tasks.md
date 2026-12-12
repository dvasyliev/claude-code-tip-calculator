# Tasks

## Scenario map

Every scenario of `tip-warning` has one unit test (page level) and one end-to-end test.

| Scenario                                   | Unit test (`src/app/page.spec.tsx`)                         | End-to-end test (`tests/tip-warning/high-tip.spec.ts`) |
| ------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------ |
| Tip of 30 shows no note                    | `tip warning > shows no note for a tip of 30`               | `tip of 30 shows no note`                              |
| Tip of 31 shows the note                   | `tip warning > shows the note for a tip of 31`              | `tip of 31 shows the note`                             |
| Lowering the tip back to 30 hides the note | `tip warning > hides the note when the tip goes back to 30` | `lowering the tip back to 30 hides the note`           |

The rule itself has boundary tests in `src/utils/high-tip.spec.ts`: `does not flag a tip of 30`, `flags a tip of 31`, `treats an empty tip as 0`.

## 1. High-tip rule

- [x] 1.1 Write the failing tests `does not flag a tip of 30`, `flags a tip of 31` and `treats an empty tip as 0` in `src/utils/high-tip.spec.ts`, then implement `isHighTip(tip: string): boolean` in `src/utils/high-tip.ts` with the limit as a named constant of 30. Watch the tests fail first.
      Check: `npx vitest run src/utils/high-tip.spec.ts`

## 2. Note under the Tip field

- [ ] 2.1 Write the three failing page tests from the Scenario map in `src/app/page.spec.tsx`, then show the note "That is a high tip" under the Tip field with a status role, derived from the watched tip with `isHighTip`. Reuse the existing field component; add an optional note prop to it only if it has none, with its own test.
      Check: `npx vitest run src/app/page.spec.tsx src/components/field-input`

## 3. Browser check

- [ ] 3.1 With the `playwright-cli` skill on the dev server, confirm with snapshots:
  - expect: tip 30 shows no "That is a high tip" under the Tip field
  - expect: tip 31 shows "That is a high tip" under the Tip field
  - expect: lowering the tip from 31 to 30 removes the note
    Check: `playwright-cli snapshot | grep -q "That is a high tip"` with the tip set to 31

## 4. End-to-end tests

- [ ] 4.1 Write the three end-to-end tests from the Scenario map in `tests/tip-warning/high-tip.spec.ts`.
      Check: `npx playwright test tests/tip-warning/high-tip.spec.ts`

## 5. Review

- [ ] 5.1 Run `/superpowers:requesting-code-review` on the diff and apply what it finds.
      Check: `npm run -s check`

## Definition of done

- `npm run verify` passes.
- Every test in the Scenario map passes.
