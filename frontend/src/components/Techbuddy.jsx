import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { apiUrl } from '../api.js';

const suggestedQuestions = [
  'Which course is good for a beginner?',
  'What is included in Plus?',
  'How can my team connect with you?',
];

const MAX_CONVERSATION_MESSAGES = 20;

function Techbuddy() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, isSending, messages]);

  function startNewChat() {
    setMessages([]);
    setConversation([]);
    setDraft('');
    setError('');
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();

    if (!content || isSending) {
      return;
    }

    if (conversation.length >= MAX_CONVERSATION_MESSAGES) {
      setError('This chat has reached its conversation limit. Start a new chat to continue.');
      return;
    }

    const nextConversation = [...conversation, { role: 'user', content }];
    setMessages((current) => [...current, { role: 'user', content }]);
    setDraft('');
    setError('');
    setIsSending(true);

    try {
      const response = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextConversation }),
      });
      let data;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(data?.error || 'Techbuddy could not reply right now. Please try again.');
      }

      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Techbuddy returned an empty reply. Please try asking again.');
      }

      const reply = data.reply.trim();
      setConversation([...nextConversation, { role: 'assistant', content: reply }]);
      setMessages((current) => [...current, { role: 'assistant', content: reply }]);
    } catch (requestError) {
      const message =
        requestError instanceof TypeError
          ? 'Could not reach the TechMantra server. Check that the backend is running.'
          : requestError instanceof Error
            ? requestError.message
            : 'Techbuddy could not reply right now. Please try again.';
      setError(message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="techbuddy-root">
      {isOpen && (
        <section
          className="techbuddy-panel"
          id="techbuddy-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="techbuddy-title"
        >
          <header className="techbuddy-header">
            <span className="techbuddy-avatar"><Bot size={19} /></span>
            <div className="techbuddy-heading">
              <h2 id="techbuddy-title">Techbuddy</h2>
              <p>Your TechMantra learning assistant</p>
            </div>
            <div className="techbuddy-header-actions">
              <button
                className="techbuddy-icon-button"
                type="button"
                aria-label="Start a new chat"
                title="Start a new chat"
                disabled={isSending}
                onClick={startNewChat}
              >
                <RotateCcw size={16} />
              </button>
              <button
                className="techbuddy-icon-button"
                type="button"
                aria-label="Close Techbuddy"
                onClick={() => setIsOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
          </header>

          <div className="techbuddy-messages" role="log" aria-live="polite">
            <div className="techbuddy-welcome">
              <span className="techbuddy-sparkle"><Sparkles size={16} /></span>
              <p className="techbuddy-welcome-title">Hi, I’m Techbuddy.</p>
              <p>Ask me about courses, learning plans or finding your next skill.</p>
            </div>
            {messages.map((message, index) => (
              <div
                className={`techbuddy-message-row ${message.role === 'user' ? 'from-user' : 'from-assistant'}`}
                key={`${message.role}-${index}`}
              >
                {message.role === 'assistant' && (
                  <span className="techbuddy-message-avatar" aria-hidden="true">
                    <Bot size={14} />
                  </span>
                )}
                <p className="techbuddy-message">{message.content}</p>
              </div>
            ))}
            {isSending && (
              <div className="techbuddy-thinking" role="status">
                <LoaderCircle size={15} className="techbuddy-spinner" />
                Techbuddy is thinking…
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          {messages.length === 0 && (
            <div className="techbuddy-suggestions" aria-label="Suggested questions">
              {suggestedQuestions.map((question) => (
                <button
                  type="button"
                  key={question}
                  onClick={() => setDraft(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          {error && <p className="techbuddy-error" role="alert">{error}</p>}

          <form className="techbuddy-form" onSubmit={sendMessage}>
            <label className="visually-hidden" htmlFor="techbuddy-input">Message Techbuddy</label>
            <input
              id="techbuddy-input"
              ref={inputRef}
              type="text"
              value={draft}
              maxLength={1500}
              placeholder="Ask Techbuddy…"
              autoComplete="off"
              disabled={isSending}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim() || isSending}
            >
              {isSending ? <LoaderCircle size={17} className="techbuddy-spinner" /> : <Send size={17} />}
            </button>
          </form>
          <p className="techbuddy-disclaimer">AI can make mistakes. Don’t share private information.</p>
        </section>
      )}

      <button
        className={`techbuddy-launcher ${isOpen ? 'is-hidden' : ''}`}
        type="button"
        aria-label="Open Techbuddy chat"
        aria-expanded={isOpen}
        aria-controls="techbuddy-panel"
        onClick={() => setIsOpen(true)}
      >
        <span className="techbuddy-launcher-icon"><MessageCircle size={20} /></span>
        <span>Ask Techbuddy</span>
      </button>
    </div>
  );
}

export default Techbuddy;
