# Spec Delta

## MODIFIED Requirements

### Requirement: Prompt submission starts a batch
The system SHALL start a new batch of 9 images when the user presses Enter in the prompt input or clicks the arrow button next to it, and the prompt text is non-empty. Each image SHALL use the current model, width and height settings and the seed assigned to its position in the batch.

#### Scenario: Enter with a prompt
- **WHEN** the user types "a red fox" and presses Enter while no batch is running
- **THEN** the result grid is cleared and a batch of 9 images for "a red fox" starts

#### Scenario: Arrow button with a prompt
- **WHEN** the user types "a red fox" and clicks the arrow button while no batch is running
- **THEN** the result grid is cleared and a batch of 9 images for "a red fox" starts

#### Scenario: Enter with empty input
- **WHEN** the user presses Enter or clicks the arrow button while the prompt input is empty
- **THEN** no batch starts and the result grid is unchanged

### Requirement: New prompt cancels the running batch
The system SHALL cancel the running batch whenever the user submits non-empty prompt text with Enter or the arrow button, including when the text is unchanged, then clear the result grid and start a new batch. Only one batch SHALL run at a time.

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
- **WHEN** the user enters "a blue whale" and clicks the arrow button
- **THEN** the "a red fox" batch stops, the grid is cleared, and a batch for "a blue whale" starts

#### Scenario: Rapid repeated Enter
- **WHEN** the user presses Enter three times in quick succession
- **THEN** only the batch from the last press continues, and the grid shows only its images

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

## ADDED Requirements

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
The system SHALL send the selected model's name to the API exactly as the model list provides it, including letter case.

#### Scenario: Model name with capital letters
- **WHEN** the user selects the model "community/MarcosFRG/phoenix-1.0" and submits a prompt
- **THEN** the image requests use the model "community/MarcosFRG/phoenix-1.0"
