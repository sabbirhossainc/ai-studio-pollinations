# image-settings Specification

## Purpose

Defines the Advanced Settings panel on the create page: loading and choosing the image model, the width and height inputs, and the aspect-ratio presets that set them.

## Requirements

### Requirement: Model list loads on start
The system SHALL request the list of available image models when the app starts. While it loads, the model dropdown SHALL show "Fetching models...". When it has loaded, the dropdown SHALL list the models in the list's order, and the most cost-effective model SHALL be selected (see "Default model is the most cost-effective")

#### Scenario: Models loading
- **GIVEN** the model list has been requested and has not arrived yet
- **WHEN** the user looks at the model dropdown
- **THEN** it shows "Fetching models..."

#### Scenario: Models loaded
- **WHEN** the model list arrives
- **THEN** the dropdown lists the models in the list's order and the most cost-effective model is selected

### Requirement: Default model is the most cost-effective
When the model list arrives, the most cost-effective model SHALL be selected: the one with the lowest listed price among models not marked as community models, preferring healthy ones, with list order breaking ties, or the first model when none has a price. An image model's price is its listed price per image; models priced per token have no comparable price. The dropdown SHALL still list every model in the list's order.

#### Scenario: Cheapest image model is the default
- **GIVEN** the list has "Z-Image Turbo" first at 0.004 per image and "FLUX.1 Schnell" later at 0.002 per image, both healthy
- **WHEN** the model list arrives
- **THEN** "FLUX.1 Schnell" is selected

#### Scenario: Community and unpriced models are not the default
- **GIVEN** the list has a community model with no price and an official model at 0.002 per image
- **WHEN** the model list arrives
- **THEN** the official model is selected, and the community model is still listed

### Requirement: Model list failure
If the model list cannot be loaded, the system SHALL show an error notification with the failure message when the load fails, SHALL NOT show it again on later re-renders of the page, and SHALL leave the model dropdown without options.

#### Scenario: Model list request fails
- **WHEN** the model list request returns an error response
- **THEN** an error notification says "Failed to fetch models data!" and the model dropdown has no options

#### Scenario: No repeat after the notification closes
- **GIVEN** the model list failed and its notification has closed
- **WHEN** the user types a new width
- **THEN** no new model-list notification appears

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

### Requirement: Aspect-ratio presets
The panel SHALL show four preset buttons labelled "1:1", "16:9", "4:3" and "3:2". Clicking a preset that is not selected SHALL set Width and Height to its size (1080×1080, 1920×1080, 1440×1080 and 1620×1080 respectively) and SHALL show that preset as selected. Clicking the selected preset SHALL unselect it and leave Width and Height unchanged.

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

#### Scenario: Click the selected preset to unselect it
- **GIVEN** "16:9" is selected and Width is 1280 and Height is 720
- **WHEN** the user clicks "16:9"
- **THEN** no preset is selected and Width and Height still show 1280 and 720

### Requirement: Typed sizes select a matching preset
While no preset is selected, typing a width or height SHALL change only that field, SHALL select the preset whose size exactly matches the resulting width and height, and SHALL select no preset when none matches.

#### Scenario: Typing a preset's size
- **GIVEN** no preset is selected, Width is 1920 and Height is 1024
- **WHEN** the user changes Height to 1080
- **THEN** "16:9" is shown as selected

#### Scenario: Typing a size with no preset
- **GIVEN** no preset is selected and Width is 1024 and Height is 1024
- **WHEN** the user changes Width to 1280
- **THEN** Height still shows 1024 and no preset is selected

### Requirement: Submitting needs a model
The settings SHALL count as submittable only when a model is selected. If the user submits a non-empty prompt while no model is selected, the system SHALL show the notification "No model available. The model list didn't load, so reload the page to try again." and SHALL leave the result grid and any running batch unchanged.

#### Scenario: Submit after the model list failed
- **GIVEN** the model list failed to load and the result grid shows images from an earlier batch
- **WHEN** the user types "a red fox" and presses Enter
- **THEN** the "No model available" notification appears and the result grid still shows the earlier images

### Requirement: Sizes outside the limits block a run
The settings SHALL count as submittable only when Width and Height are both whole numbers from 64 to 2048. If the user submits a non-empty prompt while either is not, the system SHALL show "Fix Width and Height (64–2048) before generating." and SHALL leave the result grid and any running batch unchanged.

#### Scenario: Submit with an invalid size
- **GIVEN** Width is 4300 and the result grid shows images from an earlier batch
- **WHEN** the user submits "a red fox"
- **THEN** the notification appears, no image is requested, and the grid still shows the earlier images

### Requirement: A selected preset keeps its ratio
While a preset is selected, typing a whole number into Width SHALL set Height to keep the preset's ratio, and typing a whole number into Height SHALL set Width the same way, rounded to the nearest whole pixel. The preset SHALL stay selected. Typing anything that is not a whole number SHALL leave the other field unchanged.

#### Scenario: Width keeps the ratio
- **GIVEN** "16:9" is selected
- **WHEN** the user changes Width to 1280
- **THEN** Height shows 720 and "16:9" stays selected

#### Scenario: Height keeps the ratio
- **GIVEN** "4:3" is selected
- **WHEN** the user changes Height to 600
- **THEN** Width shows 800 and "4:3" stays selected

#### Scenario: Rounded to whole pixels
- **GIVEN** "3:2" is selected
- **WHEN** the user changes Width to 1000
- **THEN** Height shows 667

#### Scenario: Not a whole number
- **GIVEN** "16:9" is selected and Height is 1080
- **WHEN** the user clears the Width field
- **THEN** Height still shows 1080, "16:9" stays selected, and Width shows its size message
