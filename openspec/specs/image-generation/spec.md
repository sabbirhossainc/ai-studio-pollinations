# image-generation Specification

## Purpose

Generates a batch of AI images from a text prompt and the current settings, shows each image's progress in the result grid, and controls what happens when the user submits a new prompt while a batch is still running.

## Requirements

### Requirement: Prompt submission starts a batch
The system SHALL start a new batch of 9 images when the user presses Enter in the prompt input with non-empty text. Each image SHALL use the current model, width and height settings and a different random seed.

#### Scenario: Enter with a prompt
- **WHEN** the user types "a red fox" and presses Enter while no batch is running
- **THEN** the result grid is cleared and a batch of 9 images for "a red fox" starts

#### Scenario: Enter with empty input
- **WHEN** the user presses Enter while the prompt input is empty
- **THEN** no batch starts and the result grid is unchanged

### Requirement: Images appear one at a time
The system SHALL request the images of a batch one after another, adding a loading card to the result grid for each image when its request starts and replacing it with the image or an error when the request ends.

#### Scenario: Image loads
- **WHEN** an image request in the current batch succeeds
- **THEN** its loading card is replaced with the image and a success notification is shown

#### Scenario: Image request fails
- **WHEN** an image request in the current batch returns an error response
- **THEN** its loading card is replaced with an error card and the batch continues with the next image

### Requirement: Image requests time out
The system SHALL abort an image request that has not finished within the configured timeout (`VITE_POLLINATIONS_TIMEOUT_INTERVAL`, in milliseconds), show "Unable to load!" on that image's card, and continue with the next image.

#### Scenario: Slow image
- **GIVEN** the timeout is configured as 15000 ms
- **WHEN** an image request has not finished after 15000 ms
- **THEN** the request is aborted, the card shows "Unable to load!", and the next image is requested

### Requirement: New prompt cancels the running batch
The system SHALL cancel the running batch whenever the user presses Enter with non-empty text, including when the text is unchanged, then clear the result grid and start a new batch. Only one batch SHALL run at a time.

#### Scenario: New prompt mid-batch
- **GIVEN** a batch for "a red fox" has loaded 3 of 9 images
- **WHEN** the user enters "a blue whale" and presses Enter
- **THEN** the "a red fox" batch stops, the grid is cleared, and a batch of 9 images for "a blue whale" starts

#### Scenario: Same prompt resubmitted
- **GIVEN** a batch for "a red fox" is running
- **WHEN** the user presses Enter again without changing the text
- **THEN** the running batch stops, the grid is cleared, and a new batch for "a red fox" starts with new seeds

#### Scenario: Rapid repeated Enter
- **WHEN** the user presses Enter three times in quick succession
- **THEN** only the batch from the last press continues, and the grid shows only its images

### Requirement: Cancelled batches have no visible effect
After a batch is cancelled, the system SHALL NOT add, update or remove cards in the result grid on its behalf, SHALL NOT show notifications for it, and SHALL NOT show an error for the request it interrupted.

#### Scenario: Request finishes after cancel
- **GIVEN** a batch was cancelled while one of its image requests was in flight
- **WHEN** that request finishes or is aborted
- **THEN** the result grid and notifications are unaffected

#### Scenario: Cancel during the wait between images
- **GIVEN** a batch is waiting before requesting its next image
- **WHEN** the batch is cancelled
- **THEN** it requests no further images

### Requirement: Downloaded images survive cancellation
The system SHALL keep every image the user has downloaded viewable on the Downloaded page after the batch it came from is cancelled. Images from a cancelled batch that were not downloaded SHALL be released from memory.

#### Scenario: Download, then new prompt
- **GIVEN** the user downloaded the second image of a running batch
- **WHEN** the user submits a new prompt
- **THEN** the downloaded image still displays on the Downloaded page

### Requirement: Settings changes do not cancel a batch
The system SHALL keep a running batch going when the user changes the model, width, height or aspect-ratio preset. The new settings SHALL apply to the next batch only.

#### Scenario: Width changed mid-batch
- **GIVEN** a batch is running at 1024x1024
- **WHEN** the user changes the width to 1920
- **THEN** the remaining images of the running batch are still requested at 1024x1024, and the next batch uses 1920 as its width
