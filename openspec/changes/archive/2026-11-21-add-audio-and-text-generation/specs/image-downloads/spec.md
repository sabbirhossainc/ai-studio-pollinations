# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
