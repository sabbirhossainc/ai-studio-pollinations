# image-downloads Specification

## Purpose

Keeps the images, audio clips and text answers a user downloads on the Downloaded page across page reloads, defines their file names, lets the user remove them, and defines what happens when the browser cannot store them.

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
Each card on the Downloaded page SHALL have a remove button. Removing SHALL take the image off the Downloaded page, delete the app's kept copy so it stays removed after a reload, and show a notification. Result cards on the create pages SHALL NOT have a remove button.

#### Scenario: Remove and reload
- **GIVEN** the Downloaded page shows images with seeds 42 and 43
- **WHEN** the user removes the image with seed 42 and reloads the page
- **THEN** the Downloaded page shows only the image with seed 43

#### Scenario: No remove button on results
- **WHEN** the user views the result grid on any create page
- **THEN** no card has a remove button

#### Scenario: Remove an audio clip or text answer
- **GIVEN** the Downloaded page shows an audio clip and a text answer
- **WHEN** the user removes the audio clip and reloads the page
- **THEN** the Downloaded page shows only the text answer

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

### Requirement: Audio clips and text answers can be downloaded
Loaded audio and text result cards SHALL have a download button that saves the item as a file and adds it to the Downloaded page, with the same notification, one-entry-per-item and storage-unavailable behaviour as images. A text file SHALL contain the answer exactly as shown, encoded as UTF-8.

#### Scenario: Download a text answer
- **GIVEN** a loaded text card whose answer is 120 bytes in UTF-8
- **WHEN** the user clicks its download button
- **THEN** a file containing the answer is saved, a notification says "Downloaded! (120 bytes)", and the answer appears on the Downloaded page

#### Scenario: Download the same clip twice
- **WHEN** the user downloads the same audio card twice
- **THEN** two files are saved and the Downloaded page shows that clip once

### Requirement: Audio and text file names
A downloaded audio or text file's name SHALL contain the prompt and the item's id. An audio file SHALL end with the extension for its type: `.mp3` for MPEG audio, `.wav` for WAV, `.ogg` for Ogg, `.opus` for Opus, `.aac` for AAC and `.flac` for FLAC, or `.mp3` when the type is unknown. A text file SHALL end with `.txt`.

#### Scenario: MP3 clip
- **GIVEN** a loaded audio card whose clip is MPEG audio
- **WHEN** the user downloads it
- **THEN** the saved file's name contains the prompt and the clip's id and ends with ".mp3"

#### Scenario: Unknown audio type
- **GIVEN** an audio clip whose type is missing or not one of the listed types
- **WHEN** the user downloads it
- **THEN** the saved file's name ends with ".mp3"

#### Scenario: Text answer
- **WHEN** the user downloads a text answer
- **THEN** the saved file's name ends with ".txt"

### Requirement: Downloaded audio and text are kept and shown by kind
The system SHALL keep downloaded audio clips and text answers across reloads like images, without requesting them from the API again. On the Downloaded page, an audio clip SHALL be shown with its player, seed and voice, and a text answer with its scrollable plain text and seed. Each SHALL have download and remove buttons, and downloading it again SHALL use the same file extension as before the reload. Items downloaded before this change SHALL still be shown as images.

#### Scenario: Reload after downloading a clip
- **GIVEN** the user downloaded an audio clip with seed 42 spoken by "nova"
- **WHEN** the user reloads the page and opens the Downloaded page
- **THEN** the clip is shown with a working player, "Seed 42" and the voice "nova", and no audio request is sent to the API

#### Scenario: Reload after downloading a text answer
- **GIVEN** the user downloaded a text answer
- **WHEN** the user reloads the page and downloads it again from the Downloaded page
- **THEN** the card shows the same answer and the saved file's name ends with ".txt"

#### Scenario: Images kept before the change
- **GIVEN** images were downloaded before audio and text generation existed
- **WHEN** the user opens the Downloaded page
- **THEN** those images are shown as images, in their download order
