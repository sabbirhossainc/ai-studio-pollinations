# Spec Delta

## MODIFIED Requirements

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
