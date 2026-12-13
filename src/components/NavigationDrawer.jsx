import { LogOut, MessageCircle, MessageSquare, Plus, Trash2, X } from "lucide-react";

export default function NavigationDrawer({ open, chats, activeId, onClose, onNewChat, onSelectChat, onDeleteChat, onLogout, user }) {
  return (
    <>
      <button type="button" className={`drawer-backdrop ${open ? "drawer-backdrop-visible" : ""}`} aria-label="Close navigation" onClick={onClose} tabIndex={open ? 0 : -1} />
      <aside className={`navigation-drawer glass-panel ${open ? "navigation-drawer-open" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="drawer-heading">
          <a className="wordmark" href="#" aria-label="Chatt AI"><span className="brand-mark"><MessageCircle size={16} /></span> chatt<span className="wordmark-ai">.ai</span></a>
          <button type="button" className="icon-button" aria-label="Close navigation" onClick={onClose}><X size={18} /></button>
        </div>
        <button type="button" className="drawer-new-chat" onClick={onNewChat}><Plus size={17} /> New conversation</button>
        <div className="drawer-section-label">RECENT CHATS</div>
        <nav className="thread-list" aria-label="Recent conversations">
          {chats.length === 0 && <p className="empty-threads">Your conversations will appear here.</p>}
          {chats.map((chat) => (
            <div key={chat.id} className={`thread-item ${chat.id === activeId ? "thread-active" : ""}`}>
              <button type="button" className="thread-select" onClick={() => onSelectChat(chat.id)}>
                <MessageSquare size={15} /><span>{chat.title || "New conversation"}</span>
              </button>
              <button type="button" className="delete-thread" aria-label={`Delete ${chat.title || "conversation"}`} title="Delete conversation" onClick={() => onDeleteChat(chat.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </nav>
        <div className="drawer-account">
          <div className="profile-button drawer-avatar">{user.email?.slice(0, 1).toUpperCase() || "U"}</div>
          <div className="drawer-user"><strong>{user.email?.split("@")[0]}</strong><span>{user.email}</span></div>
          <button type="button" className="icon-button logout-button" aria-label="Sign out" title="Sign out" onClick={onLogout}><LogOut size={17} /></button>
        </div>
      </aside>
    </>
  );
}
