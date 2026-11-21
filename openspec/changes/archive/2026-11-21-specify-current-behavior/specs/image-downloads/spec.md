# Spec Delta

## ADDED Requirements

### Requirement: Downloading saves a file
Clicking a card's download button SHALL save that image to the user's device as a file whose name contains the prompt and the image's id, and SHALL show a notification with the image's size in bytes. The download button SHALL be available on loaded result cards and on Downloaded page cards.

#### Scenario: Download a result
- **GIVEN** a loaded result card for the prompt "a red fox" whose image is 52243 bytes
- **WHEN** the user clicks its download button
- **THEN** a file whose name contains "a red fox" and the image's id is saved, and a notification says "Downloaded! (52243 bytes)"

#### Scenario: Download again from the Downloaded page
- **GIVEN** an image is on the Downloaded page
- **WHEN** the user clicks its download button
- **THEN** the file is saved again and the Downloaded page still shows the image once

#### Scenario: No download button while loading or failed
- **WHEN** a result card is loading or shows an error
- **THEN** it has no download button
