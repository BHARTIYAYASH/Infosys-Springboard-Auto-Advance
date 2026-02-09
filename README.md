# Infosys Springboard Auto-Advance Extension

**Automatically plays the next video when the current one ends**

This Chrome extension automatically advances to the next video on Infosys Springboard learning platform. No more manual clicking!

---

## Features

- **Auto Next**: Automatically clicks the next button when video ends
- **Auto Play**: Automatically starts playing the new video
- **Smart Detection**: Detects video completion using multiple methods
- **Patient Mode**: Waits for pages to load properly before clicking

---

## Installation Guide

> **⭐️ Pro Tip:**
> Use [Perplexity Comet](https://www.perplexity.ai/comet) for automatic assignment submission.
> Also install [Super Video Speed Controller](https://chromewebstore.google.com/detail/super-video-speed-control/chnccghejnflbccphgkncbmllhfljdfa?hl=en) to ensure fast completion!

### Step 1: Download the Extension

1. Download or clone this folder: `INFOSYS AUTOSCROLL`
2. Make sure the folder contains these files:
   - `manifest.json`
   - `content.js`
   - `background.js`
   - `README.md` (this file)

### Step 2: Open Chrome Extensions

1. Open Chrome browser
2. Type in the address bar: `chrome://extensions/`
3. Press Enter

### Step 3: Enable Developer Mode

1. Look at the top right corner
2. Find the **"Developer mode"** toggle
3. Turn it **ON** (it will turn blue)

### Step 4: Load the Extension

1. Click the **"Load unpacked"** button
2. Browse to the `INFOSYS AUTOSCROLL` folder
3. Click **"Select Folder"**

### Step 5: Verify Installation

1. You should see **"Infosys Auto-Advance"** in the extension list
2. Make sure the toggle is ON

---

## How to Use

1. **Login** to Infosys Springboard: `https://infyspringboard.onwingspan.com`
2. Open any **course**
3. Start watching a **video**
4. **That's it!** The extension will automatically:
   - Detect when the video ends
   - Click the "Next" button
   - Start playing the new video

---

## Debugging (Check if it's working)

To see what the extension is doing:

1. Right-click anywhere on the page
2. Select **"Inspect"**
3. Click the **"Console"** tab
4. You will see messages like:

```
[AutoAdvance] v1.0 loaded | MAIN PAGE
[AutoAdvance] Watching video. Duration: 480
[AutoAdvance] Progress: 25% | Remaining: 360.0s
[AutoAdvance] Progress: 50% | Remaining: 240.0s
[AutoAdvance] Progress: 75% | Remaining: 120.0s
[AutoAdvance] Progress: 90% | Remaining: 48.0s
[AutoAdvance] VIDEO REACHED END!
[AutoAdvance] Going to next video...
[AutoAdvance] Next button found: button[aria-label*="next" i]
[AutoAdvance] Waiting 10 seconds for page to load...
[AutoAdvance] Play button found: .vjs-big-play-button
```

---

## Troubleshooting

### Extension not working?

1. **Reload the extension**: Go to `chrome://extensions/`, find the extension, click the reload icon
2. **Refresh the page**: Reload the Infosys Springboard page (Ctrl + R or F5)
3. **Check console**: Press F12 and look for errors in the Console tab

### Video not being detected?

- Wait for the video player to fully load
- Make sure the page has completely loaded
- Some CORS errors may appear - these are platform issues, not extension issues

### Next button not clicking?

- Make sure the video has actually finished playing
- Check that there is a next video available in the course

---

## Configuration

If you want to adjust the timing, edit the `content.js` file and change these values:

```javascript
const MIN_WATCH_TIME = 10;          // Minimum seconds video must play
const WAIT_AFTER_NEXT = 10000;      // Wait time after clicking Next (milliseconds)
const PLAY_RETRY_DELAY = 3000;      // Delay between play attempts (milliseconds)
const MAX_PLAY_ATTEMPTS = 3;        // Maximum play button click attempts
```

---

## Important Notes

- **Platform specific**: This extension only works on `onwingspan.com` (Infosys Springboard)
- **Keep tab active**: Keep the browser tab active for best results
- **Watch the videos**: Infosys tracks actual viewing, so don't skip videos - the platform monitors your progress

---



## Disclaimer

This extension is for educational purposes only. Use it responsibly. Infosys Springboard's progress tracking system is based on actual video viewing, so make sure to watch the videos properly.

---

## Support

If you encounter any issues:
1. Check the Console logs (F12 → Console)
2. Make sure you're using the latest version
3. Try reloading the extension and refreshing the page

---

**Built with ❤️ by Yash K**
