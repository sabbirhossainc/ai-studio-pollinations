# app-navigation Specification

## Purpose

Defines the app's two pages, the create page and the Downloaded page, how the header switches between them, and what each page shows, including the messages shown when there is nothing to display yet.

## Requirements

### Requirement: Two pages switched from the header
The app SHALL have a create page and a Downloaded page and SHALL open on the create page. The header SHALL show "AI Studio" and two buttons, "Create Image" and "Downloaded", that switch to those pages, and SHALL highlight the button of the current page.

#### Scenario: App opens on the create page
- **WHEN** the user opens the app
- **THEN** the create page is shown and "Create Image" is highlighted

#### Scenario: Switch to the Downloaded page
- **GIVEN** the create page is shown
- **WHEN** the user clicks "Downloaded" in the header
- **THEN** the Downloaded page is shown and "Downloaded" is highlighted instead of "Create Image"

#### Scenario: Switch back
- **GIVEN** the Downloaded page is shown
- **WHEN** the user clicks "Create Image"
- **THEN** the create page is shown again

### Requirement: Create page contents
The create page SHALL show a greeting heading, the prompt bar, the Advanced Settings panel and a "Result" heading above the grid of generated images.

#### Scenario: Create page layout
- **WHEN** the create page is shown
- **THEN** it shows the greeting, the prompt bar, the Advanced Settings panel and the "Result" grid

### Requirement: Downloaded page contents
The Downloaded page SHALL show the heading "Downloaded" and the grid of downloaded images, and SHALL NOT show the prompt bar, the Advanced Settings panel or the result grid.

#### Scenario: Downloaded page layout
- **WHEN** the Downloaded page is shown
- **THEN** it shows the "Downloaded" heading and the downloaded images only

### Requirement: Empty states
When there are no generated images, the create page's result grid SHALL show "No Image Generated Yet!". When there are no downloaded images, the Downloaded page SHALL show "No Image Downloaded Yet!".

#### Scenario: Nothing generated yet
- **GIVEN** no batch has been started
- **WHEN** the create page is shown
- **THEN** the result grid shows "No Image Generated Yet!"

#### Scenario: Nothing downloaded yet
- **GIVEN** the user has no downloaded images
- **WHEN** the Downloaded page is shown
- **THEN** it shows "No Image Downloaded Yet!"

### Requirement: Switching pages keeps the session's work
Switching between the pages SHALL keep the prompt text, the settings, the current result grid and a batch in progress.

#### Scenario: Leave and return during a batch
- **GIVEN** a batch is running and the prompt bar holds "a red fox"
- **WHEN** the user opens the Downloaded page and then returns to the create page
- **THEN** the prompt bar still holds "a red fox" and the result grid shows the batch's images, including any that loaded meanwhile
