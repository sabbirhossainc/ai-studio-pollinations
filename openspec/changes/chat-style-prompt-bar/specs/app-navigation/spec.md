# Spec Delta

## MODIFIED Requirements

### Requirement: Create page contents
Each create page SHALL show, from top to bottom, the greeting heading, a "Result" heading above the grid of its results, its own Advanced Settings panel, and the prompt bar. The Create Image panel SHALL have Model, Seed, Width, Height and the aspect-ratio presets. The Create Audio panel SHALL have Model, Voice and Seed. The Create Text panel SHALL have Model and Seed.

#### Scenario: Create page layout
- **WHEN** the create page is shown
- **THEN** it shows, from top to bottom, the greeting, the "Result" grid, the Advanced Settings panel and the prompt bar

#### Scenario: Audio page settings
- **WHEN** the Create Audio page is shown
- **THEN** its Advanced Settings panel shows Model, Voice and Seed, and no Width, Height or aspect-ratio presets

#### Scenario: Text page settings
- **WHEN** the Create Text page is shown
- **THEN** its Advanced Settings panel shows Model and Seed only

## ADDED Requirements

### Requirement: Prompt bar docked at the bottom
On a create page whose content is shorter than the window, the Advanced Settings panel and the prompt bar SHALL sit at the bottom of the window. The prompt bar SHALL stay docked to the bottom of the window while the page scrolls.

#### Scenario: Few results
- **GIVEN** the window is taller than the page's content
- **WHEN** the create page is shown with no results
- **THEN** the greeting is at the top, and the Advanced Settings panel and the prompt bar are at the bottom of the window

#### Scenario: Prompt bar stays docked
- **GIVEN** Create Image shows 9 images, more than fit in the window
- **WHEN** the user scrolls up to the first row of images
- **THEN** the prompt bar is still visible at the bottom of the window


### Requirement: Boxes share one corner radius
The prompt bar, every Advanced Settings panel and every result and download card (image, audio and text) SHALL use the same corner radius (8px). Small elements inside them (seed badges, the "×" button, form fields, preset buttons and the round send button) keep their own shapes.

#### Scenario: Matching corners on a create page
- **WHEN** the Create Image page shows image cards
- **THEN** the image cards, the Advanced Settings panel and the prompt bar all have 8px rounded corners

#### Scenario: Matching corners on the Downloaded page
- **GIVEN** the user downloaded an image, an audio clip and a text answer
- **WHEN** the Downloaded page is shown
- **THEN** all three cards have 8px rounded corners
