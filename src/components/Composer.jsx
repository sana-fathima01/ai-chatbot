import { useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function Composer({ onSend, disabled = false, compact = false }) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  function submit(event) {
    event.preventDefault();
    const message = value.trim();
    if (!message || disabled) return;
    onSend(message);
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <div className={`composer-wrap ${compact ? "composer-compact" : ""}`}>
      <form className="composer glass-panel" onSubmit={submit}>
        <textarea
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form.requestSubmit(); } }}
          placeholder={compact ? "Ask a quick question..." : "Message Chatt..."}
          aria-label="Message Chatt"
          rows={1}
          disabled={disabled}
        />
        <button type="submit" className="send-button" aria-label="Send message" disabled={disabled || !value.trim()}><ArrowUp size={19} /></button>
      </form>
      <div className="composer-footnote">{compact ? "Ask anything, whenever you need a hand." : "AI can make mistakes. Check important information."}</div>
    </div>
  );
}
