# Spec Delta

## MODIFIED Requirements

### Requirement: New prompt cancels the running batch
The system SHALL cancel the running batch whenever the user submits non-empty prompt text with Enter, including the same text again (recalled from the prompt history after the bar was cleared), then clear the result grid and start a new batch. Clicking the button next to the prompt input while a batch is running SHALL stop the batch instead (see "User can stop the running batch"). Only one batch SHALL run at a time.

#### Scenario: New prompt mid-batch
- **GIVEN** a batch for "a red fox" has loaded 3 of 9 images
- **WHEN** the user enters "a blue whale" and presses Enter
- **THEN** the "a red fox" batch stops, the grid is cleared, and a batch of 9 images for "a blue whale" starts

#### Scenario: Same prompt resubmitted
- **GIVEN** a batch for "a red fox" is running, the prompt bar is empty and the Seed field is empty
- **WHEN** the user presses ArrowUp to recall "a red fox" and presses Enter
- **THEN** the running batch stops, the grid is cleared, and a new batch for "a red fox" starts with a new random base seed

#### Scenario: Arrow button mid-batch
- **GIVEN** a batch for "a red fox" is running
- **WHEN** the user enters "a blue whale" and clicks the button next to the prompt input
- **THEN** the "a red fox" batch stops, its loaded images stay on the grid, and no new batch starts

#### Scenario: Rapid repeated Enter
- **WHEN** the user types "a red fox" and presses Enter three times in quick succession
- **THEN** only the first press starts a batch, the later presses find the prompt bar empty and do nothing, and the grid shows only that batch's images
