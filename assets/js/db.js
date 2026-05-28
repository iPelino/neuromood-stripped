/**
 * NeuroMood — Database Layer (SQLite WASM + IndexedDB)
 * Provides persistent chat storage and context management
 *
 * Features:
 *   - SQLite WASM for in-browser SQL queries
 *   - IndexedDB for persistence across page refreshes
 *   - Last 10 chats retrieval for AI context
 *   - User-scoped chat storage
 */

(function (globalThis) {
  'use strict';

  // CDN URLs
  const SQL_WASM_URL = 'https://sql.js.org/dist/sql-wasm.wasm';
  const SQL_JS_URL = 'https://sql.js.org/dist/sql-asm.js';
  const IDB_URL = 'https://cdn.jsdelivr.net/npm/idb@7/build/index.js';

  // ────────────────────────────────────────────────────
  // Database State
  // ────────────────────────────────────────────────────
  let SQL = null;
  let db = null;
  let idb = null;
  let isReady = false;

  // IndexedDB config
  const IDB_NAME = 'NeuroMood';
  const IDB_VERSION = 1;
  const IDB_STORE = 'sqliteDatabase';

  // ────────────────────────────────────────────────────
  // Initialize SQLite WASM
  // ────────────────────────────────────────────────────
  async function initSQLite() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SQL_JS_URL;
      script.onload = async () => {
        try {
          SQL = await globalThis.initSqlJs({ locateFile: () => SQL_WASM_URL });
          console.log('[NeuroMood DB] SQLite WASM initialized');
          resolve();
        } catch (err) {
          console.error('[NeuroMood DB] SQLite init failed:', err);
          reject(err);
        }
      };
      script.onerror = () => reject(new Error('Failed to load SQL.js'));
      document.head.appendChild(script);
    });
  }

  // ────────────────────────────────────────────────────
  // Initialize IndexedDB
  // ────────────────────────────────────────────────────
  async function initIndexedDB() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = IDB_URL;
      script.type = 'module';
      script.onload = () => {
        // idb is loaded globally
        idb = globalThis.idb || window.idb;
        if (!idb) {
          reject(new Error('idb not loaded'));
          return;
        }
        idb.openDB(IDB_NAME, IDB_VERSION, {
          upgrade(db) {
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              db.createObjectStore(IDB_STORE);
            }
          },
        })
          .then((openedDb) => {
            console.log('[NeuroMood DB] IndexedDB initialized');
            resolve(openedDb);
          })
          .catch(reject);
      };
      script.onerror = () => reject(new Error('Failed to load idb'));
      document.head.appendChild(script);
    });
  }

  // ────────────────────────────────────────────────────
  // Create SQLite tables
  // ────────────────────────────────────────────────────
  function createTables() {
    const statements = [
      `
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `,
      `
        CREATE TABLE IF NOT EXISTS chats (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          role TEXT NOT NULL,
          message TEXT NOT NULL,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `,
    ];

    statements.forEach((stmt) => {
      try {
        db.run(stmt);
      } catch (err) {
        console.warn('[NeuroMood DB] Table creation warning:', err.message);
      }
    });
  }

  // ────────────────────────────────────────────────────
  // Export/Import DB to IndexedDB
  // ────────────────────────────────────────────────────
  async function saveToIndexedDB() {
    if (!db || !idb) return;
    try {
      const data = db.export();
      const blob = new Blob([data], { type: 'application/octet-stream' });
      const openedDb = await idb.openDB(IDB_NAME, IDB_VERSION);
      await openedDb.put(IDB_STORE, blob, 'db');
      console.log('[NeuroMood DB] Saved to IndexedDB');
    } catch (err) {
      console.error('[NeuroMood DB] Failed to save to IndexedDB:', err);
    }
  }

  async function loadFromIndexedDB() {
    if (!idb) return false;
    try {
      const openedDb = await idb.openDB(IDB_NAME, IDB_VERSION);
      const blob = await openedDb.get(IDB_STORE, 'db');
      if (!blob) {
        console.log('[NeuroMood DB] No saved database in IndexedDB');
        return false;
      }
      const buffer = await blob.arrayBuffer();
      db = new SQL.Database(new Uint8Array(buffer));
      console.log('[NeuroMood DB] Loaded from IndexedDB');
      return true;
    } catch (err) {
      console.error('[NeuroMood DB] Failed to load from IndexedDB:', err);
      return false;
    }
  }

  // ────────────────────────────────────────────────────
  // Public API
  // ────────────────────────────────────────────────────

  const API = {
    /**
     * Initialize the database system
     * Should be called once on app startup
     */
    async init() {
      try {
        await initSQLite();
        const idbInstance = await initIndexedDB();

        // Try to load from IndexedDB first
        const loaded = await loadFromIndexedDB();
        if (!loaded) {
          db = new SQL.Database();
          createTables();
        }

        isReady = true;
        console.log('[NeuroMood DB] Database ready');
        return true;
      } catch (err) {
        console.error('[NeuroMood DB] Initialization failed:', err);
        isReady = false;
        return false;
      }
    },

    /**
     * Check if database is ready
     */
    isReady() {
      return isReady;
    },

    /**
     * Create a new user
     * @param {string} userId - Unique user ID
     * @param {string} username - Username
     * @param {string} passwordHash - Hashed password
     * @returns {boolean} Success status
     */
    createUser(userId, username, passwordHash) {
      if (!isReady) throw new Error('Database not ready');
      try {
        db.run(
          'INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)',
          [userId, username, passwordHash]
        );
        saveToIndexedDB();
        return true;
      } catch (err) {
        console.error('[NeuroMood DB] Failed to create user:', err);
        return false;
      }
    },

    /**
     * Get user by username
     * @param {string} username
     * @returns {object|null} User object or null
     */
    getUserByUsername(username) {
      if (!isReady) throw new Error('Database not ready');
      try {
        const result = db.exec(
          'SELECT id, username, password_hash FROM users WHERE username = ?',
          [username]
        );
        if (result.length === 0 || result[0].values.length === 0) return null;
        const [id, user, hash] = result[0].values[0];
        return { id, username: user, password_hash: hash };
      } catch (err) {
        console.error('[NeuroMood DB] Failed to get user:', err);
        return null;
      }
    },

    /**
     * Save a chat message
     * @param {string} userId - User ID
     * @param {string} role - 'user' or 'ai'
     * @param {string} message - Message text
     * @returns {boolean} Success status
     */
    saveChat(userId, role, message) {
      if (!isReady) throw new Error('Database not ready');
      try {
        db.run(
          'INSERT INTO chats (user_id, role, message) VALUES (?, ?, ?)',
          [userId, role, message]
        );
        saveToIndexedDB();
        return true;
      } catch (err) {
        console.error('[NeuroMood DB] Failed to save chat:', err);
        return false;
      }
    },

    /**
     * Get last N chats for a user
     * @param {string} userId - User ID
     * @param {number} limit - Number of chats to retrieve (default 10)
     * @returns {array} Array of chat objects
     */
    getLastChats(userId, limit = 10) {
      if (!isReady) throw new Error('Database not ready');
      try {
        const result = db.exec(
          `SELECT id, role, message, timestamp 
           FROM chats 
           WHERE user_id = ? 
           ORDER BY id DESC 
           LIMIT ?`,
          [userId, limit]
        );

        if (result.length === 0 || result[0].values.length === 0) return [];

        // Reverse to get chronological order
        const chats = result[0].values
          .map(([id, role, message, timestamp]) => ({
            id,
            role,
            message,
            timestamp,
          }))
          .reverse();

        return chats;
      } catch (err) {
        console.error('[NeuroMood DB] Failed to get chats:', err);
        return [];
      }
    },

    /**
     * Get all chats for a user (paginated)
     * @param {string} userId - User ID
     * @param {number} offset - Pagination offset
     * @param {number} limit - Number of chats per page
     * @returns {array} Array of chat objects
     */
    getChats(userId, offset = 0, limit = 50) {
      if (!isReady) throw new Error('Database not ready');
      try {
        const result = db.exec(
          `SELECT id, role, message, timestamp 
           FROM chats 
           WHERE user_id = ? 
           ORDER BY id DESC 
           LIMIT ? OFFSET ?`,
          [userId, limit, offset]
        );

        if (result.length === 0 || result[0].values.length === 0) return [];

        const chats = result[0].values
          .map(([id, role, message, timestamp]) => ({
            id,
            role,
            message,
            timestamp,
          }))
          .reverse();

        return chats;
      } catch (err) {
        console.error('[NeuroMood DB] Failed to get chats:', err);
        return [];
      }
    },

    /**
     * Delete all chats for a user
     * @param {string} userId - User ID
     * @returns {boolean} Success status
     */
    clearChats(userId) {
      if (!isReady) throw new Error('Database not ready');
      try {
        db.run('DELETE FROM chats WHERE user_id = ?', [userId]);
        saveToIndexedDB();
        return true;
      } catch (err) {
        console.error('[NeuroMood DB] Failed to clear chats:', err);
        return false;
      }
    },

    /**
     * Get chat count for a user
     * @param {string} userId - User ID
     * @returns {number} Chat count
     */
    getChatCount(userId) {
      if (!isReady) throw new Error('Database not ready');
      try {
        const result = db.exec(
          'SELECT COUNT(*) as count FROM chats WHERE user_id = ?',
          [userId]
        );
        if (result.length === 0 || result[0].values.length === 0) return 0;
        return result[0].values[0][0];
      } catch (err) {
        console.error('[NeuroMood DB] Failed to get chat count:', err);
        return 0;
      }
    },
  };

  // Export to global scope
  globalThis.NeuroMoodDB = API;
  console.log('[NeuroMood DB] Module loaded');
})(globalThis);
