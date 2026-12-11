# History

## Purpose

Let a user keep a record of their recent tip calculations. A user saves the current result, sees the latest saved calculations listed under the form, can wipe the list, and finds it again after coming back to the page.

## Requirements

### Requirement: Save an entry

The system SHALL provide a Save button that adds the current calculation (bill, tip percentage, number of people and total per person) to the top of a History list shown under the form. Nothing SHALL be added until the user presses Save. Each entry SHALL read like "Bill 50.00 · Tip 15% · 2 people · 28.75 each", with "1 person" when the count is one. When the bill is not being split, the entry MUST show 1 person and the full total as the amount each.

#### Scenario: Save without splitting

- **WHEN** the user enters a bill of 50 and a tip of 15 with the split section closed and presses Save
- **THEN** a History heading appears with one entry reading "Bill 50.00 · Tip 15% · 1 person · 57.50 each"

#### Scenario: Save with a split

- **WHEN** the user enters a bill of 50 and a tip of 15, opens the split section with 2 people and presses Save
- **THEN** the new entry reads "Bill 50.00 · Tip 15% · 2 people · 28.75 each"

#### Scenario: Newest entry first

- **WHEN** the user saves a second calculation after a first one
- **THEN** both entries are listed and the second one appears above the first

#### Scenario: No History before the first save

- **WHEN** the user opens the page and has not saved anything
- **THEN** no History heading and no entries are shown

### Requirement: History limit

The system SHALL show at most the 10 most recent saved calculations. When the user saves an 11th, the oldest entry MUST be dropped.

#### Scenario: Eleventh save

- **WHEN** the user has 10 saved entries and saves another one
- **THEN** the list still shows 10 entries, the new one is first and the oldest one is gone

### Requirement: Clear history

The system SHALL provide a Clear button in the History section that removes every entry. After clearing, the History heading and all entries MUST disappear.

#### Scenario: Clear all entries

- **WHEN** the user has saved at least one calculation and presses Clear
- **THEN** the History heading and all entries disappear

#### Scenario: Cleared history stays cleared

- **WHEN** the user presses Clear and then reloads the page
- **THEN** no History heading and no entries are shown

### Requirement: Keep entries after a reload

The system SHALL keep saved entries when the user reloads or reopens the page, showing them in the same order. The page MUST still work, with an empty history, if the saved data cannot be read or is damaged. If the browser refuses to store new entries, the system SHALL still show them until the page is closed.

#### Scenario: Reload keeps the list

- **WHEN** the user saves two calculations and reloads the page
- **THEN** the same two entries appear in the same order

#### Scenario: Damaged saved data

- **WHEN** the user opens the page and the saved history is damaged or unreadable
- **THEN** the page works normally and shows no History

#### Scenario: Browser refuses to store

- **WHEN** the browser refuses to store a new entry and the user presses Save
- **THEN** the entry still appears in the list for the rest of the visit
