# 🧠 NeuroMood

> A beautifully designed, AI-powered mental wellness web app that helps users track moods, identify emotional patterns, and chat with an empathetic AI companion — all from the browser, with zero installation.

![NeuroMood Dashboard](https://img.shields.io/badge/status-active-brightgreen?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square) ![HTML](https://img.shields.io/badge/built%20with-HTML%20%2F%20CSS%20%2F%20JS-orange?style=flat-square)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Dashboard** | Mood overview, streaks, weekly trend charts, and AI-generated wellness insights |
| 📝 **Mood Logger** | Log your mood with emoji pickers, intensity sliders, and optional journal notes |
| 🧩 **AI Insights** | Personalised pattern analysis and evidence-based wellness recommendations |
| 📅 **Mood History** | Filterable, searchable calendar view of all past mood entries |
| ⚙️ **Settings** | Notification preferences, theme, account management, and privacy controls |
| 🤖 **NeuroBot** | Floating AI chatbot (powered by Llama 3.3 70B via Groq) for real-time emotional support |

---

## 🖼️ Screenshots

| Sign In | Dashboard | Mood Logger |
|:---:|:---:|:---:|
| ![sign in](assets/screenshots/sign_in.png) | ![dashboard](assets/screenshots/dashboard.png) | ![log mood](assets/screenshots/log_mood.png) |

> Screenshots coming soon — run the app locally and open each page to preview.

---

## 🗂️ Project Structure

```
neuro_mood/
├── sign_in.html          # Login page
├── signup.html           # Registration page
├── dashboard.html        # Main dashboard with charts & insights
├── log_your_mood.html    # Mood entry form
├── ai_insights.html      # AI-generated patterns & recommendations
├── mood_history.html     # Historical mood calendar & list view
├── settings.html         # User preferences & account settings
├── chatbot.js            # Floating NeuroBot AI chatbot widget
├── chatbot.css           # Chatbot widget styles
├── DESIGN.md             # Design system tokens (colors, typography, spacing)
└── README.md
```

All pages are **self-contained HTML files** — no build step, no framework, no Node.js required.

---

## 🚀 Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/your-username/neuro_mood.git
cd neuro_mood
```

### 2. Get a free Groq API key

1. Sign up at [console.groq.com](https://console.groq.com) — it's free, no credit card required.
2. Go to **API Keys** and create a new key.
3. Open `chatbot.js` and paste your key at line 16:

```js
const GROQ_API_KEY = 'YOUR_GROQ_KEY_HERE'; // ← replace this
```

### 3. Open in your browser

No server needed — just open any HTML file directly:

```bash
open dashboard.html        # macOS
start dashboard.html       # Windows
xdg-open dashboard.html   # Linux
```

Or use the **Live Server** extension in VS Code for hot-reload during development.

---

## 🤖 NeuroBot — AI Chatbot

NeuroBot is an empathetic wellness companion powered by **Llama 3.3 70B** (via the [Groq API](https://console.groq.com)).

**Why Groq instead of Gemini?**  
The Google Gemini free tier is unavailable in the EEA / UK / Switzerland due to regional restrictions. Groq's free tier has no such restriction and is faster.

### Chatbot capabilities
- Helps users label and understand emotions
- Suggests evidence-based coping strategies (box breathing, grounding, journaling)
- Celebrates mood streaks and small wins
- Maintains multi-turn conversation context within a session
- Auto-retries on rate-limit errors (3 s backoff)
- Crisis-safe: always redirects self-harm expressions to professional helplines

### Configuration (`chatbot.js`)

```js
const GROQ_API_KEY = 'YOUR_GROQ_KEY_HERE';   // your Groq key
const GROQ_MODEL   = 'llama-3.3-70b-versatile'; // swap model here if needed
```

**Available Groq free-tier models** (as of 2026):

| Model | Context | Notes |
|---|---|---|
| `llama-3.3-70b-versatile` | 128 k | Best quality (default) |
| `llama3-8b-8192` | 8 k | Fastest, lightest |
| `mixtral-8x7b-32768` | 32 k | Good for longer context |

---

## 🎨 Design System

NeuroMood uses a custom Material-You inspired design system defined in `DESIGN.md`:

| Token | Value | Usage |
|---|---|---|
| `--primary` | `#EC7357` (coral) | CTAs, active states, chatbot header |
| `--accent-dark` | `#27213C` (deep purple) | Headings, primary text |
| `--success-growth` | `#56876D` (muted green) | Positive trends, AI insight accents |
| `--border-subtle` | `#C0D6DF` (steel blue) | Card borders, input outlines |
| `--background` | `#FEFFFE` (off-white) | Main app background |

**Typography:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) — loaded from Google Fonts on each page.

---

## 🔒 Security Notes

> **⚠️ API Key Warning**  
> `chatbot.js` is a client-side file. Anyone using your browser's DevTools can read the `GROQ_API_KEY` value.  
> This is acceptable for personal/demo projects. For production, move the key to a **backend proxy** (e.g. a Cloudflare Worker or Express endpoint) so it is never exposed.

### What's safe to commit
- All HTML, CSS, and JS files ✅
- `DESIGN.md` ✅
- `chatbot.js` with `YOUR_GROQ_KEY_HERE` placeholder ✅

### What NOT to commit
- Your actual API key ❌
- Any `.env` files with secrets ❌

---

## 📋 Page Navigation Map

```
sign_in.html  ──► dashboard.html
signup.html   ──► dashboard.html
                     │
              ┌──────┴───────────────────────┐
              ▼                               ▼
   log_your_mood.html              ai_insights.html
              │                               │
              └──────────┬────────────────────┘
                         ▼
                 mood_history.html
                         │
                         ▼
                   settings.html
```

All pages include the floating **NeuroBot** chatbot widget via `chatbot.js` / `chatbot.css`.

---

## 🛣️ Roadmap

- [ ] Backend integration (user accounts, persistent mood storage)
- [ ] Real chart data from stored mood logs (Chart.js wired to backend)
- [ ] Push notification support for daily mood reminders
- [ ] Dark mode toggle
- [ ] Export mood history as CSV / PDF
- [ ] Backend proxy for secure API key handling

---

## 🤝 Contributing

Pull requests are welcome!

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please keep changes scoped to a single page or component per PR.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👩‍💻 Author

Built by **Pelin** as part of the ALU capstone project.  
Wellness AI powered by [Groq](https://groq.com) · Design inspired by [Material You](https://m3.material.io).
