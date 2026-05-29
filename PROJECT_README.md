# ALPHABOARD - Premium Typing Practice Application

## Overview

ALPHABOARD is a professional, modern typing practice application built with clean, modular architecture. It features a sleek glassmorphism design, real-time performance metrics, and persistent statistics tracking.

## 🎯 Features

### Core Features
- **4 Typing Modes:**
  - Words: Individual words practice
  - Sentences: Complete sentence typing
  - Paragraph: Long-form typing tests
  - Challenge: Dynamic speed race

- **Flexible Duration:** 30 seconds, 60 seconds, or 2 minutes

- **Real-Time Metrics:**
  - WPM (Words Per Minute) calculation
  - Accuracy percentage
  - Error tracking
  - Circular progress timer

- **Results Tracking:**
  - Performance feedback based on WPM
  - Visual performance chart
  - Detailed statistics per test

- **Statistics Dashboard:**
  - Best WPM achieved
  - Average WPM across all tests
  - Total tests completed
  - Total time invested
  - Recent test history

- **Settings:**
  - Dark/Light theme toggle
  - Sound effects toggle
  - Background music toggle

## 🏗️ Architecture

### Project Structure
```
ALPHABOARD/
├── index-v2.html          # Main HTML file (clean, semantic markup)
├── css/
│   ├── main.css           # Design system & layouts
│   ├── components.css     # Reusable UI components
│   └── animations.css     # Animation definitions
├── js/
│   ├── data.js            # Data Manager (localStorage abstraction)
│   ├── typing-engine.js   # Typing logic & calculations
│   ├── ui.js              # UI Manager (screen management)
│   └── app.js             # Main orchestrator (event binding)
├── TESTING_GUIDE.md       # Comprehensive testing checklist
└── [Old files - archived]
    ├── index.html         # Previous monolithic version
    ├── script.js
    └── style.css
```

### Module Architecture

#### 1. **DataManager** (`js/data.js`)
Handles all data persistence and statistics
- `save()` / `load()`: localStorage operations
- `addTestResult()`: Add test to history
- `getStats()`: Calculate aggregated statistics
- `getSetting()` / `setSetting()`: User preferences
- `exportData()` / `importData()`: JSON export/import

#### 2. **TypingEngine** (`js/typing-engine.js`)
Core typing logic and WPM calculations
- `generateText()`: Create random test text
- `start()` / `end()`: Session lifecycle
- `processInput()`: Real-time metric calculation
- `pause()` / `resume()`: Session control
- `reset()`: Clear session state
- Text database with Words, Sentences, Paragraphs

#### 3. **UI Manager** (`js/ui.js`)
Screen management and visual updates
- `showScreen()`: Transition between screens
- `updateTextDisplay()`: Render text with highlighting
- `updateMetrics()`: Update WPM/accuracy/errors
- `updateTimer()`: Sync timer circle progress
- `drawPerformanceChart()`: Canvas-based WPM chart
- `updateStatsDisplay()`: Populate stats table
- `loadSettingsUI()`: Apply saved preferences

#### 4. **App Orchestrator** (`js/app.js`)
Main application controller
- `init()`: Initialize app on DOMContentLoaded
- `selectMode()` / `selectTime()`: Test configuration
- `startSession()` / `endSession()`: Session control
- `handleTyping()`: Process user input
- `startTimer()`: Countdown timer logic
- Theme/Sound/Music management

## 🎨 Design System

### Color Palette
- **Primary:** `#0066ff` (Premium Blue)
- **Secondary:** `#00d4ff` (Cyan)
- **Background Dark:** `#0a0e27`
- **Background Light:** `#ffffff`
- **Text Primary:** `#e8e8e8`
- **Text Secondary:** `#a0a0a0`

### Typography
- **Font:** Inter (weights: 300, 400, 500, 600, 700)
- **Headings:** Bold (700)
- **Body:** Regular (400)
- **Metrics:** Monospace appearance (font-variant-numeric)

### Visual Effects
- **Glassmorphism:** Frosted glass effect with backdrop blur
- **Smooth Transitions:** 0.3s for all state changes
- **Animations:** 
  - Screen fades
  - Button hover/press
  - Text highlights (Green=correct, Red=incorrect)
  - Circular timer animation
  - Chart animations

### Responsive Design
- **Desktop:** Full-featured experience
- **Tablet:** Adjusted spacing and sizing
- **Mobile:** Simplified layout, touch-friendly buttons

## 📊 Data Format

### localStorage Structure
```javascript
{
  "alphaboard_data": {
    "user": {
      "username": "User"
    },
    "settings": {
      "sound": false,
      "music": false,
      "theme": "dark"
    },
    "stats": {
      "tests": [
        {
          "wpm": 85,
          "accuracy": 95,
          "charactersTyped": 425,
          "errors": 5,
          "duration": 60,
          "date": "2024-01-15T10:30:00Z"
        }
      ],
      "bestWPM": 95,
      "totalTests": 10,
      "totalCharacters": 3200
    }
  }
}
```

## 🔄 User Flow

1. **Home Screen** → User selects typing mode
2. **Time Selection** → User selects duration (30s, 60s, 2m)
3. **Typing Screen** → User practices typing with real-time metrics
4. **Results Screen** → Feedback and performance chart
5. **Statistics Dashboard** → View history and trends
6. **Settings** → Customize theme and preferences

## 🧮 Calculation Formulas

### WPM (Words Per Minute)
```
WPM = (Correct Characters / 5) / Time in Minutes
```
(Dividing by 5 is the standard: 1 word = 5 characters)

### Accuracy
```
Accuracy = (Correct Characters / Total Characters Typed) × 100
```

### Error Count
```
Errors = Total Characters Typed - Correct Characters
```

## 🚀 Getting Started

1. Open `index-v2.html` in a web browser
2. Allow localStorage permission (automatic)
3. Select a typing mode
4. Choose duration (30s/60s/2m)
5. Start typing!

## 🔧 Development Notes

### Adding New Typing Mode
1. Add text database in `typing-engine.js` → `textDatabase`
2. Add case in `generateText()` method
3. Add button in `index-v2.html` → mode-grid
4. Add styling in `css/main.css` if needed

### Customizing Colors
1. Edit CSS variables in `css/main.css`:
   - `--primary`: Main accent color
   - `--secondary`: Secondary accent
   - `--bg-primary`, `--bg-secondary`: Backgrounds
   - `--text-primary`, `--text-secondary`: Text colors

### Performance Optimization
- Typing engine uses direct array operations (no regex)
- UI updates use CSS transitions for smooth performance
- Canvas chart renders only on results screen
- LocalStorage operations are async-safe

## 🐛 Browser Support

- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 Code Quality

- **No External Dependencies:** Pure HTML/CSS/JavaScript
- **Event Delegation:** Efficient event handling
- **Modular Architecture:** Independent, testable modules
- **Clean Separation:** UI ≠ Logic ≠ Data
- **CSS Variables:** Maintainable, themeable design
- **Accessible:** Semantic HTML, ARIA-ready

## ✨ Future Enhancement Ideas

- Sound effects when typing
- Background music during tests
- Multiple difficulty levels
- Custom word lists
- Social features (leaderboard)
- Advanced analytics
- keyboard layout support
- Touch typing guides
- Voice coaching

## 📄 License

Professional Use - Premium Application

---

**Created:** 2024
**Version:** 1.0.0
**Status:** Production Ready
