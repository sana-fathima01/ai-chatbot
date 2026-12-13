import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import AuthScreen from "./components/AuthScreen.jsx";
import ChatScreen from "./components/ChatScreen.jsx";
import HomeScreen from "./components/HomeScreen.jsx";
import NavigationDrawer from "./components/NavigationDrawer.jsx";
import { auth } from "./firebase.js";

function createConversation() {
  return { id: crypto.randomUUID(), title: "New conversation", messages: [], updatedAt: Date.now() };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [screen, setScreen] = useState("home");
  const [loadedUid, setLoadedUid] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(false);
  const messageEndRef = useRef(null);

  useEffect(() => onAuthStateChanged(auth, (nextUser) => {
    setUser(nextUser);
    setAuthReady(true);
    setDrawerOpen(false);
    if (!nextUser) {
      setLoadedUid(null);
      setChats([]);
      setActiveId(null);
      setScreen("home");
    }
  }), []);

  useEffect(() => {
    if (!user) return;
    setLoadedUid(null);
    const storageKey = `chatt-conversations-${user.uid}`;
    const legacyStorageKey = `verdant-conversations-${user.uid}`;
    let stored = localStorage.getItem(storageKey);
    if (!stored) {
      stored = localStorage.getItem(legacyStorageKey);
      if (stored) {
        localStorage.setItem(storageKey, stored);
        localStorage.removeItem(legacyStorageKey);
      }
    }
    let restored = [];
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) restored = parsed.filter((chat) =>
          chat &&
          typeof chat.id === "string" &&
          Array.isArray(chat.messages) &&
          chat.messages.every((message) =>
            message &&
            ["user", "assistant"].includes(message.role) &&
            typeof message.content === "string"
          )
        );
      } catch {
        localStorage.removeItem(storageKey);
      }
    }
    setChats(restored);
    setActiveId(restored[0]?.id || null);
    setLoadedUid(user.uid);
    setScreen("home");
  }, [user]);

  useEffect(() => {
    if (user && loadedUid === user.uid) localStorage.setItem(`chatt-conversations-${user.uid}`, JSON.stringify(chats));
  }, [chats, loadedUid, user]);

  const activeChat = useMemo(() => chats.find((chat) => chat.id === activeId) || null, [chats, activeId]);
  const messages = activeChat?.messages || [];

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const newChat = useCallback(() => {
    const chat = createConversation();
    setChats((current) => [chat, ...current]);
    setActiveId(chat.id);
    setScreen("chat");
    setDrawerOpen(false);
  }, []);

  const deleteChat = useCallback((chatId) => {
    const chat = chats.find((item) => item.id === chatId);
    if (!chat || !window.confirm(`Delete "${chat.title || "this conversation"}"? This cannot be undone.`)) return;

    const remaining = chats.filter((item) => item.id !== chatId);
    setChats(remaining);
    if (activeId === chatId) {
      setActiveId(remaining[0]?.id || null);
      setScreen(remaining.length ? "chat" : "home");
    }
  }, [activeId, chats]);

  const updateChat = useCallback((chatId, nextMessages) => {
    setChats((current) => current.map((chat) => {
      if (chat.id !== chatId) return chat;
      const firstUserMessage = nextMessages.find((message) => message.role === "user")?.content || "";
      return {
        ...chat,
        messages: nextMessages,
        title: chat.title === "New conversation" && firstUserMessage ? firstUserMessage.replace(/\s+/g, " ").slice(0, 36) : chat.title,
        updatedAt: Date.now(),
      };
    }).sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  const sendMessage = useCallback(async (content, { newConversation = false } = {}) => {
    const text = content.trim();
    if (!text || loading || !user) return null;

    let chat = newConversation ? null : chats.find((item) => item.id === activeId);
    if (!chat) {
      chat = createConversation();
      setChats((current) => [chat, ...current]);
      setActiveId(chat.id);
    }
    const chatId = chat.id;
    const nextMessages = [...chat.messages, { role: "user", content: text }];
    updateChat(chatId, nextMessages);
    setScreen("chat");
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant could not respond.");
      const fullMessages = [...nextMessages, { role: "assistant", content: data.reply }];
      updateChat(chatId, fullMessages);
      return data.reply;
    } catch (error) {
      updateChat(chatId, [...nextMessages, { role: "assistant", content: `I couldn’t complete that request: ${error.message}` }]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [activeId, chats, loading, updateChat, user]);

  if (!authReady) return <main className="boot-screen"><div className="boot-mark" /><span>FINDING YOUR SPACE</span></main>;
  if (!user) return <AuthScreen />;

  return (
    <div className="app-backdrop">
      {screen === "home" && <HomeScreen user={user} onMenu={() => setDrawerOpen(true)} onSend={(text) => sendMessage(text, { newConversation: true })} />}
      {screen === "chat" && <ChatScreen user={user} messages={messages} loading={loading} onMenu={() => setDrawerOpen(true)} onNewChat={newChat} onSend={(text) => sendMessage(text)} messageEndRef={messageEndRef} />}
      <NavigationDrawer
        open={drawerOpen}
        chats={chats}
        activeId={activeId}
        user={user}
        onClose={() => setDrawerOpen(false)}
        onNewChat={newChat}
        onSelectChat={(id) => { setActiveId(id); setScreen("chat"); setDrawerOpen(false); }}
        onDeleteChat={deleteChat}
        onLogout={() => signOut(auth)}
      />
    </div>
  );
}
