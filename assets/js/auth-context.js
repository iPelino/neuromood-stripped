/**
 * NeuroMood — Authentication Context
 * Manages user login, signup, and session state
 *
 * Features:
 *   - User registration and login
 *   - Session persistence
 *   - Password hashing (bcrypt-like)
 *   - Current user tracking
 */

(function (globalThis) {
  'use strict';

  const BCRYPT_JS_URL = 'https://cdn.jsdelivr.net/npm/bcryptjs@2.4.3/dist/bcrypt.min.js';
  const SESSION_KEY = 'neuromood_user_session';

  let bcrypt = null;
  let currentUser = null;

  // ────────────────────────────────────────────────────
  // Initialize bcrypt
  // ────────────────────────────────────────────────────
  async function initBcrypt() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = BCRYPT_JS_URL;
      script.onload = () => {
        bcrypt = globalThis.dcodeIO?.bcrypt || window.bcrypt;
        if (!bcrypt) {
          reject(new Error('bcrypt not loaded'));
          return;
        }
        console.log('[NeuroMood Auth] bcryptjs loaded');
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load bcryptjs'));
      document.head.appendChild(script);
    });
  }

  // ────────────────────────────────────────────────────
  // Hash password
  // ────────────────────────────────────────────────────
  async function hashPassword(password) {
    if (!bcrypt) await initBcrypt();
    return new Promise((resolve, reject) => {
      bcrypt.genSalt(10, (err, salt) => {
        if (err) reject(err);
        bcrypt.hash(password, salt, (err, hashed) => {
          if (err) reject(err);
          resolve(hashed);
        });
      });
    });
  }

  // ────────────────────────────────────────────────────
  // Compare password with hash
  // ────────────────────────────────────────────────────
  async function verifyPassword(password, hash) {
    if (!bcrypt) await initBcrypt();
    return new Promise((resolve) => {
      bcrypt.compare(password, hash, (err, isMatch) => {
        if (err) resolve(false);
        resolve(isMatch);
      });
    });
  }

  // ────────────────────────────────────────────────────
  // Generate unique user ID
  // ────────────────────────────────────────────────────
  function generateUserId() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // ────────────────────────────────────────────────────
  // Save session to localStorage
  // ────────────────────────────────────────────────────
  function saveSession(user) {
    const session = {
      id: user.id,
      username: user.username,
      loginTime: Date.now(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    currentUser = user;
  }

  // ────────────────────────────────────────────────────
  // Load session from localStorage
  // ────────────────────────────────────────────────────
  function loadSession() {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      try {
        currentUser = JSON.parse(session);
        return currentUser;
      } catch (err) {
        console.error('[NeuroMood Auth] Failed to parse session:', err);
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
    }
    return null;
  }

  // ────────────────────────────────────────────────────
  // Clear session
  // ────────────────────────────────────────────────────
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    currentUser = null;
  }

  // ────────────────────────────────────────────────────
  // Public API
  // ────────────────────────────────────────────────────

  const API = {
    /**
     * Initialize auth system
     * Restores existing session if available
     */
    async init() {
      try {
        await initBcrypt();
        const session = loadSession();
        if (session) {
          console.log('[NeuroMood Auth] Session restored:', session.username);
        }
        return true;
      } catch (err) {
        console.error('[NeuroMood Auth] Init failed:', err);
        return false;
      }
    },

    /**
     * Register a new user
     * @param {string} username
     * @param {string} password
     * @returns {object} { success: boolean, message: string, user: object }
     */
    async signup(username, password) {
      if (!globalThis.NeuroMoodDB) {
        return {
          success: false,
          message: 'Database not available',
        };
      }

      // Validate input
      if (!username || username.trim().length < 3) {
        return {
          success: false,
          message: 'Username must be at least 3 characters',
        };
      }

      if (!password || password.length < 6) {
        return {
          success: false,
          message: 'Password must be at least 6 characters',
        };
      }

      try {
        // Check if user already exists
        const existingUser = globalThis.NeuroMoodDB.getUserByUsername(username);
        if (existingUser) {
          return {
            success: false,
            message: 'Username already taken',
          };
        }

        // Hash password and create user
        const passwordHash = await hashPassword(password);
        const userId = generateUserId();

        const created = globalThis.NeuroMoodDB.createUser(
          userId,
          username,
          passwordHash
        );

        if (!created) {
          return {
            success: false,
            message: 'Failed to create user',
          };
        }

        const user = { id: userId, username };
        saveSession(user);

        console.log('[NeuroMood Auth] User registered:', username);
        return {
          success: true,
          message: 'Signup successful',
          user,
        };
      } catch (err) {
        console.error('[NeuroMood Auth] Signup error:', err);
        return {
          success: false,
          message: err.message || 'Signup failed',
        };
      }
    },

    /**
     * Login user
     * @param {string} username
     * @param {string} password
     * @returns {object} { success: boolean, message: string, user: object }
     */
    async login(username, password) {
      if (!globalThis.NeuroMoodDB) {
        return {
          success: false,
          message: 'Database not available',
        };
      }

      try {
        const user = globalThis.NeuroMoodDB.getUserByUsername(username);
        if (!user) {
          return {
            success: false,
            message: 'User not found',
          };
        }

        const isMatch = await verifyPassword(password, user.password_hash);
        if (!isMatch) {
          return {
            success: false,
            message: 'Invalid password',
          };
        }

        const sessionUser = { id: user.id, username: user.username };
        saveSession(sessionUser);

        console.log('[NeuroMood Auth] User logged in:', username);
        return {
          success: true,
          message: 'Login successful',
          user: sessionUser,
        };
      } catch (err) {
        console.error('[NeuroMood Auth] Login error:', err);
        return {
          success: false,
          message: err.message || 'Login failed',
        };
      }
    },

    /**
     * Logout user
     */
    logout() {
      clearSession();
      console.log('[NeuroMood Auth] User logged out');
    },

    /**
     * Get current user
     * @returns {object|null} Current user or null
     */
    getCurrentUser() {
      return currentUser;
    },

    /**
     * Check if user is authenticated
     * @returns {boolean}
     */
    isAuthenticated() {
      return currentUser !== null;
    },

    /**
     * Get current user ID
     * @returns {string|null}
     */
    getUserId() {
      return currentUser?.id || null;
    },

    /**
     * Get current username
     * @returns {string|null}
     */
    getUsername() {
      return currentUser?.username || null;
    },
  };

  // Export to global scope
  globalThis.NeuroMoodAuth = API;
  console.log('[NeuroMood Auth] Module loaded');
})(globalThis);
