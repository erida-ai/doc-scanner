import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ChatMessage } from "../types";
import { MarkdownMessage } from "./MarkdownMessage";

interface Props {
  quickQuestions: string[];
  chatLog:        ChatMessage[];
  loading:        boolean;
  onAsk:          (question: string) => void;
}

export function ChatPanel({ quickQuestions, chatLog, loading, onAsk }: Props) {
  const [input, setInput] = useState("");

  function handleQuick(q: string) {
    onAsk(q);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim()) {
      onAsk(input.trim());
      setInput("");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-200">Задайте въпрос</h2>

      {/* Бързи въпроси */}
      <div className="grid grid-cols-1 gap-2">
        {quickQuestions.map((q) => (
          <button
            key={q}
            onClick={() => handleQuick(q)}
            disabled={loading}
            className="text-left px-4 py-3 rounded-lg text-sm
                       bg-brand-panel border border-brand-border text-gray-300
                       hover:border-brand-green/50 hover:text-white
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-150"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Свободен въпрос */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Или напишете свой въпрос..."
          maxLength={1000}
          className="flex-1 bg-brand-panel border border-brand-border rounded-lg
                     px-4 py-3 text-sm text-white placeholder-gray-500
                     focus:outline-none focus:border-brand-green/60
                     transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-3 rounded-lg bg-brand-green/20 border border-brand-green/40
                     text-brand-green text-sm font-medium
                     hover:bg-brand-green/30 disabled:opacity-40
                     transition-all"
        >
          ↵
        </button>
      </form>

      {/* Chat history */}
      <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
        {loading && (
          <div className="text-brand-green text-sm animate-pulse font-mono">
            Gemini отговаря...
          </div>
        )}
        <AnimatePresence>
          {[...chatLog].reverse().map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-1.5"
            >
              <p className="text-xs text-gray-400">
                <span className="text-brand-green font-medium">Въпрос:</span> {msg.question}
              </p>
              <div className="bg-brand-panel border border-brand-border rounded-lg p-3 text-sm">
                <MarkdownMessage content={msg.answer} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
