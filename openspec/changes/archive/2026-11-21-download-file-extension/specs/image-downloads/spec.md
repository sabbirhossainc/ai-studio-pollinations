# Spec Delta

## MODIFIED Requirements

### Requirement: Downloading saves a file
Clicking a card's download button SHALL save that image to the user's device as a file whose name contains the prompt and the image's id and ends with the extension for the image's type: `.jpg` for JPEG, `.png` for PNG, `.svg` for SVG and `.webp` for WebP, or `.png` when the type is unknown. It SHALL show a notification with the image's size in bytes. The download button SHALL be available on loaded result cards and on Downloaded page cards.

#### Scenario: Download a result
- **GIVEN** a loaded result card for the prompt "a red fox" whose image is 52243 bytes
- **WHEN** the user clicks its download button
- **THEN** a file whose name contains "a red fox" and the image's id is saved, and a notification says "Downloaded! (52243 bytes)"

#### Scenario: JPEG image
- **GIVEN** a loaded result card whose image is a JPEG
- **WHEN** the user clicks its download button
- **THEN** the saved file's name ends with ".jpg"

#### Scenario: PNG and SVG images
- **WHEN** the user downloads a PNG image and an SVG image
- **THEN** their file names end with ".png" and ".svg"

#### Scenario: Unknown type
- **GIVEN** an image whose type is missing or not one of JPEG, PNG, SVG or WebP
- **WHEN** the user downloads it
- **THEN** the saved file's name ends with ".png"

#### Scenario: Kept image after a reload
- **GIVEN** a JPEG image was downloaded and the page was reloaded
- **WHEN** the user downloads it again from the Downloaded page
- **THEN** the saved file's name ends with ".jpg"

#### Scenario: Download again from the Downloaded page
- **GIVEN** an image is on the Downloaded page
- **WHEN** the user clicks its download button
- **THEN** the file is saved again and the Downloaded page still shows the image once

#### Scenario: No download button while loading or failed
- **WHEN** a result card is loading or shows an error
- **THEN** it has no download button
