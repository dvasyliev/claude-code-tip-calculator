# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Accept an item with no sharers

The system SHALL accept an item that nobody shares as a valid item and MUST NOT reject the item list that holds it.

#### Scenario: Item with no sharers is accepted

- **WHEN** an item list holds an item named "Bread" priced 4.00 that is shared by nobody
- **THEN** the item list is accepted and the item is kept in it
