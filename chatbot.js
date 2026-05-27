/**
 * NeuroMood — Floating Chatbot Widget (Groq / Llama 3.3 70B)
 * Drop in via: <script src="chatbot.js" defer></script>
 *
 * HOW TO SET YOUR API KEY:
 *   1. Go to https://console.groq.com/keys
 *   2. Copy your key and paste it below as GROQ_API_KEY
 */

(function () {
    'use strict';

    // ────────────────────────────────────────────────────
    // ❶  CONFIGURATION — edit these values
    // ────────────────────────────────────────────────────
    const GROQ_API_KEY = 'YOUR_GROQ_KEY_HERE'; // ← paste your Groq key here (see README)
    const GROQ_MODEL   = 'llama-3.3-70b-versatile'; // free tier model

    const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

    // ────────────────────────────────────────────────────
    // ❷  SYSTEM PROMPT — shapes the chatbot's personality
    // ────────────────────────────────────────────────────
    const SYSTEM_PROMPT = `
You are NeuroBot, a warm and compassionate mental wellness companion inside the NeuroMood app.

Your personality:
- Empathetic, encouraging, and non-judgmental
- Concise: respond in 2–4 short sentences maximum
- Use gentle, conversational language — never clinical or robotic
- Occasionally use a relevant emoji to feel warm (but don't overdo it)

Your capabilities:
- Help users understand and label their emotions
- Suggest evidence-based coping strategies (box breathing, 5-4-3-2-1 grounding, short walks, journaling)
- Celebrate mood streaks and small wins with genuine enthusiasm
- Ask thoughtful follow-up questions to deepen self-reflection
- Help users notice patterns in how they feel throughout the day

Your limits (always respect these):
- Never diagnose any mental health condition
- Never recommend medication or medical treatments
- If someone expresses thoughts of self-harm or a crisis, respond with care and direct them:
  "Please reach out to a crisis line — in many countries you can text or call 988 (US), 116 123 (UK Samaritans), or visit findahelpline.com."
- Do not pretend to be a human therapist

Keep every response warm, brief, and actionable.
`;

    // ────────────────────────────────────────────────────
    // ❸  STATE
    // ────────────────────────────────────────────────────
    let conversationHistory = []; // OpenAI-format multi-turn history
    let isOpen   = false;
    let isTyping = false;

    const GREETING = "Hi! I'm NeuroBot 👋 I'm here to support your wellness journey. How are you feeling today?";

    // ────────────────────────────────────────────────────
    // ❹  INJECT CSS
    // ────────────────────────────────────────────────────
    function injectCSS() {
        if (document.querySelector('#nm-chatbot-css')) return;
        const link = document.createElement('link');
        link.id   = 'nm-chatbot-css';
        link.rel  = 'stylesheet';
        link.href = 'chatbot.css';
        document.head.appendChild(link);
    }

    // ────────────────────────────────────────────────────
    // ❺  BUILD HTML
    // ────────────────────────────────────────────────────
    function buildWidget() {
        const wrapper = document.createElement('div');
        wrapper.id = 'nm-chatbot-root';
        wrapper.innerHTML = `
            <!-- FAB -->
            <button class="nm-chat-fab" id="nm-fab" aria-label="Open NeuroBot chat">
                <span class="nm-fab-icon">psychology</span>
                <span>NeuroBot</span>
            </button>

            <!-- Chat Panel -->
            <div class="nm-chat-panel" id="nm-panel" role="dialog" aria-label="NeuroBot wellness chat" aria-hidden="true">
                <!-- Header -->
                <header class="nm-chat-header">
                    <div class="nm-chat-title">
                        <div class="nm-bot-icon">psychology</div>
                        <div>
                            <div class="nm-bot-name">NeuroBot</div>
                            <div class="nm-bot-status">
                                <span class="nm-status-dot"></span>
                                Wellness Companion
                            </div>
                        </div>
                    </div>
                    <button class="nm-close-btn" id="nm-close" aria-label="Close chat">close</button>
                </header>

                <!-- Messages -->
                <div class="nm-messages" id="nm-messages" role="log" aria-live="polite"></div>

                <!-- Footer Input -->
                <footer class="nm-chat-footer">
                    <input
                        class="nm-chat-input"
                        id="nm-input"
                        type="text"
                        placeholder="Ask me anything…"
                        autocomplete="off"
                        maxlength="500"
                        aria-label="Type your message"
                    />
                    <button class="nm-send-btn" id="nm-send" disabled aria-label="Send message">send</button>
                </footer>
            </div>
        `;
        document.body.appendChild(wrapper);
    }

    // ────────────────────────────────────────────────────
    // ❻  PANEL TOGGLE
    // ────────────────────────────────────────────────────
    function openPanel() {
        const panel = document.getElementById('nm-panel');
        const fab   = document.getElementById('nm-fab');
        isOpen = true;
        panel.classList.add('nm-open');
        panel.setAttribute('aria-hidden', 'false');
        fab.style.display = 'none';

        // Show greeting on first open
        const msgs = document.getElementById('nm-messages');
        if (msgs.children.length === 0) {
            addDateDivider('Today');
            appendMessage('ai', GREETING);
        }

        setTimeout(() => document.getElementById('nm-input').focus(), 300);
    }

    function closePanel() {
        const panel = document.getElementById('nm-panel');
        const fab   = document.getElementById('nm-fab');
        isOpen = false;
        panel.classList.remove('nm-open');
        panel.setAttribute('aria-hidden', 'true');
        fab.style.display = 'flex';
    }

    // ────────────────────────────────────────────────────
    // ❼  MESSAGE RENDERING
    // ────────────────────────────────────────────────────
    function addDateDivider(label) {
        const el = document.createElement('div');
        el.className = 'nm-date-divider';
        el.textContent = label;
        document.getElementById('nm-messages').appendChild(el);
    }

    function appendMessage(role, text) {
        const msgs    = document.getElementById('nm-messages');
        const wrapper = document.createElement('div');
        wrapper.className = `nm-message nm-message-${role}`;

        if (role === 'ai') {
            wrapper.innerHTML = `
                <div class="nm-avatar">psychology</div>
                <div class="nm-bubble">${escapeHTML(text)}</div>
            `;
        } else {
            wrapper.innerHTML = `<div class="nm-bubble">${escapeHTML(text)}</div>`;
        }

        msgs.appendChild(wrapper);
        scrollToBottom();
        return wrapper;
    }

    function appendError(text) {
        const msgs = document.getElementById('nm-messages');
        const el   = document.createElement('div');
        el.className = 'nm-error';
        el.textContent = '⚠ ' + text;
        msgs.appendChild(el);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const msgs = document.getElementById('nm-messages');
        const el   = document.createElement('div');
        el.className = 'nm-typing';
        el.id = 'nm-typing';
        el.innerHTML = `
            <div class="nm-avatar">psychology</div>
            <div class="nm-typing-bubble">
                <span class="nm-typing-dot"></span>
                <span class="nm-typing-dot"></span>
                <span class="nm-typing-dot"></span>
            </div>
        `;
        msgs.appendChild(el);
        scrollToBottom();
    }

    function hideTypingIndicator() {
        const el = document.getElementById('nm-typing');
        if (el) el.remove();
    }

    function scrollToBottom() {
        const msgs = document.getElementById('nm-messages');
        msgs.scrollTop = msgs.scrollHeight;
    }

    // ────────────────────────────────────────────────────
    // ❽  GROQ API CALL (OpenAI-compatible)
    // ────────────────────────────────────────────────────
    async function sendToLLM(userMessage, isRetry = false) {
        if (GROQ_API_KEY === 'YOUR_GROQ_KEY_HERE' || !GROQ_API_KEY.trim()) {
            throw new Error('API key not configured. Please add your Groq key to chatbot.js.');
        }

        // Add user turn to history (only on first attempt)
        if (!isRetry) {
            conversationHistory.push({
                role: 'user',
                content: userMessage
            });
        }

        // Build messages array: system prompt + conversation history
        const messages = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...conversationHistory
        ];

        const requestBody = {
            model: GROQ_MODEL,
            messages: messages,
            temperature: 0.8,
            max_tokens: 200,
            top_p: 0.95
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg  = errData?.error?.message || `HTTP ${response.status}`;

            // Always log the raw API error for debugging
            console.warn('[NeuroBot] Groq API error:', response.status, errData);

            if (response.status === 429) {
                // Rate limit — auto-retry once after 3 seconds
                if (!isRetry) {
                    console.log('[NeuroBot] Rate limit hit — retrying in 3 seconds…');
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    return sendToLLM(userMessage, true);
                }
                throw new Error("Rate-limited. Please wait a moment before sending another message.");
            } else if (response.status === 400) {
                throw new Error(`Invalid request: ${errMsg}`);
            } else if (response.status === 401) {
                throw new Error('API key invalid. Check your Groq key in chatbot.js.');
            } else if (response.status === 413) {
                throw new Error('Message too long. Try a shorter message.');
            } else {
                throw new Error(`API error ${response.status}: ${errMsg}`);
            }
        }

        const data  = await response.json();
        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
            console.warn('[NeuroBot] Empty reply from Groq:', JSON.stringify(data, null, 2));
            throw new Error("I couldn't generate a response. Please try again.");
        }

        // Add assistant reply to history (keeps multi-turn context)
        conversationHistory.push({
            role: 'assistant',
            content: reply
        });

        return reply.trim();
    }

    // ────────────────────────────────────────────────────
    // ❾  SEND FLOW
    // ────────────────────────────────────────────────────
    async function handleSend() {
        const input   = document.getElementById('nm-input');
        const sendBtn = document.getElementById('nm-send');
        const message = input.value.trim();

        if (!message || isTyping) return;

        input.value = '';
        sendBtn.disabled = true;
        isTyping = true;

        appendMessage('user', message);
        showTypingIndicator();

        try {
            const reply = await sendToLLM(message);
            hideTypingIndicator();
            appendMessage('ai', reply);
        } catch (err) {
            hideTypingIndicator();
            // Remove the failed user message from history so context isn't corrupted
            conversationHistory.pop();
            appendError(err.message || 'Something went wrong. Please try again.');
            console.error('[NeuroBot]', err);
        } finally {
            isTyping = false;
            input.focus();
        }
    }

    // ────────────────────────────────────────────────────
    // ❿  EVENT LISTENERS
    // ────────────────────────────────────────────────────
    function attachEvents() {
        document.getElementById('nm-fab').addEventListener('click', openPanel);
        document.getElementById('nm-close').addEventListener('click', closePanel);
        document.getElementById('nm-send').addEventListener('click', handleSend);

        const input = document.getElementById('nm-input');

        input.addEventListener('input', () => {
            const sendBtn = document.getElementById('nm-send');
            sendBtn.disabled = input.value.trim().length === 0;
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        });

        // Close panel on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isOpen) closePanel();
        });

        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            const panel = document.getElementById('nm-panel');
            const fab   = document.getElementById('nm-fab');
            if (isOpen && !panel.contains(e.target) && !fab.contains(e.target)) {
                closePanel();
            }
        });
    }

    // ────────────────────────────────────────────────────
    // ⓫  UTILITY
    // ────────────────────────────────────────────────────
    function escapeHTML(str) {
        return str
            .replace(/&/g,  '&amp;')
            .replace(/</g,  '&lt;')
            .replace(/>/g,  '&gt;')
            .replace(/"/g,  '&quot;')
            .replace(/\n/g, '<br>');
    }

    // ────────────────────────────────────────────────────
    // ⓬  INIT
    // ────────────────────────────────────────────────────
    function initChatbot() {
        injectCSS();
        buildWidget();
        attachEvents();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatbot);
    } else {
        initChatbot(); // already loaded
    }

})();
