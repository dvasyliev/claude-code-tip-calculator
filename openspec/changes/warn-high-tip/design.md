# Design

## Context

The Tip field is a controlled input in `src/app/page.tsx`. Its value is a digit string that the form schema already limits to 0–100 while typing, and the page already watches it with `useWatch`. See proposal.md for why the note is wanted.

## Goals / Non-Goals

**Goals:**

- Derive the note from the watched tip value, so it follows every keystroke with no extra state.

**Non-Goals:**

- No change to the validation schema, the totals, saved history or the item split.

## Decisions

- **Derive, do not store.** The note shows when the parsed tip is above a named limit of 30. Computing it on render keeps it correct after Reset and after a reload, with nothing to keep in sync. Alternative: a state flag set in the change handler. Rejected because Reset and blur clamping would have to update it too.
- **Show it on every change, not on blur.** The spec says the note follows the tip as it changes, and the field already updates per keystroke.
- **A pure helper holds the rule.** A small function in `src/utils/` takes the tip string and returns whether it is high, so the 30/31 boundary is covered by a plain unit test. An empty or unparsable value counts as 0.
- **Rendered under the Tip field as plain text with a status role,** so assistive technology announces it without taking focus. The field component gets an optional note slot only if it has none; check the shared components folder first and reuse before adding.

## Risks / Trade-offs

- [The field component may not support a note] → Add an optional prop to it rather than wrapping the field in the page.
- [A fixed 30 limit may not suit every region] → Accepted; configuring it is out of scope in proposal.md.
