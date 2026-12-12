# Spec Delta

## Purpose

Warn the user when the tip they entered is unusually high, so a typing slip is caught before the bill is paid or saved. The warning is a hint and never changes the amounts.

## ADDED Requirements

### Requirement: Warn about a high tip

While the tip is above 30 percent, the system SHALL show the note "That is a high tip" under the Tip field. While the tip is 30 percent or lower, the system MUST NOT show the note. The note MUST follow the tip as it changes, without a reload, and MUST NOT change the totals or block Save.

#### Scenario: Tip of 30 shows no note

- **WHEN** the user enters a tip of 30
- **THEN** no note is shown under the Tip field

#### Scenario: Tip of 31 shows the note

- **WHEN** the user enters a tip of 31
- **THEN** the note "That is a high tip" is shown under the Tip field

#### Scenario: Lowering the tip back to 30 hides the note

- **WHEN** the tip is 31 and the note is shown, and the user lowers the tip to 30
- **THEN** the note "That is a high tip" is no longer shown
