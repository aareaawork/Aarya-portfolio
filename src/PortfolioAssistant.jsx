import { useEffect, useRef, useState } from 'react'

const MAX_MESSAGE_LENGTH = 500
const SESSION_STORAGE_KEY = 'ask-aarya-session-v1'

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'model',
  text: "Hi! I'm Ask Aarya, Aarya's AI portfolio assistant. Ask me about her B.Tech journey, skills, projects, or how to get in touch.",
}

const SUGGESTED_QUESTIONS = [
  'What is Aarya studying?',
  'Tell me about her projects',
  'What skills is she exploring?',
  'How can I contact Aarya?',
]

function loadSessionMessages() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return [WELCOME_MESSAGE]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return [WELCOME_MESSAGE]
    return parsed.filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string'
    )
  } catch {
    return [WELCOME_MESSAGE]
  }
}

export default function PortfolioAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(loadSessionMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorInfo, setErrorInfo] = useState(null)

  const launcherRef = useRef(null)
  const inputRef = useRef(null)
  const messagesEndRef = useRef(null)

  // Save conversation for the current browser session only
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [messages])

  // Auto-scroll to newest message
  useEffect(() => {
    if (!isOpen) return
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading, isOpen])

  // Focus input when opened and close on Escape
  useEffect(() => {
    if (!isOpen) return

    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 120)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        launcherRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const sendMessage = async (rawText) => {
    if (isLoading) return

    const trimmed = rawText.trim()
    if (!trimmed) return

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setErrorInfo({
        message: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
        retryText: null,
      })
      return
    }

    const historyForApi = messages
      .filter((msg) => msg.id !== 'welcome')
      .slice(-8)
      .map((msg) => ({ role: msg.role, text: msg.text }))

    setErrorInfo(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'Unable to reach the assistant right now.'
        )
      }

      const now = Date.now()
      const userMsg = {
        id: `user-${now}`,
        role: 'user',
        text: trimmed,
      }
      const replyMsg = {
        id: `model-${now + 1}`,
        role: 'model',
        text: data.reply,
      }
      setMessages((prev) => [...prev, userMsg, replyMsg])
      setInput('')
    } catch (error) {
      setErrorInfo({
        message:
          error.message || 'Something went wrong. Please try again.',
        retryText: trimmed,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    sendMessage(input)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage(input)
    }
  }

  const handleClear = () => {
    if (isLoading) return
    setMessages([WELCOME_MESSAGE])
    setErrorInfo(null)
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    } catch {
      // Ignore
    }
  }

  const hasConversation = messages.length > 1

  return (
    <div className="assistant-root">
      {/* Expandable Chat Drawer */}
      <section
        id="ask-aarya-drawer"
        className={`assistant-drawer ${isOpen ? 'is-open' : ''}`}
        aria-label="Ask Aarya Portfolio Assistant"
        aria-hidden={!isOpen}
      >
        <header className="assistant-header">
          <div className="assistant-identity">
            <span className="assistant-status-dot" aria-hidden="true" />
            <div>
              <h2 className="assistant-title">Ask Aarya</h2>
              <p className="assistant-subtitle">Portfolio Assistant</p>
            </div>
          </div>

          <div className="assistant-header-actions">
            {hasConversation && (
              <button
                type="button"
                className="assistant-icon-btn"
                onClick={handleClear}
                disabled={isLoading}
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="assistant-close-btn"
              onClick={() => {
                setIsOpen(false)
                launcherRef.current?.focus()
              }}
              aria-label="Close assistant"
              title="Close (Esc)"
            >
              ×
            </button>
          </div>
        </header>

        <div
          className="assistant-messages"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`assistant-msg ${msg.role === 'user' ? 'is-user' : 'is-model'}`}
            >
              <div className="assistant-bubble">{msg.text}</div>
            </div>
          ))}

          {!hasConversation && !isLoading && (
            <div className="assistant-suggestions" aria-label="Suggested questions">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="suggestion-chip"
                  onClick={() => sendMessage(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="assistant-msg is-model" aria-label="Assistant is typing">
              <div className="assistant-typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {errorInfo && (
            <div className="assistant-error" role="alert">
              <span>{errorInfo.message}</span>
              {errorInfo.retryText && (
                <button
                  type="button"
                  className="assistant-retry-btn"
                  onClick={() => sendMessage(errorInfo.retryText)}
                  disabled={isLoading}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="assistant-input-bar" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            className="assistant-input"
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about skills, projects, or contact..."
            aria-label="Ask a question about Aarya's portfolio"
            disabled={isLoading || !isOpen}
          />
          <button
            type="submit"
            className="assistant-send-btn"
            disabled={isLoading || !input.trim() || !isOpen}
            aria-label="Send message"
          >
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>

      {/* Fixed Bottom-Right Launcher */}
      <button
        ref={launcherRef}
        type="button"
        className={`assistant-launcher ${isOpen ? 'is-open' : ''}`}
        aria-expanded={isOpen}
        aria-controls="ask-aarya-drawer"
        aria-label={isOpen ? 'Close Ask Aarya assistant' : 'Open Ask Aarya assistant'}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <svg
          className="launcher-icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3l1.65 4.35L18 9l-4.35 1.65L12 15l-1.65-4.35L6 9l4.35-1.65L12 3z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z"
            fill="currentColor"
          />
        </svg>
        <span className="launcher-label">Ask Aarya</span>
      </button>
    </div>
  )
}
