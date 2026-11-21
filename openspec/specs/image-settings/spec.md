# image-settings Specification

## Purpose

Defines the Advanced Settings panel on the create page: loading and choosing the image model, the width and height inputs, and the aspect-ratio presets that set them.

## Requirements

### Requirement: Model list loads on start
The system SHALL request the list of available image models when the app starts. While it loads, the model dropdown SHALL show "Fetching models...". When it has loaded, the dropdown SHALL list the models and the first one SHALL be selected.

#### Scenario: Models loading
- **GIVEN** the model list has been requested and has not arrived yet
- **WHEN** the user looks at the model dropdown
- **THEN** it shows "Fetching models..."

#### Scenario: Models loaded
- **WHEN** the model list arrives
- **THEN** the dropdown lists the models and the first model in the list is selected

### Requirement: Model list failure
If the model list cannot be loaded, the system SHALL show an error notification with the failure message, without stacking duplicates while it is on screen, and SHALL leave the model dropdown without options.

#### Scenario: Model list request fails
- **WHEN** the model list request returns an error response
- **THEN** an error notification says "Failed to fetch models data!" and the model dropdown has no options

### Requirement: Width and height
The panel SHALL show editable Width and Height number inputs, both 1024 when the app starts. The values the user types SHALL be used for the next batch.

#### Scenario: Default size
- **WHEN** the app starts
- **THEN** Width and Height both show 1024 and no aspect-ratio preset is selected

#### Scenario: Typed size is used
- **GIVEN** the user types 800 into Width and 600 into Height
- **WHEN** the user submits a prompt
- **THEN** the batch's images are requested at width 800 and height 600

### Requirement: Aspect-ratio presets
The panel SHALL show four preset buttons labelled "1.1", "16.9", "4.3" and "3.2". Clicking a preset SHALL set Width and Height to its size (1080×1080, 1920×1080, 4300×1000 and 2880×900 respectively) and SHALL show that preset as selected.

#### Scenario: Click a preset
- **WHEN** the user clicks "16.9"
- **THEN** Width shows 1920, Height shows 1080, and "16.9" is shown as selected

#### Scenario: Switch presets
- **GIVEN** "16.9" is selected
- **WHEN** the user clicks "1.1"
- **THEN** Width and Height show 1080, "1.1" is selected and "16.9" is not

### Requirement: Typed sizes select a matching preset
When the user types a width or height, the system SHALL select the preset whose size exactly matches the resulting width and height, and SHALL select no preset when none matches.

#### Scenario: Typing a preset's size
- **GIVEN** Width is 1920 and Height is 1024
- **WHEN** the user changes Height to 1080
- **THEN** "16.9" is shown as selected

#### Scenario: Typing a size with no preset
- **GIVEN** "16.9" is selected
- **WHEN** the user changes Width to 1921
- **THEN** no preset is shown as selected
