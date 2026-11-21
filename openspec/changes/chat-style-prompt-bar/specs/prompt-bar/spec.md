# Spec Delta

## Purpose

Defines the chat-style prompt bar shared by the Create Image, Create Audio and Create Text pages: how prompts are typed and submitted, what the bar shows, and how earlier prompts are recalled.

## ADDED Requirements

### Requirement: Multi-line prompt entry
The prompt bar SHALL be a multi-line text box that starts one line tall, grows with its text up to a maximum height, and then scrolls. It SHALL show the page's placeholder ("Create with Prompts", "Type the text to speak" or "Ask anything") and SHALL NOT show a search icon.

#### Scenario: Box grows with the text
- **GIVEN** the prompt bar is empty and one line tall
- **WHEN** the user types a prompt that wraps onto three lines
- **THEN** the box is three lines tall and shows all of the text

#### Scenario: Very long prompt scrolls
- **WHEN** the user pastes a prompt longer than the box's maximum height
- **THEN** the box stops growing at its maximum height and its text scrolls inside it

#### Scenario: Box shrinks when the text is deleted
- **GIVEN** the prompt bar holds three lines
- **WHEN** the user deletes all of its text
- **THEN** the box returns to one line tall

### Requirement: Enter submits and Shift+Enter adds a line
Pressing Enter in the prompt bar SHALL submit the prompt exactly as the page's generation spec defines for Enter, and SHALL NOT insert a line break. Pressing Shift+Enter SHALL insert a line break and SHALL NOT submit. Pressing Enter while an input method is composing text SHALL NOT submit.

#### Scenario: Shift+Enter
- **GIVEN** the prompt bar holds "a red fox"
- **WHEN** the user presses Shift+Enter and types "in the snow"
- **THEN** the prompt bar holds "a red fox" and "in the snow" on two lines, and no batch has started

#### Scenario: Enter with a multi-line prompt
- **GIVEN** the Create Image prompt bar holds "a red fox" and "in the snow" on two lines
- **WHEN** the user presses Enter
- **THEN** a batch starts for the two-line prompt and no new line is added

#### Scenario: Enter while composing
- **GIVEN** the user is entering text with an input method editor and a composition is open
- **WHEN** the user presses Enter to confirm the composition
- **THEN** the composed text is inserted and no batch starts

### Requirement: Send button inside the bar
The prompt bar SHALL show its round send button at the bottom-right inside the box. The button SHALL keep the existing behaviour, icons, colours and accessible names: the arrow ("Generate images", "Generate audio" or "Generate text") submits when idle, and the Stop button ("Stop generating") stops the running batch.

#### Scenario: Button position
- **GIVEN** the prompt bar holds a three-line prompt
- **WHEN** the user looks at the bar
- **THEN** the send button sits at the bottom-right corner inside the box, below the end of the text area

#### Scenario: Stop while generating
- **GIVEN** a batch is running on the Create Text page
- **WHEN** the user clicks the button in the prompt bar
- **THEN** the batch stops as the text-generation spec defines, and the button shows the arrow again

### Requirement: Prompt bar clears when a batch starts
When an Enter or arrow-button submit starts a batch, the prompt bar SHALL be emptied (and return to one line tall). A submit that is refused (no model selected, or an invalid image size) SHALL leave the text in the bar. The submitted text SHALL still be added to the history, so it can be recalled.

#### Scenario: Text cleared after submit
- **WHEN** the user types "a red fox" on Create Image and presses Enter
- **THEN** a batch for "a red fox" starts and the prompt bar is empty

#### Scenario: Refused submit keeps the text
- **GIVEN** Width is 10 on Create Image
- **WHEN** the user types "a red fox" and presses Enter
- **THEN** the size message shows, no batch starts and the prompt bar still holds "a red fox"

#### Scenario: Resubmit the same prompt
- **GIVEN** the user submitted "a red fox" and the prompt bar is now empty
- **WHEN** the user presses ArrowUp and then Enter
- **THEN** the running batch is replaced by a new batch for "a red fox" and the prompt bar is empty again

### Requirement: Settings chips
The prompt bar SHALL show read-only chips with the page's current settings: Create Image shows the model's title, the size as `<width>×<height>` and the seed; Create Audio shows the model's title, the voice and the seed; Create Text shows the model's title and the seed. The seed chip SHALL read "Seed <n>" when a seed is set and "Random seed" when it is empty. The chips SHALL update as the settings change.

#### Scenario: Image chips
- **GIVEN** Create Image has model "Flux Schnell", Width 1024, Height 1024 and an empty seed
- **WHEN** the user looks at the prompt bar
- **THEN** it shows the chips "Flux Schnell", "1024×1024" and "Random seed"

#### Scenario: Chips follow the settings
- **WHEN** the user types 42 into the Seed field on Create Audio
- **THEN** the prompt bar's seed chip reads "Seed 42"

#### Scenario: No model
- **GIVEN** the model list failed to load
- **WHEN** the user looks at the prompt bar
- **THEN** the model chip reads "No model"

#### Scenario: Models loading
- **GIVEN** the model list is still loading
- **WHEN** the user looks at the prompt bar
- **THEN** the model chip reads "Loading models…"

### Requirement: Submitted prompts are kept in a history
Each create page SHALL keep its own history of submitted prompts. Every Enter or arrow-button submit whose text is not blank SHALL add the text, exactly as typed, as the newest entry; if the same text is already in the history it SHALL move to the newest place instead of appearing twice. Each page's history SHALL keep at most its 50 newest entries.

#### Scenario: Prompt is recorded
- **WHEN** the user submits "a red fox" on Create Image
- **THEN** "a red fox" is the newest entry of the Create Image history, and the Create Audio and Create Text histories are unchanged

#### Scenario: Repeated prompt
- **GIVEN** the Create Image history is, newest first, "a blue whale", "a red fox"
- **WHEN** the user submits "a red fox" again
- **THEN** the history is "a red fox", "a blue whale"

#### Scenario: Limit of 50
- **GIVEN** the Create Text history has 50 entries
- **WHEN** the user submits a new prompt
- **THEN** the history still has 50 entries, the new prompt is the newest and the oldest entry is gone

#### Scenario: Refused submit is still recorded
- **GIVEN** no model is selected on Create Audio
- **WHEN** the user submits "Hello there"
- **THEN** the "No model available…" message shows, the prompt bar still holds "Hello there", and "Hello there" is the newest entry of the Create Audio history

#### Scenario: Stop is not a submit
- **WHEN** the user clicks the Stop button while a batch runs
- **THEN** the history is unchanged

### Requirement: Prompt history survives a reload
The prompt history of every create page SHALL be stored in the browser so that it is the same after a reload. If the browser storage is unavailable or fails, the history SHALL still work for the current session, and no message SHALL be shown for it.

#### Scenario: Reload
- **GIVEN** the user submitted "a red fox" on Create Image
- **WHEN** the user reloads the app and presses ArrowUp in the empty Create Image prompt bar
- **THEN** the prompt bar holds "a red fox"

#### Scenario: Storage unavailable
- **GIVEN** the browser blocks IndexedDB
- **WHEN** the user submits "a red fox" and then presses ArrowUp in the empty prompt bar
- **THEN** the prompt bar holds "a red fox" and no notification about history is shown

### Requirement: Arrow keys recall earlier prompts
Pressing ArrowUp in the prompt bar while the caret is on its first line and no text is selected SHALL replace the text with the next older history entry and put the caret at its end; pressing ArrowDown while the caret is on its last line SHALL show the next newer entry. Stepping newer than the newest entry SHALL restore the text the user had before recalling. At the oldest entry ArrowUp, and when not recalling ArrowDown, SHALL behave as a normal key.

#### Scenario: Step back and forward
- **GIVEN** the Create Image history is, newest first, "a blue whale", "a red fox", and the prompt bar holds "a gre"
- **WHEN** the user presses ArrowUp twice, then ArrowDown twice
- **THEN** the prompt bar holds "a blue whale", then "a red fox", then "a blue whale", then "a gre" again

#### Scenario: Caret not on the first line
- **GIVEN** the prompt bar holds two lines and the caret is on the second line
- **WHEN** the user presses ArrowUp
- **THEN** the caret moves to the first line and the text is unchanged

#### Scenario: Editing a recalled prompt
- **GIVEN** the user recalled "a red fox" with ArrowUp
- **WHEN** the user types " at night" and presses ArrowDown
- **THEN** the prompt bar still holds "a red fox at night", because typing ends recalling and the edited text becomes the text being typed

#### Scenario: Empty history
- **GIVEN** the Create Text history is empty
- **WHEN** the user presses ArrowUp in its prompt bar
- **THEN** nothing changes

### Requirement: History buttons
The prompt bar's chip row SHALL show two small buttons, "Previous prompt" and "Next prompt" (their accessible names), that do the same as ArrowUp and ArrowDown regardless of the caret position. "Previous prompt" SHALL be disabled when there is no older entry, and "Next prompt" SHALL be disabled when the user is not recalling a prompt.

#### Scenario: Buttons step through the history
- **GIVEN** the Create Audio history is, newest first, "Goodbye", "Hello there", and the prompt bar is empty
- **WHEN** the user clicks "Previous prompt" twice and then "Next prompt" twice
- **THEN** the prompt bar holds "Goodbye", then "Hello there", then "Goodbye", then is empty again

#### Scenario: Disabled states
- **GIVEN** the history has one entry and the user is not recalling
- **WHEN** the user looks at the buttons
- **THEN** "Previous prompt" is enabled and "Next prompt" is disabled; after clicking "Previous prompt" once, "Previous prompt" is disabled and "Next prompt" is enabled
