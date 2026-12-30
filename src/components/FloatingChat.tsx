"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { MessageSquare, Send, X } from "lucide-react";
import { useScrollLock } from "@/components/providers/SmoothScrollProvider";

export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<
    { role: string; parts: { text: string }[] }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMsg = message;
    setMessage("");
    setHistory((prev) => [
      ...prev,
      { role: "user", parts: [{ text: userMsg }] },
    ]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, history }),
      });

      const data = await res.json();
      if (data.reply) {
        setHistory((prev) => [
          ...prev,
          { role: "model", parts: [{ text: data.reply }] },
        ]);
      } else if (data.error) {
        setHistory((prev) => [
          ...prev,
          { role: "model", parts: [{ text: String(data.error) }] },
        ]);
      }
    } catch {
      setHistory((prev) => [
        ...prev,
        {
          role: "model",
          parts: [
            {
              text: "Our cutting-desk assistant is temporarily unavailable. Please WhatsApp us at +91 98185 55220.",
            },
          ],
        },
      ]);
    }

    setIsLoading(false);
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            aria-label="Open textile cutting-desk assistant"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { scale: 0.94, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { scale: 0.94, opacity: 0 }
            }
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-[90] min-w-[52px] min-h-[52px] bg-pine text-[#EAE6DD] rounded-full flex items-center justify-center border border-[#EAE6DD]/20 hover:bg-pineHover active:scale-[0.97] transition-[background-color,transform] duration-200"
          >
            <MessageSquare size={21} strokeWidth={1.6} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[95] bg-[#1C1A18]/40"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Fabriclicious textile assistant"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.96 }
              }
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="fixed bottom-6 right-6 z-[100] w-[calc(100vw-3rem)] max-w-[370px] h-[500px] max-h-[80dvh] bg-[#EAE6DD] border border-[#ACA392] rounded-2xl flex flex-col overflow-hidden"
            >
              <div className="bg-[#1C1A18] text-[#E6E2D8] px-5 py-4 flex justify-between items-center">
                <div>
                  <h2 className="font-serif text-lg leading-tight">
                    Cutting-Desk Assistant
                  </h2>
                  <p className="font-mono text-[10px] text-[#CBC4B5] uppercase tracking-wider">
                    GSM • Yardage • Swatch Guidance
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close assistant"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#CBC4B5] hover:text-[#E6E2D8]"
                >
                  <X size={19} strokeWidth={1.6} />
                </button>
              </div>

              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 bg-[#E6E2D8]"
              >
                <div className="flex justify-start">
                  <div className="bg-[#EAE6DD] border border-[#CBC4B5] text-[#1C1A18] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed max-w-[88%]">
                    Ask about GSM weights, usable panna width, garment yardage
                    estimates, 10m+ 15% tier pricing, or 20m+ Mithila wholesale
                    rolls.
                  </div>
                </div>

                {history.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2.5 rounded-xl text-xs leading-relaxed max-w-[88%] ${
                        msg.role === "user"
                          ? "bg-pine text-[#EAE6DD]"
                          : "bg-[#EAE6DD] border border-[#CBC4B5] text-[#1C1A18]"
                      }`}
                    >
                      {msg.parts[0].text}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#EAE6DD] border border-[#CBC4B5] text-[#544E46] px-3.5 py-2.5 rounded-xl text-xs font-mono">
                      Checking bolt ledger...
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={sendMessage}
                className="p-3 bg-[#EAE6DD] border-t border-[#CBC4B5] flex gap-2"
              >
                <label htmlFor="floating-chat-input" className="sr-only">
                  Ask a fabric question
                </label>
                <input
                  id="floating-chat-input"
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask GSM or yardage needed..."
                  className="luxury-input flex-1 text-xs min-h-[44px]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={!message.trim() || isLoading}
                  className="min-w-[44px] min-h-[44px] rounded-lg bg-pine text-[#EAE6DD] inline-flex items-center justify-center disabled:opacity-40 hover:bg-pineHover transition-colors"
                >
                  <Send size={16} strokeWidth={1.6} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
