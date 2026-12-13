import { Bot, Menu, Plus, Sparkles, UserRound } from "lucide-react";
import Composer from "./Composer.jsx";
import MessageContent from "./MessageContent.jsx";

export default function ChatScreen({ user, messages, loading, onMenu, onNewChat, onSend, messageEndRef }) {
  return (
    <main className="chat-screen">
      <header className="topbar chat-topbar">
        <button type="button" className="icon-button menu-button" aria-label="Open navigation menu" onClick={onMenu}><Menu size={21} /></button>
        <div className="chat-heading">
          <span className="assistant-mark"><Sparkles size={15} /></span>
          <div><span className="chat-title">AI assistant</span><span className="chat-subtitle">YOUR CHATT CONVERSATION</span></div>
        </div>
        <div className="topbar-actions">
          <button type="button" className="new-chat-button" onClick={onNewChat}><Plus size={16} /><span>New chat</span></button>
          <button type="button" className="profile-button" aria-label="Open account and navigation" title={user.email} onClick={onMenu}>{user.email?.slice(0, 1).toUpperCase() || "U"}</button>
        </div>
      </header>
      <section className="conversation" aria-label="Conversation">
        {messages.length === 0 ? (
          <div className="empty-conversation"><div className="empty-icon"><Bot size={23} /></div><h2>Let’s find your next thought.</h2><p>Ask a question, explore an idea, or start wherever you are.</p></div>
        ) : messages.map((message, index) => (
          <article className={`message-row ${message.role === "user" ? "message-user" : "message-assistant"}`} key={`${index}-${message.content.slice(0, 18)}`}>
            <div className={`message-avatar ${message.role === "user" ? "user-avatar" : ""}`} aria-hidden="true">
              {message.role === "user" ? <UserRound size={15} /> : <Sparkles size={15} />}
            </div>
            <div className="message-body">
              <span className="message-author">{message.role === "user" ? "YOU" : "CHATT"}</span>
              <div className={`message-bubble ${message.role === "user" ? "user-bubble" : "assistant-bubble"}`}>
                <MessageContent text={message.content} />
              </div>
            </div>
          </article>
        ))}
        {loading && <div className="message-row message-assistant"><div className="message-avatar"><Sparkles size={15} /></div><div className="message-body"><span className="message-author">CHATT IS THINKING</span><div className="message-bubble assistant-bubble typing-bubble"><i /><i /><i /></div></div></div>}
        <div ref={messageEndRef} />
      </section>
      <footer className="chat-compose"><Composer onSend={onSend} disabled={loading} /></footer>
    </main>
  );
}
