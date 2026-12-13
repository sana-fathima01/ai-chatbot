import { Menu, Sparkles } from "lucide-react";
import Composer from "./Composer.jsx";

export default function HomeScreen({ user, onMenu, onSend }) {
  return (
    <main className="home-screen">
      <header className="topbar">
        <button type="button" className="icon-button menu-button" aria-label="Open navigation menu" onClick={onMenu}><Menu size={21} /></button>
        <a className="wordmark" href="#" aria-label="Chatt AI"><span className="brand-mark"><Sparkles size={16} /></span> chatt<span className="wordmark-ai">.ai</span></a>
        <div className="topbar-actions">
          <span className="online-indicator"><i /> READY TO HELP</span>
          <button type="button" className="profile-button" aria-label="Open account and navigation" title={user.email} onClick={onMenu}>{user.email?.slice(0, 1).toUpperCase() || "U"}</button>
        </div>
      </header>

      <section className="welcome-stage">
        <div className="hero-glow" aria-hidden="true"><div className="hero-orb"><div className="hero-orb-core" /></div></div>
        <div className="hero-content">
          <h1>HI THERE<span className="hero-period">.</span></h1>
          <p className="hero-subtitle">What do you want to <span>chat about today?</span></p>
        </div>
      </section>

      <footer className="home-compose"><Composer onSend={onSend} compact /></footer>
    </main>
  );
}
