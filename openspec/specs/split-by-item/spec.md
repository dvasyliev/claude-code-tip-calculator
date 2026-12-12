# split-by-item Specification

## Purpose

Let a group split a bill by what each person ordered. The user lists the items on the bill, says who shares each one and sees what every person owes, tip included.

## Requirements

### Requirement: Build an item list

While the split section is open, the system SHALL let the user add items to a list and remove them. Each item has a name, a price and the people who share it. A new item MUST start shared by everyone, and the last remaining person on an item MUST NOT be removable from it. The bill MUST be the sum of the item prices.

#### Scenario: Add an item

- **WHEN** the user opens the split section with 2 people, adds an item named "Pizza" with a price of 30
- **THEN** the list shows one item "Pizza" priced 30.00, shared by Person 1 and Person 2, and the bill reads 30.00

#### Scenario: Remove an item

- **WHEN** the user has two items and removes the first one
- **THEN** only the second item stays in the list and the bill is the price of the second item

#### Scenario: Last person cannot be removed from an item

- **WHEN** an item is shared by Person 1 only and the user tries to remove Person 1 from it
- **THEN** Person 1 stays on the item

### Requirement: Divide shared items equally

The system SHALL divide the price of each item equally between the people who share it, to the cent. When the price does not divide evenly, the first person who shares the item MUST pay every extra cent, so the shares of an item always add up to its price. An item that nobody shares SHALL be divided equally between all the people.

#### Scenario: Item shared by three people

- **WHEN** an item priced 10.00 is shared by Person 1, Person 2 and Person 3 and the tip is 0
- **THEN** Person 1 owes 3.34, Person 2 owes 3.33 and Person 3 owes 3.33

#### Scenario: Extra cent goes to the first person

- **WHEN** an item priced 0.05 is shared by Person 1 and Person 2 and the tip is 0
- **THEN** Person 1 owes 0.03 and Person 2 owes 0.02

#### Scenario: Item for one person

- **WHEN** an item priced 20.00 is shared by Person 2 only and the tip is 0
- **THEN** Person 2 owes 20.00 and Person 1 owes 0.00

#### Scenario: Item nobody shares

- **WHEN** an item priced 10.00 is shared by nobody, there are 3 people and the tip is 0
- **THEN** Person 1 owes 3.34, Person 2 owes 3.33 and Person 3 owes 3.33

### Requirement: Accept an item with no sharers

The system SHALL accept an item that nobody shares as a valid item and MUST NOT reject the item list that holds it.

#### Scenario: Item with no sharers is accepted

- **WHEN** an item list holds an item named "Bread" priced 4.00 that is shared by nobody
- **THEN** the item list is accepted and the item is kept in it

### Requirement: Show what each person owes

The system SHALL show, for each person, the sum of their shares of all items plus the tip percentage applied to that sum, rounded to the cent.

#### Scenario: Tip applies to each person's share

- **WHEN** the tip is 10, an item priced 20.00 is shared by Person 1 only and an item priced 10.00 is shared by Person 2 only
- **THEN** Person 1 owes 22.00 and Person 2 owes 11.00

#### Scenario: Shares of several items add up

- **WHEN** the tip is 0, an item priced 10.00 is shared by Person 1 and Person 2 and an item priced 4.00 is shared by Person 2 only
- **THEN** Person 1 owes 5.00 and Person 2 owes 9.00

### Requirement: Empty item list

While the split section is open and the item list is empty, the system SHALL show the message "Add an item to split the bill", show no totals and keep the Save button disabled. Adding the first item MUST remove the message, show the totals and enable Save.

#### Scenario: Open the split section with no items

- **WHEN** the user opens the split section without adding an item
- **THEN** the message "Add an item to split the bill" is shown, no per-person amounts are shown and the Save button is disabled

#### Scenario: Remove the last item

- **WHEN** the user removes the only item in the list
- **THEN** the message "Add an item to split the bill" is shown again and the Save button is disabled

#### Scenario: Add the first item

- **WHEN** the user adds an item to an empty list
- **THEN** the message disappears, the per-person amounts are shown and the Save button is enabled

### Requirement: Save the items with a history entry

When the user presses Save with the split section open, the system SHALL add a history entry that carries the list of items and reads in the same format as any other entry, with the number of people and the average of what each person owes as the amount each. Entries saved before this feature, which have no items, MUST keep showing exactly as they do now. Entries saved with items MUST survive a reload.

#### Scenario: Save a split by item

- **WHEN** the tip is 15, there are 2 people, one item priced 30.00 is shared by both and one item priced 20.00 is shared by Person 1 only, and the user presses Save
- **THEN** the new entry reads "Bill 50.00 · Tip 15% · 2 people · 28.75 each"

#### Scenario: Entry with items after a reload

- **WHEN** the user saves a split by item and reloads the page
- **THEN** the same entry is listed with the same text

#### Scenario: Entry saved before this feature

- **WHEN** the saved history holds an entry that has no items
- **THEN** the entry is listed with its usual text and nothing about items is shown

### Requirement: Reset clears the items

The system SHALL remove every item from the list when the user presses Reset.

#### Scenario: Reset with items

- **WHEN** the user has added items and presses Reset
- **THEN** the split section closes and, when it is opened again, the item list is empty
