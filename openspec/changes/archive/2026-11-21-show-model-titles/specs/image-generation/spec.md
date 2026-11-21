# Spec Delta

## MODIFIED Requirements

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
