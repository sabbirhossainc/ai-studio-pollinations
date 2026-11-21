# app-navigation Specification

## Purpose

Defines the app's pages (the Create Image, Create Audio and Create Text pages and the Downloaded page), how the header switches between them, what each page shows, including the messages shown when there is nothing to display yet, and how each create page keeps its own work.

## Requirements

### Requirement: Pages switched from the header
The app SHALL have three create pages (Create Image, Create Audio and Create Text) and a Downloaded page, and SHALL open on the Create Image page. The header SHALL show "AI Studio" and four buttons, in this order: "Create Image", "Create Audio", "Create Text" and "Downloaded". Each button SHALL switch to its page, and the header SHALL highlight the button of the current page.

#### Scenario: App opens on the create page
- **WHEN** the user opens the app
- **THEN** the Create Image page is shown and "Create Image" is highlighted

#### Scenario: Header buttons
- **WHEN** the user looks at the header
- **THEN** it shows "Create Image", "Create Audio", "Create Text" and "Downloaded", in that order

#### Scenario: Switch to the Downloaded page
- **GIVEN** the create page is shown
- **WHEN** the user clicks "Downloaded" in the header
- **THEN** the Downloaded page is shown and "Downloaded" is highlighted instead of "Create Image"

#### Scenario: Switch to the audio and text pages
- **WHEN** the user clicks "Create Audio", and then "Create Text"
- **THEN** the Create Audio page is shown with "Create Audio" highlighted, and then the Create Text page is shown with "Create Text" highlighted

#### Scenario: Switch back
- **GIVEN** the Downloaded page is shown
- **WHEN** the user clicks "Create Image"
- **THEN** the create page is shown again

### Requirement: Create page contents
Each create page SHALL show the greeting heading, the prompt bar, its own Advanced Settings panel and a "Result" heading above the grid of its results. The Create Image panel SHALL have Model, Seed, Width, Height and the aspect-ratio presets. The Create Audio panel SHALL have Model, Voice and Seed. The Create Text panel SHALL have Model and Seed.

#### Scenario: Create page layout
- **WHEN** the create page is shown
- **THEN** it shows the greeting, the prompt bar, the Advanced Settings panel and the "Result" grid

#### Scenario: Audio page settings
- **WHEN** the Create Audio page is shown
- **THEN** its Advanced Settings panel shows Model, Voice and Seed, and no Width, Height or aspect-ratio presets

#### Scenario: Text page settings
- **WHEN** the Create Text page is shown
- **THEN** its Advanced Settings panel shows Model and Seed only

### Requirement: Downloaded page contents
The Downloaded page SHALL show the heading "Downloaded" and one grid of every downloaded item (images, audio clips and text answers together), and SHALL NOT show the prompt bar, an Advanced Settings panel or a result grid.

#### Scenario: Downloaded page layout
- **WHEN** the Downloaded page is shown
- **THEN** it shows the "Downloaded" heading and the downloaded items only

#### Scenario: Mixed downloads
- **GIVEN** the user downloaded an image, then an audio clip, then a text answer
- **WHEN** the Downloaded page is shown
- **THEN** the grid shows the image, the clip and the answer, in that order

### Requirement: Empty states
When a create page has no results, its result grid SHALL show "No Image Generated Yet!" on Create Image, "No Audio Generated Yet!" on Create Audio and "No Text Generated Yet!" on Create Text. When nothing has been downloaded, the Downloaded page SHALL show "Nothing Downloaded Yet!".

#### Scenario: Nothing generated yet
- **GIVEN** no batch has been started
- **WHEN** the create page is shown
- **THEN** the result grid shows "No Image Generated Yet!"

#### Scenario: Nothing generated yet on audio and text
- **GIVEN** no audio or text batch has been started
- **WHEN** the Create Audio page and then the Create Text page are shown
- **THEN** their result grids show "No Audio Generated Yet!" and "No Text Generated Yet!"

#### Scenario: Nothing downloaded yet
- **GIVEN** the user has nothing downloaded
- **WHEN** the Downloaded page is shown
- **THEN** it shows "Nothing Downloaded Yet!"

### Requirement: Switching pages keeps the session's work
Switching between pages SHALL keep each create page's prompt text, settings, result grid and batch in progress.

#### Scenario: Leave and return during a batch
- **GIVEN** a batch is running and the prompt bar holds "a red fox"
- **WHEN** the user opens the Downloaded page and then returns to the create page
- **THEN** the prompt bar still holds "a red fox" and the result grid shows the batch's images, including any that loaded meanwhile

#### Scenario: Each page keeps its own prompt
- **GIVEN** the Create Image prompt bar holds "a red fox" and the Create Audio prompt bar holds "Hello there"
- **WHEN** the user switches from Create Image to Create Audio and back
- **THEN** Create Audio shows "Hello there" and Create Image shows "a red fox"

### Requirement: Current page is kept in the URL
The URL SHALL name the current page: no `page` parameter for Create Image, and `?page=audio`, `?page=text` or `?page=download` for the others. Opening or reloading a URL SHALL show its page from the first render. Switching pages SHALL update the URL and add a history entry, so Back and Forward return to earlier pages. An unknown `page` value SHALL open Create Image and correct the URL.

#### Scenario: Reload keeps the page
- **GIVEN** the Create Text page is shown
- **WHEN** the user reloads the page
- **THEN** the URL still ends with `?page=text` and the Create Text page is shown, without showing Create Image first

#### Scenario: URL follows the header
- **WHEN** the user clicks "Create Audio" and then "Create Image"
- **THEN** the URL ends with `?page=audio` and then has no `page` parameter

#### Scenario: Back button
- **GIVEN** the user went from Create Image to Create Audio to Downloaded
- **WHEN** the user presses Back twice
- **THEN** Create Audio and then Create Image are shown, with matching URLs

#### Scenario: Unknown page
- **WHEN** the user opens `/?page=junk`
- **THEN** Create Image is shown and the `page` parameter is removed from the URL

### Requirement: Create pages work independently
Starting, stopping or restarting a batch on one create page SHALL NOT start, stop, clear or change the batch or results of another create page, and a batch SHALL keep running while the user is on another page.

#### Scenario: Image batch keeps running during an audio batch
- **GIVEN** an image batch is running on Create Image
- **WHEN** the user opens Create Audio and submits "Hello there"
- **THEN** an audio batch starts, and on returning to Create Image the image batch is still running with all its loaded images

#### Scenario: Stop on one page only
- **GIVEN** an image batch and a text batch are both running
- **WHEN** the user clicks Stop on the Create Text page
- **THEN** the text batch stops and the image batch keeps running
