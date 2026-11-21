# Spec Delta

## MODIFIED Requirements

### Requirement: Width and height
The panel SHALL show editable Width and Height number inputs, both 1024 when the app starts. Each SHALL accept a whole number from 64 to 2048, and the values the user types SHALL be used for the next batch. When a field holds anything else, it SHALL show "Width must be a whole number from 64 to 2048." or "Height must be a whole number from 64 to 2048." below it.

#### Scenario: Default size
- **WHEN** the app starts
- **THEN** Width and Height both show 1024 and no aspect-ratio preset is selected

#### Scenario: Typed size is used
- **GIVEN** the user types 800 into Width and 600 into Height
- **WHEN** the user submits a prompt
- **THEN** the batch's images are requested at width 800 and height 600

#### Scenario: Limits are inclusive
- **WHEN** the user types 64 into Width and 2048 into Height
- **THEN** neither field shows a message

#### Scenario: Out of range or not whole
- **WHEN** the user types 4300, 63, 0, 12.5 or clears the Width field
- **THEN** the Width field shows "Width must be a whole number from 64 to 2048."

### Requirement: Aspect-ratio presets
The panel SHALL show four preset buttons labelled "1:1", "16:9", "4:3" and "3:2". Clicking a preset SHALL set Width and Height to its size (1080×1080, 1920×1080, 1440×1080 and 1620×1080 respectively) and SHALL show that preset as selected.

#### Scenario: Click a preset
- **WHEN** the user clicks "16:9"
- **THEN** Width shows 1920, Height shows 1080, and "16:9" is shown as selected

#### Scenario: Presets match their ratio
- **WHEN** the user clicks "4:3" and then "3:2"
- **THEN** the sizes are 1440×1080 and then 1620×1080

#### Scenario: Switch presets
- **GIVEN** "16:9" is selected
- **WHEN** the user clicks "1:1"
- **THEN** Width and Height show 1080, "1:1" is selected and "16:9" is not

### Requirement: Typed sizes select a matching preset
When the user types a width or height, the system SHALL select the preset whose size exactly matches the resulting width and height, and SHALL select no preset when none matches.

#### Scenario: Typing a preset's size
- **GIVEN** Width is 1920 and Height is 1024
- **WHEN** the user changes Height to 1080
- **THEN** "16:9" is shown as selected

#### Scenario: Typing a size with no preset
- **GIVEN** "16:9" is selected
- **WHEN** the user changes Width to 1921
- **THEN** no preset is shown as selected

## ADDED Requirements

### Requirement: Sizes outside the limits block a run
The settings SHALL count as submittable only when Width and Height are both whole numbers from 64 to 2048. If the user submits a non-empty prompt while either is not, the system SHALL show "Fix Width and Height (64–2048) before generating." and SHALL leave the result grid and any running batch unchanged.

#### Scenario: Submit with an invalid size
- **GIVEN** Width is 4300 and the result grid shows images from an earlier batch
- **WHEN** the user submits "a red fox"
- **THEN** the notification appears, no image is requested, and the grid still shows the earlier images
