# Design

## Context

The page is one client component driven by `react-hook-form` with a zod resolver. `useTipCalculator` turns the bill, tip and people strings into an equal split. History entries are plain numbers (`bill`, `tip`, `people`, `totalPerPerson`) kept in local storage, and a stored entry is accepted when those four fields are finite numbers. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**

- Divide every item exactly, with no cent lost or invented.
- Keep the existing history format and old saved entries working.

**Non-Goals:**

- Showing items inside the history list.
- Editing a saved entry, or tip rules that differ per item.
- Changing the behavior of the page while the split section is closed.

## Decisions

- **Money is split in whole cents, in a pure function.** A function takes the item prices in cents, who shares each item and the number of people, and returns what each person owes in cents. Reason: floating-point division loses cents (10.00 / 3), and integer cents make "shares add up to the price" a property that a unit test can check directly.
- **The first sharer pays every extra cent.** An item of `p` cents shared by `n` people gives each person `floor(p / n)`, and the first sharer also pays the remainder. Reason: it is the rule chosen in exploration, it is deterministic, and it needs no rotation state between items. Rotating the extra cent between items would be fairer over many items but harder to explain and to test.
- **The tip is applied to each person's total of shares, not to each item.** Reason: one rounding per person keeps each total within half a cent of the exact value, while rounding per item would add rounding errors up. The persons' totals can differ from the bill plus tip by a cent or two; that is accepted.
- **The item list is a field array of the same form, with `key={field.id}` on each row.** Reason: the form already owns the bill, tip and people, so Reset restores everything with one call, and `field.id` keeps a row's inputs bound to the right item when another row is removed. An index as the key would show a removed row's text in the next row.
- **Item fields are strings in the form and are parsed on use.** The price follows the bill rules (up to two decimals, at most 100000) and the name has a length limit. Reason: the bill input already works this way, so the same keystroke filtering and the same blur normalization apply, and a half-typed price never breaks the form.
- **Items are people numbers, not people names.** An item records which numbered people (1 to the number of people) share it. Reason: the page has no names today and the spec asks for none; numbers follow the people count the user already sets.
- **When the number of people drops, people above the new count are removed from every item.** An item left with nobody goes back to everyone. Reason: an item must always have at least one sharer, otherwise its price would vanish from the totals.
- **While the split section is open, the bill is the sum of the item prices and the bill input is replaced by a computed Bill value.** Reason: two sources of truth for the bill would let the per-person amounts disagree with the bill shown above them.
- **A saved entry stores `totalPerPerson` as the average of what each person owes, and the items as an optional field.** Reason: the history line and the stored shape stay the same, so entries saved earlier need no migration and the stored-entry check keeps working because it only requires the four existing numbers. A saved entry with damaged items is still readable as an entry without items.
- **The empty state is decided in the form, not in the split function.** Reason: the function can return zeros for an empty list, and the message, hidden totals and disabled Save are all presentation of one fact, `items.length === 0`.

## Risks / Trade-offs

- [The sum of the persons' totals can differ from bill plus tip by a cent or two] → Rounding happens once per person; the spec states each person's amount, not that the amounts add up to the grand total.
- [Updating the old equal-split tests changes what existing tests protect] → The equal split is replaced only while the split section is open; the closed-section tests stay untouched.
- [Entries saved with items by this version are read by an older page] → Older pages ignore the extra field, because they only check the four numbers.
