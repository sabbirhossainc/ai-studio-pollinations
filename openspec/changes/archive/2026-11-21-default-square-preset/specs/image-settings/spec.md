# Spec Delta

## MODIFIED Requirements

### Requirement: Width and height
The panel SHALL show editable Width and Height number inputs side by side in one column. When the app starts, both SHALL be 1024 and the "1:1" preset SHALL be selected, because that size has a 1:1 ratio. Each SHALL accept a whole number from 64 to 2048, and the values the user types SHALL be used for the next batch. When a field holds anything else, it SHALL show "Width must be a whole number from 64 to 2048." or "Height must be a whole number from 64 to 2048." below it.

#### Scenario: Default size
- **WHEN** the app starts
- **THEN** Width and Height both show 1024 and the "1:1" preset is selected

#### Scenario: Default preset keeps its ratio
- **GIVEN** the app has just started
- **WHEN** the user changes Width to 800
- **THEN** Height shows 800 and "1:1" stays selected

#### Scenario: One column
- **WHEN** the Advanced Settings panel is shown
- **THEN** Width and Height appear next to each other in the same column of the panel

#### Scenario: Typed size is used
- **GIVEN** no preset is selected and the user types 800 into Width and 600 into Height
- **WHEN** the user submits a prompt
- **THEN** the batch's images are requested at width 800 and height 600

#### Scenario: Limits are inclusive
- **GIVEN** no preset is selected
- **WHEN** the user types 64 into Width and 2048 into Height
- **THEN** neither field shows a message

#### Scenario: Out of range or not whole
- **WHEN** the user types 4300, 63, 0, 12.5 or clears the Width field
- **THEN** the Width field shows "Width must be a whole number from 64 to 2048."
