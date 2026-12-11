**[⬇️ Download rust-drops-v2_8.zip](https://github.com/3Q1NOX/twitch-rust-drops-auto/releases/download/v2.8.0/rust-drops-v2_8.zip)**

<img width="602" height="562" alt="image" src="https://github.com/user-attachments/assets/aac3a96e-532f-4413-aecc-bf68db18f9f0" /> <img width="459" height="518" alt="image" src="https://github.com/user-attachments/assets/563dcf42-df48-45e0-be93-a50aa20df6f5" />

# 🎮 Rust Drops Overlay

A Manifest V3 browser extension for Twitch that tracks active **Rust** drop campaigns, matches eligible live streams via Facepunch, automatically switches channels when needed, and claims completed drops in an on-page overlay.

---

## ✨ Features

* **Live Progress Overlay:** Adds a draggable, collapsible overlay directly on Twitch (`Alt + R` to toggle visibility).
* **Auto-Watch & Stream Switching:** Matches general and creator/team drops with live streams, and switches to the next eligible stream if a broadcast ends or progress stalls.
* **Drop Priority Selection:** Lets you select one or more drops to prioritize when searching for streams.
* **Auto-Claim:** Automatically claims completed drops once progress reaches 100%.
* **Single-Tab Coordination:** Keeps control focused on a single active Twitch tab so multiple open tabs do not conflict.
* **Playback & Panel Options:** Includes controls for muting streams, experimental ad handling, minimizing to a corner button (`Rust Drops`), and viewing basic session stats.

---

## 🚀 Installation (Developer Mode)

Compatible with Chromium-based browsers such as Google Chrome, Microsoft Edge, Brave, and Opera:

1. Click the green **`Code`** button at the top of the repository and select **`Download ZIP`** (or clone the repository with `git clone`).
2. Extract the ZIP archive into a folder so that `manifest.json` is directly inside that folder.
3. Open your browser's extensions page (`chrome://extensions` or `edge://extensions`).
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the extracted extension folder.

---

## 📖 How to Use

1. Sign in to your **Twitch** account and make sure your Steam/Facepunch and Twitch accounts are linked for Rust drops.
2. Open any page on `twitch.tv` to see the **Rust Drops** overlay.
3. Toggle the main switch on the right sidebar to start **Auto-Watch**.
4. *(Optional)* Choose priority drops in the list, or open **Settings** to configure auto-mute, stall switching, auto-claim, and experimental ad handling.
5. Drag the header to reposition the panel, click **Minimize** to collapse it, or press **`Alt + R`** to hide or show the overlay.

---

## ⚠️ Notes

* Requires an active Twitch session; experimental ad-handling behavior depends on Twitch's player/API responses and may change over time.
