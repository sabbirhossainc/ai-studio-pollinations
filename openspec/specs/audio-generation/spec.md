# audio-generation Specification

## Purpose

Defines the Create Audio page: choosing a free speech model, its voice and a seed, turning the prompt text into one spoken clip, playing it on a single full-width result card, and stopping or restarting a request.

## Requirements

### Requirement: Speech model list loads on start
The system SHALL request the list of audio models when the app starts. The Model dropdown SHALL list only models that turn text into audio and need no paid balance, labelled with their title or, without one, their name. While the list loads, the dropdown SHALL show "Fetching models...". When it arrives, the most cost-effective model SHALL be selected (see "Default model is the most cost-effective")

#### Scenario: Speech models listed
- **GIVEN** the audio model list contains "openai/tts-1" (free, text to audio), "openai/whisper-large-v3" (free, audio to text) and "elevenlabs/music-v2" (paid)
- **WHEN** the list arrives
- **THEN** the Model dropdown lists "TTS-1" only, and it is selected

#### Scenario: Models loading
- **GIVEN** the audio model list has been requested and has not arrived yet
- **WHEN** the user opens the Create Audio page
- **THEN** the Model dropdown shows "Fetching models..."

### Requirement: Default model is the most cost-effective
When the model list arrives, the most cost-effective model SHALL be selected: the one with the lowest listed price among models not marked as community models, preferring healthy ones, with list order breaking ties, or the first model when none has a price. A speech model's price is its listed price per audio token. The dropdown SHALL still list every model in the list's order.

#### Scenario: Cheapest speech model is the default
- **GIVEN** the speech models are TTS-1 (0.000015 per audio token), MAI-Voice-2.1 (0.0000165), MAI-Voice-2.1 Flash (0.00001125) and TTS-1 HD (0.0000363), all healthy
- **WHEN** the list arrives
- **THEN** "MAI-Voice-2.1 Flash" is selected

### Requirement: Speech model list failure
If the audio model list cannot be loaded, the system SHALL show one error notification with the failure message when the load fails, SHALL NOT show it again on later re-renders, and SHALL leave the Model and Voice dropdowns without options. A failure of the image or text model list SHALL NOT affect the Create Audio page.

#### Scenario: Audio model list request fails
- **WHEN** the audio model list request returns an error response
- **THEN** one error notification says "Failed to fetch audio models!" and the Model and Voice dropdowns have no options

#### Scenario: Other lists unaffected
- **GIVEN** the image model list failed to load
- **WHEN** the audio model list loads
- **THEN** the Create Audio page's Model dropdown lists the speech models

### Requirement: Voice follows the selected model
The Voice dropdown SHALL list the voices of the selected model, in the order the model list gives them, and SHALL select the model's default voice: its first US English voice (a name starting with "en-US-") when it has one, otherwise its first voice. When the user selects another model, the Voice dropdown SHALL list that model's voices and select its default voice. When the selected model has no voices, the dropdown SHALL be empty and requests SHALL be sent without a voice.

#### Scenario: Default voice
- **GIVEN** "TTS-1" is selected and its voices are alloy, echo, fable, onyx, nova and shimmer
- **WHEN** the user opens the Voice dropdown
- **THEN** it lists those 6 voices and "alloy" is selected

#### Scenario: Model change resets the voice
- **GIVEN** "TTS-1" is selected with the voice "nova"
- **WHEN** the user selects "MAI-Voice-2.1"
- **THEN** the Voice dropdown lists MAI-Voice-2.1's voices and its first US English voice, "en-US-Ethan", is selected

### Requirement: Prompt submission starts an audio batch
On the Create Audio page, pressing Enter in the prompt input or clicking the arrow button with non-empty text SHALL clear the page's results and request one clip that speaks that text with the selected model and voice. With no model selected, the system SHALL show "No model available. The model list didn't load, so reload the page to try again." and change nothing on the page.

#### Scenario: Submit text to speak
- **WHEN** the user types "Welcome to AI Studio" on the Create Audio page and presses Enter while no batch is running
- **THEN** the page's results are cleared and one clip speaking "Welcome to AI Studio" is requested

#### Scenario: Empty input
- **WHEN** the user presses Enter or clicks the arrow button while the prompt input is empty
- **THEN** no batch starts and the results are unchanged

#### Scenario: No model selected
- **GIVEN** the audio model list failed to load
- **WHEN** the user submits "Welcome to AI Studio"
- **THEN** the "No model available…" notification is shown, no batch starts and the results are unchanged

### Requirement: One clip per prompt
Each submission SHALL make exactly one clip request and show one result card. The system SHALL add a loading card when the request starts and replace it with the clip or an error when it ends. A request that has not finished within the configured timeout SHALL be aborted and its card SHALL show "Unable to load!". A request that fails SHALL show the API's error message on its card. The batch SHALL then end.

#### Scenario: Clip loads
- **WHEN** the clip request succeeds
- **THEN** its loading card is replaced with a playable clip, a success notification is shown, and no further request is made

#### Scenario: Clip request fails
- **WHEN** a clip request returns an error response whose message is "A valid API key is required."
- **THEN** its card shows "A valid API key is required." and the batch ends

#### Scenario: Slow clip
- **GIVEN** the timeout is configured as 15000 ms
- **WHEN** a clip request has not finished after 15000 ms
- **THEN** the request is aborted, the card shows "Unable to load!", and the batch ends

### Requirement: Seed field sets the clip's seed
The Create Audio page SHALL have its own Seed field. It SHALL accept an empty value or a whole number from 0 to 999999999, and other input SHALL be ignored. When it holds N, the clip SHALL be requested with seed N. When it is empty, each submission SHALL pick one random seed. The card SHALL show its seed while loading, after loading and after failing.

#### Scenario: Fixed seed
- **GIVEN** the Create Audio page's Seed field is 42
- **WHEN** the user submits "Welcome to AI Studio"
- **THEN** the clip is requested with seed 42 and its card shows "Seed 42"

#### Scenario: Empty seed
- **GIVEN** the Seed field is empty
- **WHEN** the user submits a prompt
- **THEN** the clip uses a randomly chosen seed, shown on its card

### Requirement: Audio result cards play the clip
A loaded audio card SHALL show a player with play, pause and seek controls for its clip, its seed, the voice it was spoken with, and a download button. Loading and failed cards SHALL have no player and no download button.

#### Scenario: Play a clip
- **GIVEN** a clip has loaded
- **WHEN** the user presses play on that card's player
- **THEN** the clip plays in the page

#### Scenario: Failed card
- **WHEN** a clip request fails
- **THEN** its card shows the error and has no player and no download button

### Requirement: Audio cards are full width
The audio result SHALL be one card as wide as the results area. On the Downloaded page, each audio card SHALL take a full row, so kept clips are stacked one below another.

#### Scenario: One full-width card
- **WHEN** a clip loads on the Create Audio page
- **THEN** the results show that one card, as wide as the results area

#### Scenario: Kept clips stacked
- **GIVEN** the user downloaded two audio clips
- **WHEN** the Downloaded page is shown
- **THEN** each clip takes a full row, one below the other

### Requirement: Stop and restart an audio batch
While an audio batch runs, the button next to the prompt input SHALL be the Stop button (accessible name "Stop generating"). Clicking it SHALL end the batch, remove the loading card, keep loaded and failed cards, and show no notification. Pressing Enter with non-empty text while a batch runs SHALL cancel it, clear the results and start a new batch. The button SHALL return to the arrow when the batch ends.

#### Scenario: Stop mid-batch
- **GIVEN** a clip is loading
- **WHEN** the user clicks the Stop button
- **THEN** the loading card is removed, no clip is shown or notified, and the arrow button is shown

#### Scenario: Enter mid-batch
- **GIVEN** an audio batch for "Hello" is running
- **WHEN** the user enters "Goodbye" and presses Enter
- **THEN** the "Hello" request is cancelled, the results are cleared, and one clip for "Goodbye" is requested

#### Scenario: Batch finishes
- **WHEN** the clip request ends, with a clip or an error
- **THEN** the Stop button is replaced by the arrow button

### Requirement: Cancelled audio batches have no visible effect
After an audio batch is stopped or replaced, the system SHALL NOT add, update or remove cards on its behalf, SHALL NOT show notifications for it, and SHALL NOT show an error for the request it interrupted. Clips from a replaced batch that were not downloaded SHALL be released from memory.

#### Scenario: Request finishes after cancel
- **GIVEN** an audio batch was stopped while a clip request was in flight
- **WHEN** that request finishes or is aborted
- **THEN** the results and notifications are unaffected

### Requirement: Settings changes do not cancel an audio batch
Changing the model, voice or seed while an audio batch runs SHALL NOT stop it. The new settings SHALL apply to the next batch only.

#### Scenario: Voice changed mid-batch
- **GIVEN** a clip is loading with the voice "alloy"
- **WHEN** the user selects the voice "nova"
- **THEN** the loading clip is still spoken by "alloy", and the next prompt uses "nova"
