# image-generation Specification

## Purpose

Generates a batch of AI images from a text prompt and the current settings, shows each image's progress in the result grid, and controls what happens when the user submits a new prompt while a batch is still running.

## Requirements

### Requirement: Prompt submission starts a batch
The system SHALL start a new batch of 9 images when the user presses Enter in the prompt input or clicks the arrow button next to it, the prompt text is non-empty, and the settings are submittable as the image-settings capability defines. Each image SHALL use the current model, width and height settings and the seed assigned to its position in the batch.

#### Scenario: Enter with a prompt
- **WHEN** the user types "a red fox" and presses Enter while no batch is running
- **THEN** the result grid is cleared and a batch of 9 images for "a red fox" starts

#### Scenario: Arrow button with a prompt
- **WHEN** the user types "a red fox" and clicks the arrow button while no batch is running
- **THEN** the result grid is cleared and a batch of 9 images for "a red fox" starts

#### Scenario: Enter with empty input
- **WHEN** the user presses Enter or clicks the arrow button while the prompt input is empty
- **THEN** no batch starts and the result grid is unchanged

#### Scenario: Settings not submittable
- **GIVEN** the settings are not submittable (for example, no model is selected)
- **WHEN** the user submits "a red fox"
- **THEN** no batch starts, a running batch keeps running, and the result grid is unchanged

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
The system SHALL keep a running batch going when the user changes the model, width, height, seed or aspect-ratio preset. The new settings SHALL apply to the next batch only.

#### Scenario: Width changed mid-batch
- **GIVEN** a batch is running at 1024x1024
- **WHEN** the user changes the width to 1920
- **THEN** the remaining images of the running batch are still requested at 1024x1024, and the next batch uses 1920 as its width

#### Scenario: Seed changed mid-batch
- **GIVEN** a batch is running with seed 42
- **WHEN** the user changes the Seed field to 100
- **THEN** the remaining images of the running batch still use seeds from 42, and the next batch uses seeds from 100

### Requirement: Seed field sets the batch's seeds
The Seed field SHALL accept an empty value or a whole number from 0 to 999999999. When it holds a number N, the 9 images of a batch SHALL use seeds N, N+1, …, N+8 in order. When it is empty, each batch SHALL pick one random base seed B and its images SHALL use B, B+1, …, B+8.

#### Scenario: Fixed seed
- **GIVEN** the Seed field is 42
- **WHEN** the user submits "a red fox"
- **THEN** the images are requested with seeds 42, 43, 44, 45, 46, 47, 48, 49 and 50, in that order

#### Scenario: Same seed reproduces the batch
- **GIVEN** the Seed field is 42 and the model, width and height are unchanged
- **WHEN** the user submits "a red fox" twice
- **THEN** both batches request the same 9 seeds in the same order

#### Scenario: Empty seed
- **GIVEN** the Seed field is empty
- **WHEN** the user submits a prompt
- **THEN** the 9 images use 9 consecutive seeds starting from a randomly chosen base

#### Scenario: Invalid seed input
- **WHEN** the user types a minus sign, a decimal point, a letter, or a 10th digit into the Seed field
- **THEN** the field does not keep that character and the seed setting remains a valid whole number or empty

### Requirement: Cards show their seed
Each result card SHALL show the seed its image was requested with, while it is loading, after it loads, and after it fails.

#### Scenario: Reuse a card's seed
- **GIVEN** a batch generated with an empty Seed field, whose first card shows "Seed 734210"
- **WHEN** the user types 734210 into the Seed field and submits the same prompt with the same settings
- **THEN** the new batch's cards show seeds 734210 to 734218 in order

### Requirement: Model names are sent unchanged
The system SHALL send the selected model's name to the API exactly as the model list provides it, including letter case. The model dropdown SHALL label each model with its title from the model list, or with its name when it has no title.

#### Scenario: Model name with capital letters
- **WHEN** the user selects the model "community/MarcosFRG/phoenix-1.0" and submits a prompt
- **THEN** the image requests use the model "community/MarcosFRG/phoenix-1.0"

#### Scenario: Dropdown shows titles
- **GIVEN** the model list contains "tongyi-mai/z-image-turbo" with the title "Z-Image Turbo"
- **WHEN** the user opens the model dropdown
- **THEN** that model is listed as "Z-Image Turbo"

#### Scenario: Title shown, name sent
- **WHEN** the user selects "Leonardo Phoenix 1.0" in the dropdown and submits a prompt
- **THEN** the image requests use the model "community/MarcosFRG/phoenix-1.0"

#### Scenario: Model without a title
- **GIVEN** a model in the list has no title
- **WHEN** the user opens the model dropdown
- **THEN** that model is listed by its name
