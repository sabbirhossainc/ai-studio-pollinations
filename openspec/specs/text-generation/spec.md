# text-generation Specification

## Purpose

Defines the Create Text page: choosing a free text model and a seed, sending the prompt to it to get one answer, showing it as plain text on a single full-width result card, and stopping or restarting a batch.

## Requirements

### Requirement: Text model list loads on start
The system SHALL request the list of text models when the app starts. The Model dropdown SHALL list only models in the text category that need no paid balance, labelled with their title or, without one, their name, and SHALL send the selected model's name unchanged. While the list loads, the dropdown SHALL show "Fetching models...". When it arrives, the most cost-effective model SHALL be selected (see "Default model is the most cost-effective")

#### Scenario: Text models listed
- **GIVEN** the text model list contains "openai/gpt-5.4-nano" (text, free, title "GPT-5.4 Nano"), a paid text model and a free model in the "decision" category
- **WHEN** the list arrives
- **THEN** the Model dropdown lists "GPT-5.4 Nano" and not the other two, and "GPT-5.4 Nano" is selected

#### Scenario: Models loading
- **GIVEN** the text model list has been requested and has not arrived yet
- **WHEN** the user opens the Create Text page
- **THEN** the Model dropdown shows "Fetching models..."

### Requirement: Default model is the most cost-effective
When the model list arrives, the most cost-effective model SHALL be selected: the one with the lowest listed price among models not marked as community models, preferring healthy ones, with list order breaking ties, or the first model when none has a price. A text model's price is its listed prompt price plus completion price per token; a model without a completion price has none. The dropdown SHALL still list every model in the list's order.

#### Scenario: Cheapest text model is the default
- **GIVEN** "GPT-5.4 Nano" is listed first at 0.00000015 + 0.0000009375 per token and "Nemotron 3.5 Lightning" later at 0.000000045 + 0.000000165, both healthy
- **WHEN** the list arrives
- **THEN** "Nemotron 3.5 Lightning" is selected

### Requirement: Text model list failure
If the text model list cannot be loaded, the system SHALL show one error notification with the failure message when the load fails, SHALL NOT show it again on later re-renders, and SHALL leave the Model dropdown without options. A failure of the image or audio model list SHALL NOT affect the Create Text page.

#### Scenario: Text model list request fails
- **WHEN** the text model list request returns an error response
- **THEN** one error notification says "Failed to fetch text models!" and the Model dropdown has no options

### Requirement: Prompt submission starts a text batch
On the Create Text page, pressing Enter in the prompt input or clicking the arrow button with non-empty text SHALL clear the page's results and request one answer to that prompt from the selected model. With no model selected, the system SHALL show "No model available. The model list didn't load, so reload the page to try again." and change nothing on the page.

#### Scenario: Submit a prompt
- **WHEN** the user types "Write a caption for a red fox photo" on the Create Text page and presses Enter while no batch is running
- **THEN** the page's results are cleared and one answer to that prompt is requested

#### Scenario: Empty input
- **WHEN** the user presses Enter or clicks the arrow button while the prompt input is empty
- **THEN** no batch starts and the results are unchanged

#### Scenario: No model selected
- **GIVEN** the text model list failed to load
- **WHEN** the user submits a prompt
- **THEN** the "No model available…" notification is shown, no batch starts and the results are unchanged

### Requirement: One answer per prompt
Each submission SHALL make exactly one answer request and show one result card. The system SHALL add a loading card when the request starts and replace it with the answer or an error when it ends. A request that has not finished within the configured timeout SHALL be aborted and its card SHALL show "Unable to load!". A request that fails SHALL show the API's error message on its card. The batch SHALL then end.

#### Scenario: Answer loads
- **WHEN** the answer request succeeds
- **THEN** its loading card is replaced with the answer, a success notification is shown, and no further request is made

#### Scenario: Answer request fails
- **WHEN** an answer request returns an error response whose message is "A valid API key is required."
- **THEN** its card shows "A valid API key is required." and the batch ends

#### Scenario: Slow answer
- **GIVEN** the timeout is configured as 15000 ms
- **WHEN** an answer request has not finished after 15000 ms
- **THEN** the request is aborted, the card shows "Unable to load!", and the batch ends

### Requirement: Seed field sets the answer's seed
The Create Text page SHALL have its own Seed field. It SHALL accept an empty value or a whole number from 0 to 999999999, and other input SHALL be ignored. When it holds N, the answer SHALL be requested with seed N. When it is empty, each submission SHALL pick one random seed. The card SHALL show its seed while loading, after loading and after failing.

#### Scenario: Fixed seed
- **GIVEN** the Create Text page's Seed field is 7
- **WHEN** the user submits a prompt
- **THEN** the answer is requested with seed 7 and its card shows "Seed 7"

#### Scenario: Seed fields are separate
- **GIVEN** the Create Image page's Seed field is 42
- **WHEN** the user opens the Create Text page
- **THEN** its Seed field keeps its own value and the image page's seed is not used for text requests

### Requirement: Text result cards show the answer as plain text
A loaded text card SHALL show the full answer as plain text with its line breaks kept, growing with the answer up to a maximum height and scrolling inside the card beyond it. Markup in an answer, such as HTML tags, SHALL be shown as written and SHALL NOT be rendered or run. The card SHALL show its seed and a download button. Loading and failed cards SHALL have no download button.

#### Scenario: Long answer
- **GIVEN** an answer is longer than the card's maximum height
- **WHEN** it loads
- **THEN** the whole answer can be read by scrolling inside the card, and the other cards keep their place

#### Scenario: Answer contains HTML
- **WHEN** an answer contains `<img src=x onerror=alert(1)>`
- **THEN** the card shows that text literally and no script runs

### Requirement: Text cards are full width
The text result SHALL be one card as wide as the results area. On the Downloaded page, each text card SHALL take a full row, so kept answers are stacked one below another.

#### Scenario: One full-width card
- **WHEN** an answer loads on the Create Text page
- **THEN** the results show that one card, as wide as the results area

#### Scenario: Kept answers stacked
- **GIVEN** the user downloaded two text answers
- **WHEN** the Downloaded page is shown
- **THEN** each answer takes a full row, one below the other

### Requirement: Stop and restart a text batch
While a text batch runs, the button next to the prompt input SHALL be the Stop button (accessible name "Stop generating"). Clicking it SHALL end the batch, remove the loading card, keep loaded and failed cards, and show no notification. Pressing Enter with non-empty text while a batch runs SHALL cancel it, clear the results and start a new batch. The button SHALL return to the arrow when the batch ends.

#### Scenario: Stop mid-batch
- **GIVEN** an answer is loading
- **WHEN** the user clicks the Stop button
- **THEN** the loading card is removed, no answer is shown or notified, and the arrow button is shown

#### Scenario: Enter mid-batch
- **GIVEN** a text batch is running
- **WHEN** the user presses Enter with a new prompt
- **THEN** the running request is cancelled, the results are cleared, and one answer for the new prompt is requested

### Requirement: Cancelled text batches have no visible effect
After a text batch is stopped or replaced, the system SHALL NOT add, update or remove cards on its behalf, SHALL NOT show notifications for it, and SHALL NOT show an error for the request it interrupted.

#### Scenario: Request finishes after cancel
- **GIVEN** a text batch was replaced while an answer request was in flight
- **WHEN** that request finishes or is aborted
- **THEN** the results and notifications are unaffected

### Requirement: Settings changes do not cancel a text batch
Changing the model or seed while a text batch runs SHALL NOT stop it. The new settings SHALL apply to the next batch only.

#### Scenario: Model changed mid-batch
- **GIVEN** an answer is loading from "GPT-5.4 Nano"
- **WHEN** the user selects another model
- **THEN** the loading answer still comes from "GPT-5.4 Nano", and the next prompt uses the new model
