# 🍅 AI Pomodoro Timer - Chrome Extension

A smart Pomodoro timer Chrome extension with AI-powered task breakdown capabilities.

## Features

### Core Pomodoro Timer
- ⏱️ Customizable work/break intervals (default: 25/5/15 minutes)
- 🔔 Desktop notifications when sessions complete
- 📊 Daily session counter to track productivity
- ⏸️ Pause/resume functionality
- 🔄 Timer persists even when popup is closed
- 🎯 Live countdown badge on extension icon (red for work, green for break)

### AI Task Breakdown ✨
- Break down complex tasks into pomodoro-sized subtasks
- Get AI-powered estimates of how many pomodoros you'll need
- Powered by Anthropic's Claude API

## Installation

### Option 1: Load Unpacked Extension (Developer Mode)

1. **Download the extension**
   ```bash
   git clone <repository-url>
   cd pomodoro-ai-extension
   ```

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Or go to Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `pomodoro-ai-extension` folder

5. **Pin the extension** (optional)
   - Click the puzzle icon in Chrome toolbar
   - Pin the "AI Pomodoro Timer" extension for easy access

### Option 2: Install from Chrome Web Store
_Coming soon!_

## Usage

### Basic Timer

1. Click the extension icon to open the popup
2. Adjust work/break durations in the Settings section if desired
3. Click **Start** to begin a work session
4. The timer will automatically switch between work and break sessions
5. You'll receive notifications when each session completes
6. After 4 work sessions, you'll get a longer break

### AI Task Breakdown

1. **Get an Anthropic API key**
   - Visit https://console.anthropic.com/
   - Create an account or sign in
   - Generate an API key from the API Keys section

2. **Configure the extension**
   - Open the extension popup
   - Paste your API key in the "Anthropic API Key" field
   - The key is saved locally in your browser (never sent anywhere except Anthropic)

3. **Break down a task**
   - Type or paste your task in the text area
   - Click "Break Down Task"
   - AI will analyze and suggest:
     - Number of pomodoros needed
     - Actionable subtasks (each ~25 minutes)

### Example Task Breakdown

**Input:**
```
Write a blog post about machine learning fundamentals
```

**AI Output:**
```
⏱️ Estimated: 4 pomodoros

📋 Subtasks:
1. Research and outline key ML concepts (supervised, unsupervised, reinforcement learning)
2. Write introduction and explain what machine learning is
3. Draft main content sections with examples for each learning type
4. Edit, add conclusion, and proofread the entire post
```

## Configuration

### Timer Settings
- **Work duration**: 1-60 minutes (default: 25)
- **Break duration**: 1-30 minutes (default: 5)
- **Long break duration**: 1-60 minutes (default: 15)

Settings are automatically saved when changed.

### Session Counter
- Tracks completed pomodoros per day
- Automatically resets at midnight
- Persists across browser restarts

## Privacy & Security

- ✅ All data stored locally using Chrome Storage API
- ✅ API key stored only on your device
- ✅ No data collection or analytics
- ✅ API calls only to Anthropic (when using AI features)
- ✅ No tracking, no ads

## Keyboard Shortcuts

_Coming in future version_

## Troubleshooting

### Extension doesn't load
- Make sure Developer Mode is enabled
- Check that all files are present in the extension folder
- Try removing and re-adding the extension

### Notifications don't appear
- Check Chrome notification settings
- Go to `chrome://settings/content/notifications`
- Ensure notifications are allowed for Chrome extensions

### AI breakdown not working
- Verify your API key is correct
- Check your internet connection
- Ensure you have available Anthropic API credits
- Check browser console (F12) for error details

### Timer stops when popup closes
- This shouldn't happen - the background service worker keeps it running
- If it does, try reloading the extension

## Development

### File Structure
```
pomodoro-ai-extension/
├── manifest.json          # Extension configuration
├── popup.html            # UI structure
├── popup.css             # Styling
├── popup.js              # Timer logic & UI interactions
├── background.js         # Service worker for persistence
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### Technologies Used
- Vanilla JavaScript (no frameworks)
- Chrome Extension Manifest V3
- Chrome Storage API
- Chrome Notifications API
- Chrome Alarms API
- Anthropic Claude API

### Future Enhancements
- [ ] Keyboard shortcuts
- [ ] Sound notifications (optional)
- [ ] Website blocking during work sessions
- [ ] Detailed productivity analytics
- [ ] Export session history
- [ ] Dark mode
- [ ] Custom themes
- [ ] Task list integration
- [ ] Sync across devices

## Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use and modify as needed.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

Made with ❤️ and Claude AI
