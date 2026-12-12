# Proposal

## Why

The Tip field accepts any whole percentage from 0 to 100. A user who types 35 or 50 by mistake gets no hint that the tip is unusually large. A short note under the field lets them catch the slip before they pay or save.

## What Changes

- Show the note "That is a high tip" under the Tip field while the tip is above 30 percent.
- Show no note while the tip is 30 percent or lower, and hide the note as soon as the tip drops back to 30 or lower.
- The note is a hint only: it does not block typing, change the totals or stop Save.

## Capabilities

### New Capabilities

- `tip-warning`: the note that tells the user the tip they entered is high.

### Modified Capabilities

None. No existing requirement changes.

## Impact

- The Tip field on the calculator page gains a note below it.
- A small shared constant or helper holds the 30 percent limit, with a unit test.
- New end-to-end test in `tests/tip-warning/`.
- No change to validation, saved history or the split-by-item calculation.

## Out of scope

- Blocking, capping or correcting a high tip.
- A note for a low tip.
- Making the 30 percent limit configurable.
- Showing the note in the history list or anywhere other than under the Tip field.
