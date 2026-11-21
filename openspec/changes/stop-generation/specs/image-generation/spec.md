# Spec Delta

## ADDED Requirements

### Requirement: User can stop the running batch
While a batch is running, the system SHALL show a Stop button in place of the arrow button. Clicking it SHALL end the batch: no further images are requested, the card still loading is removed, cards that already loaded or failed stay on the grid and remain downloadable, and no notification is shown. After the stop, the stopped batch SHALL NOT change the grid or show notifications.

#### Scenario: Stop mid-batch
- **GIVEN** a batch for "a red fox" has loaded 3 of 9 images and the 4th is loading
- **WHEN** the user clicks the Stop button
- **THEN** the grid shows the 3 loaded images, the 4th card is removed, no further images are requested, and no notification is shown

#### Scenario: Stop during the wait between images
- **GIVEN** a batch has loaded 2 images and is waiting before requesting the 3rd
- **WHEN** the user clicks the Stop button
- **THEN** the grid keeps the 2 images and no further images are requested

#### Scenario: Failed cards are kept
- **GIVEN** a batch has one loaded image and one error card
- **WHEN** the user clicks the Stop button
- **THEN** both cards stay on the grid

#### Scenario: Download after stop
- **GIVEN** the user stopped a batch after 3 images loaded
- **WHEN** the user downloads one of those images
- **THEN** the image downloads and appears on the Downloaded page

#### Scenario: New prompt after stop
- **GIVEN** the user stopped a batch after 3 images loaded
- **WHEN** the user submits a prompt
- **THEN** the grid is cleared and a new batch of 9 images starts

### Requirement: Button shows whether a batch is running
The button next to the prompt input SHALL show the arrow when no batch is running and the Stop button while a batch is running. It SHALL return to the arrow when the batch ends, whether it was stopped or requested all 9 images. The Stop button SHALL have the accessible name "Stop generating".

#### Scenario: Batch starts
- **WHEN** the user submits "a red fox" and a batch starts
- **THEN** the arrow button is replaced by the Stop button

#### Scenario: Batch finishes
- **GIVEN** a batch is running
- **WHEN** its 9th image request ends, with an image or an error
- **THEN** the Stop button is replaced by the arrow button

#### Scenario: Batch stopped
- **WHEN** the user clicks the Stop button
- **THEN** the arrow button is shown again

#### Scenario: Settings not submittable
- **GIVEN** no model is selected
- **WHEN** the user submits "a red fox"
- **THEN** no batch starts and the arrow button stays shown

## MODIFIED Requirements

### Requirement: New prompt cancels the running batch
The system SHALL cancel the running batch whenever the user submits non-empty prompt text with Enter, including when the text is unchanged, then clear the result grid and start a new batch. Clicking the button next to the prompt input while a batch is running SHALL stop the batch instead (see "User can stop the running batch"). Only one batch SHALL run at a time.

#### Scenario: New prompt mid-batch
- **GIVEN** a batch for "a red fox" has loaded 3 of 9 images
- **WHEN** the user enters "a blue whale" and presses Enter
- **THEN** the "a red fox" batch stops, the grid is cleared, and a batch of 9 images for "a blue whale" starts

#### Scenario: Same prompt resubmitted
- **GIVEN** a batch for "a red fox" is running and the Seed field is empty
- **WHEN** the user presses Enter again without changing the text
- **THEN** the running batch stops, the grid is cleared, and a new batch for "a red fox" starts with a new random base seed

#### Scenario: Arrow button mid-batch
- **GIVEN** a batch for "a red fox" is running
- **WHEN** the user enters "a blue whale" and clicks the button next to the prompt input
- **THEN** the "a red fox" batch stops, its loaded images stay on the grid, and no new batch starts

#### Scenario: Rapid repeated Enter
- **WHEN** the user presses Enter three times in quick succession
- **THEN** only the batch from the last press continues, and the grid shows only its images
