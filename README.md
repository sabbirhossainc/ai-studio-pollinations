# 🧠 AI Studio with Pollinations API

A React application built with **Vite** and **JavaScript** (no TypeScript) that generates **images**, **speech (audio)** and **text** from prompts with the [Pollinations AI](https://pollinations.ai) REST API, and lets you download the results. It started as an assignment, and its constraints still apply: no TypeScript, no React Router, no Axios, and the provided Tailwind HTML template kept as it is, apart from a few deliberate layout changes.

---

## 🚀 Features

### ✅ Three create pages and a Downloaded page

- **Create Image**: 9 images per prompt, with model, width, height, seed and aspect-ratio presets (1:1, 16:9, 4:3, 3:2).
- **Create Audio**: text-to-speech with model, voice and seed. Each model defaults to an `en-US` voice when it has one.
- **Create Text**: a text answer from the selected model and seed.
- **Downloaded**: every item you downloaded, of every kind, with a "×" button to remove it.

### ✅ Models

- Model lists are fetched from Pollinations on load. Only free models are listed, so video is not offered (every Pollinations video model is paid only).
- The default model is the most cost-effective one: the lowest price among non-community models, preferring healthy ones.

### ✅ Chat-style prompt bar

- The prompt bar stays docked at the bottom of the window while results scroll, and the textarea grows with the text.
- **Enter** generates and **Shift+Enter** inserts a new line. The bar shows the current settings as chips.
- While a batch runs, the round button becomes **Stop**, which ends the batch and keeps the results already loaded.
- **Prompt history**: ArrowUp/ArrowDown (or the chevron buttons) step through the last 50 prompts of each page, kept in IndexedDB.

### ✅ Batches and seeds

- Requests in a batch run one after another, with a placeholder card for each one while it loads.
- A batch uses one base seed (yours, or a random one) and item `i` uses `seed + i`, so the same prompt, settings and seed give the same results.
- Starting a new batch cancels the running one on that page. The pages are independent, so each can run its own batch.

### ✅ Downloads

- Every card has a download button. Files get the right extension (`.jpg`/`.png`/`.webp`/…, `.mp3`/`.wav`/…, `.txt`).
- Downloads are saved in IndexedDB, so the Downloaded page survives a reload. If IndexedDB is unavailable they work for the session only, with a warning toast.

### ✅ Routing without a router

- The current page lives in the `page` query parameter (`/`, `?page=audio`, `?page=text`, `?page=download`), so a reload reopens the same page and Back/Forward switch pages.

### ✅ Errors and notifications

- Requests time out after a configurable interval and show "Unable to load!" on the card.
- Failed requests show the API's own error message on the card. Model-load failures and invalid settings (no model, size outside 64–2048) show **React Toastify** toasts.

---

## 🛠️ Tech Stack

- React 19 (hooks and one context, no store library)
- JavaScript (no TypeScript)
- Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`, no config file)
- React Toastify
- Fetch API and IndexedDB

---

## ⚙️ Setup & Run

1. Clone the repo and go into it:

   ```bash
   git clone https://github.com/sabbirhossainc/ai-studio-pollinations.git
   cd ai-studio-pollinations
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root (all `.env*` files are gitignored):

   ```env
   VITE_POLLINATIONS_BASE_URL=https://gen.pollinations.ai
   VITE_POLLINATIONS_TIMEOUT_INTERVAL=30000
   VITE_POLLINATIONS_API_KEY=sk_your_secret_key
   ```

   - `VITE_POLLINATIONS_API_KEY` must be an `sk_` secret key from [enter.pollinations.ai](https://enter.pollinations.ai). Without it every generation request returns 401, and `pk_` keys are rejected. Allow the image, audio and text categories for the key there.
   - `VITE_POLLINATIONS_TIMEOUT_INTERVAL` is the per-request timeout in ms (default `10000`). Use at least `30000` for text answers from larger models.
   - ⚠️ `VITE_` variables are bundled into the client, so this setup is for local use only, not for a public deploy.

4. Run the dev server:

   ```bash
   npm run dev
   ```

Other scripts:

```bash
npm run build     # production build to dist/
npm run preview   # serve the built dist/
npm run lint      # ESLint
```

---

## 📂 Project Structure

```
src/
├── components/          # UI (re-exported from index.js)
│   ├── ui/              # Glow, Label, MediaCardShell, ModelOptions
│   ├── Header.jsx, Layout.jsx, WelcomeMessage.jsx
│   ├── SearchBar.jsx    # chat-style prompt bar
│   ├── SettingsPanel.jsx, AudioSettingsPanel.jsx, TextSettingsPanel.jsx
│   ├── ImagePresets.jsx # results / downloads grid
│   └── ResultCard.jsx, ImageCard.jsx, AudioCard.jsx, TextCard.jsx
├── const/               # shared constants (aspect presets, messages, limits)
├── contexts/            # PollinationsContext
├── helpers/             # URL builders, fetchWithTimeout, IndexedDB stores, validation, downloads
├── hooks/               # useBatch, usePrompt, useMediaPage, useCreatePage, useModels,
│                        # usePromptHistory, useUrlRoute
├── Providers/           # PollinationsProvider (app state), mediaPages (audio/text configs)
├── utils/svgs.jsx       # icons
├── App.jsx
└── main.jsx
```
