# Spec Delta

## MODIFIED Requirements

### Requirement: Model list failure
If the model list cannot be loaded, the system SHALL show an error notification with the failure message when the load fails, SHALL NOT show it again on later re-renders of the page, and SHALL leave the model dropdown without options.

#### Scenario: Model list request fails
- **WHEN** the model list request returns an error response
- **THEN** an error notification says "Failed to fetch models data!" and the model dropdown has no options

#### Scenario: No repeat after the notification closes
- **GIVEN** the model list failed and its notification has closed
- **WHEN** the user types a new width
- **THEN** no new model-list notification appears

## ADDED Requirements

### Requirement: Submitting needs a model
The settings SHALL count as submittable only when a model is selected. If the user submits a non-empty prompt while no model is selected, the system SHALL show the notification "No model available. The model list didn't load, so reload the page to try again." and SHALL leave the result grid and any running batch unchanged.

#### Scenario: Submit after the model list failed
- **GIVEN** the model list failed to load and the result grid shows images from an earlier batch
- **WHEN** the user types "a red fox" and presses Enter
- **THEN** the "No model available" notification appears and the result grid still shows the earlier images
