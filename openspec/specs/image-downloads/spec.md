# image-downloads Specification

## Purpose

Keeps the images a user downloads on the Downloaded page across page reloads, lets the user remove them, and defines what happens when the browser cannot store them.

## Requirements

### Requirement: Downloads survive a reload
When the user downloads an image, the system SHALL keep a copy of that image with its seed in the browser, and SHALL show every kept image on the Downloaded page after the page is reloaded, in the order they were downloaded, without requesting them from the image API again.

#### Scenario: Reload after downloading
- **GIVEN** the user downloaded two images, first seed 42 and then seed 43
- **WHEN** the user reloads the page and opens the Downloaded page
- **THEN** both images are shown, seed 42 first and then seed 43, each with its seed label

#### Scenario: No API requests for kept images
- **GIVEN** the user has downloaded images
- **WHEN** the page is reloaded and the Downloaded page is opened
- **THEN** no image request is sent to the image API

### Requirement: Each image is kept once
The system SHALL keep at most one entry per generated image. Downloading an image that is already on the Downloaded page SHALL save the file again without adding a second entry.

#### Scenario: Download the same image twice
- **WHEN** the user downloads the same result card twice
- **THEN** two files are saved and the Downloaded page shows that image once

### Requirement: Downloads made while saved ones load are kept
The system SHALL show both the kept images and any image the user downloads before the kept images have finished loading at startup.

#### Scenario: Download right after a reload
- **GIVEN** one image is kept from an earlier session
- **WHEN** the user downloads a new image before the kept images have finished loading
- **THEN** the Downloaded page shows both images

### Requirement: Remove a download
Each card on the Downloaded page SHALL have a remove button. Removing SHALL take the image off the Downloaded page, delete the app's kept copy so it stays removed after a reload, and show a notification. Result cards on the create page SHALL NOT have a remove button.

#### Scenario: Remove and reload
- **GIVEN** the Downloaded page shows images with seeds 42 and 43
- **WHEN** the user removes the image with seed 42 and reloads the page
- **THEN** the Downloaded page shows only the image with seed 43

#### Scenario: No remove button on results
- **WHEN** the user views the result grid on the create page
- **THEN** no card has a remove button

### Requirement: Storage unavailable
If the browser cannot keep an image, the system SHALL still save the downloaded file, SHALL show the image on the Downloaded page for the current session, and SHALL tell the user that it will not be kept after a reload.

#### Scenario: Storage blocked
- **GIVEN** the browser blocks the app's storage
- **WHEN** the user downloads an image
- **THEN** the file is saved, the image appears on the Downloaded page, and a notification says it will not be kept after a reload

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
