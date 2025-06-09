# 🧠 AI Image Generator with Pollinations API

This project is a React application built using **Vite** and **JavaScript** (no TypeScript), fulfilling all assignment requirements. It allows users to generate AI images from text prompts via the Pollinations AI REST API, manage settings like model selection and image dimensions, and download generated images with state-based routing — all without using external routing libraries.

---

## 📋 Project Overview

- Created a **Vite React** project with JavaScript (no TypeScript).
- Used **state-based routing** to conditionally render different pages (`create`, `download`, etc.) based on a `route` state, without using React Router or other libraries.
- Implemented image generation by calling Pollinations AI’s REST API using **fetch** (no Axios).
- Developed an **Advanced Settings** section allowing users to select the model, image height, width, and ratio presets.
- Fetches the list of available image models dynamically from Pollinations AI API and populates the Model select options.
- Generates a **random seed** for every image request to ensure unique images for the same prompt.
- Supports image placeholders and shows user-friendly error messages for failed image loads or API timeouts.
- Displays 9 images per search in the Result section.
- Adds a **Download** button for each generated image that triggers downloading the image locally.
- Tracks downloaded images in state and displays a unique list on the Download page.
- Shows error notifications messages with **React Toastify**, integrated to display API and app errors smoothly.
- Followed all assignment constraints strictly: no TypeScript, no React Router, no Axios, and used only the provided HTML template from the `dist` folder.

---

## 🚀 Features

### ✅ State-Based Routing

- Managed routing manually using a React state variable named `route`.
- Conditional rendering of pages like `Create Image` and `Downloaded Images` based on the current `route` value.
- Navigation controlled from a navbar without using external routing libraries.

### ✅ Image Generation with Pollinations AI REST API

- Text prompt input triggers API call to generate images.
- Advanced settings include model selection (fetched dynamically), height, width, and ratio presets.
- Generates random seeds for every image request to ensure unique images.

### ✅ Download Functionality

- Download button allows users to save generated images locally.
- Tracks downloaded images in app state.
- Download page shows a unique list of downloaded images without duplicates.

### ✅ Responsive and Clean UI

- Used the provided HTML/Tailwind CSS template strictly without modifications.
- Maintained consistent UX/UI as per assignment guidelines.

### ✅ Toast Notifications (React Toastify)

- Integrated **React Toastify** for responsive, visually appealing toast messages.
- Automatically displays **error messages** and **notifications** based on model API responses.
- Notifies users about image generation success, API errors, timeouts, and download actions (with file size).

### ✅ Image Loader and Error Handling

- Displays placeholders while images load.
- Implements fetch timeouts to detect slow API responses.
- Shows fallback messages such as "Unable to Load" when image loading fails.

---

## 🛠️ Tech Stack

- React (with hooks)
- JavaScript (no TypeScript)
- Vite (project setup)
- React Toastify (notifications)
- Fetch API (network requests)
- Tailwind CSS (UI styling via provided template)

---

## 📂 Project Structure

```
src/
├── components/
| ├── ui/
| | └── Glow.jsx
│ ├── Header.jsx
│ ├── ImageCard.jsx
│ ├── ImagePresets.jsx
│ ├── Layout.jsx
│ ├── SearchBar.jsx
│ ├── SettingsPanel.jsx
│ └── WelcomeMessage.jsx
├── const/
| └── index.js
├── contexts/
| └── index.js
├── helpers/
| └── index.js
├── hooks/
| ├── index.js
| ├── useModels.js
| └── usePrompt.js
├── Providers/
| ├── index.js
| └── PollinationsProvider.jsx
├── utils/
| └── svgs.jsx
├── App.jsx
└── main.jsx
```

---

## ⚙️ Setup & Run Instructions

1. Clone your repo and navigate inside:

   ```bash
   git clone https://github.com/sabbirhossainc/ai-studio-pollinations.git
   cd ai-studio-pollinations
   ```

2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
