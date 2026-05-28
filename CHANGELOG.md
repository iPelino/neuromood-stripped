# NeuroMood Changelog

## Version 1.1.0 — Persistent Chat Context & User Authentication

### 🎯 Overview
Added persistent chat storage using SQLite WASM + IndexedDB with user authentication context. The AI chatbot now has access to the user's last 10 chats for better contextual responses, and all data persists across page refreshes.

### ✨ New Features

#### 1. **SQLite WASM + IndexedDB Database Layer** (`assets/js/db.js`)
- In-memory SQLite database compiled to WASM
- IndexedDB backup for persistence across sessions
- User and chat history storage
- Query last 10 chats for AI context

**Key APIs:**
- `NeuroMoodDB.init()` — Initialize database
- `NeuroMoodDB.createUser(userId, username, passwordHash)` — Register user
- `NeuroMoodDB.saveChat(userId, role, message)` — Store chat
- `NeuroMoodDB.getLastChats(userId, limit=10)` — Retrieve context chats
- `NeuroMoodDB.getUserByUsername(username)` — Lookup user

#### 2. **Authentication Context** (`assets/js/auth-context.js`)
- User registration and login
- Password hashing with bcryptjs
- Session persistence in localStorage
- Session restoration on page reload

**Key APIs:**
- `NeuroMoodAuth.init()` — Initialize auth system
- `NeuroMoodAuth.signup(username, password)` — Register new user
- `NeuroMoodAuth.login(username, password)` — Authenticate user
- `NeuroMoodAuth.logout()` — Clear session
- `NeuroMoodAuth.isAuthenticated()` — Check login status
- `NeuroMoodAuth.getUserId()` / `getUsername()` — Get current user

#### 3. **Updated Chatbot Widget** (`assets/js/chatbot.js`)
- ✅ Loads last 10 chats from database on panel open
- ✅ Includes chat context in AI system prompt
- ✅ Saves user & AI messages to database
- ✅ Checks user authentication before opening chat
- ✅ Rebuilds conversation history from stored chats
- ✅ Gracefully falls back if modules unavailable

#### 4. **Login Page** (`pages/sign-in.html`)
- Username/password login form
- Real-time validation
- Password visibility toggle
- Error message display
- Auto-redirect to dashboard on success
- Redirects authenticated users automatically

#### 5. **Sign-Up Page** (`pages/sign-up.html`)
- Username/password registration form
- Password confirmation validation
- Terms agreement checkbox
- Real-time validation & error handling
- Password visibility toggle
- Auto-redirect to dashboard on success

#### 6. **Dashboard Integration** (`pages/dashboard.html`)
- Loads database and auth modules
- Enables NeuroBot with persistent chat context

---

### 🔄 Data Flow

```
User Opens App
     ↓
Load DB + Auth Modules
     ↓
     ├─ Check localStorage for session
     ├─ If session exists → Load user data
     └─ If no session → Redirect to sign-in
     ↓
User Logs In / Signs Up
     ↓
     ├─ Hash password with bcryptjs
     ├─ Store in SQLite
     ├─ Backup to IndexedDB
     └─ Save session to localStorage
     ↓
Navigate to Dashboard
     ↓
NeuroBot Opens
     ↓
     ├─ Load last 10 chats from DB
     ├─ Display previous conversation
     ├─ Rebuild conversation history
     └─ Ready to chat with context
     ↓
User Sends Message
     ↓
     ├─ Save to SQLite + IndexedDB
     ├─ Send to Groq API with last 10 chats as context
     ├─ Receive AI response
     ├─ Save response to DB
     └─ Display in chat
     ↓
Page Refresh
     ↓
Restore everything from IndexedDB ✅
```

---

### 📦 Dependencies (CDN)

No build step required — all loaded from CDN:

| Library | Purpose | CDN |
|---------|---------|-----|
| `sql.js` | SQLite WASM | https://sql.js.org/dist/ |
| `idb` | IndexedDB wrapper | https://cdn.jsdelivr.net/npm/idb@7 |
| `bcryptjs` | Password hashing | https://cdn.jsdelivr.net/npm/bcryptjs@2.4.3 |

---

### 🔐 Security Considerations

**✅ What's Secure:**
- Passwords hashed with bcryptjs (10-round salt)
- No plain-text passwords stored
- Session only in browser (localStorage)
- User data isolated by ID

**⚠️ What's Not (For Production):**
- Groq API key still exposed in frontend (use backend proxy for production)
- localStorage not encrypted (use secure session cookie for production)
- No HTTPS enforced in this demo
- No rate-limiting on login attempts

---

### 📝 Database Schema

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)

CREATE TABLE chats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,           -- 'user' or 'ai'
  message TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

---

### ✅ What Was Changed

| File | Changes |
|------|---------|
| **assets/js/db.js** | ✨ New file |
| **assets/js/auth-context.js** | ✨ New file |
| **assets/js/chatbot.js** | 🔄 Added DB persistence, auth check, context loading |
| **pages/sign-in.html** | 🔄 Added login handler, form validation |
| **pages/sign-up.html** | 🔄 Added signup handler, form validation |
| **pages/dashboard.html** | 🔄 Added DB + Auth script imports |

---

### 🧪 Testing Checklist

- [ ] Sign up creates user in database
- [ ] Login retrieves user from database
- [ ] Session persists after page refresh
- [ ] Chat messages saved to database
- [ ] Last 10 chats load on panel open
- [ ] AI responses appear in chat history
- [ ] Data syncs between SQLite and IndexedDB
- [ ] Logout clears session
- [ ] Unauthenticated users redirected to sign-in

---

### 🚀 Future Enhancements

- [ ] Backend authentication (OAuth, JWT)
- [ ] Cloud sync (Firebase, Supabase)
- [ ] Encrypted local storage
- [ ] Mood tracking data persistence
- [ ] Export chat history as JSON/PDF
- [ ] Clear all data button in settings
- [ ] Analytics on chat patterns

---

### 🔄 Commit Message

```
feat: add persistent chat context and user authentication

- Implement SQLite WASM + IndexedDB for client-side data persistence
- Add user authentication with bcryptjs password hashing
- Store last 10 chats for AI context in chatbot responses
- Update sign-in/sign-up pages with form validation
- Restore user sessions from localStorage on page load
- Maintains zero-backend architecture (frontend-only)

Closes #N/A
```

---

**Maintained by:** NeuroMood Team  
**Last Updated:** May 28, 2026  
**Status:** ✅ Ready for testing
