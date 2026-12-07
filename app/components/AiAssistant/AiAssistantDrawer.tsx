"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  BoltIcon,
  ChatBubbleLeftRightIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ChatTab } from "./ChatTab";
import { QuickActionsTab } from "./QuickActionsTab";
import {
  AiAssistantDrawerProps,
  ChatMessage,
  LANGUAGE_OPTIONS,
  type PreferredLanguage,
} from "./types";
import { OPEN_AI_DRAWER_EVENT } from "@/app/lib/testimonials/reviewBridge";
import {
  trackAiDrawerOpened,
  trackAiQuestionAsked,
} from "@/app/lib/analytics";

export default function AiAssistantDrawer({
  ownerName,
  projects,
}: AiAssistantDrawerProps) {
  const firstName = ownerName.split(" ")[0] || "Usama";

  const starterPrompts = useMemo(
    () => [
      {
        id: "summary",
        text: `Summarize ${firstName}'s experience in 30 seconds`,
      },
      {
        id: "projects",
        text: "What are his strongest Next.js & full-stack projects?",
      },
      {
        id: "jd_fit",
        text: "I have a job description or project brief — check fit",
      },
      {
        id: "availability",
        text: "Is he currently available for work or consulting?",
      },
      {
        id: "testimonial",
        text: "Help me write & submit a testimonial",
      },
    ],
    [firstName]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "actions">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preferredLanguage, setPreferredLanguage] =
    useState<PreferredLanguage>("auto");

  const abortControllerRef = useRef<AbortController | null>(null);
  const sendMessageRef = useRef<(text: string) => void>(() => {});

  useEffect(() => {
    const handleOpenDrawer = (e: Event) => {
      const custom = e as CustomEvent<{ initialPrompt?: string } | undefined>;
      setIsOpen(true);
      setActiveTab("chat");
      trackAiDrawerOpened("event");
      const initialPrompt = custom.detail?.initialPrompt?.trim();
      if (initialPrompt) {
        setTimeout(() => sendMessageRef.current(initialPrompt), 80);
      }
    };

    window.addEventListener(OPEN_AI_DRAWER_EVENT, handleOpenDrawer);
    return () =>
      window.removeEventListener(OPEN_AI_DRAWER_EVENT, handleOpenDrawer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => {
          if (!prev) trackAiDrawerOpened("shortcut");
          return !prev;
        });
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function handleClear() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setMessages([]);
    setError(null);
    setIsStreaming(false);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    trackAiQuestionAsked(trimmed.length);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError(null);
    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          preferredLanguage,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          data?.error || "Unable to get a response right now. Please try again."
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Empty response stream.");
      }

      const decoder = new TextDecoder();
      let targetText = "";
      let displayedLength = 0;
      let streamDone = false;

      const updateAssistantMessage = (content: string) => {
        setMessages((prev) => {
          if (prev.length === 0) return prev;
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content,
          };
          return updated;
        });
      };

      const drainTimer = setInterval(() => {
        if (controller.signal.aborted) {
          clearInterval(drainTimer);
          return;
        }
        if (displayedLength < targetText.length) {
          const backlog = targetText.length - displayedLength;
          const step = backlog > 80 ? Math.ceil(backlog / 6) : 4;
          displayedLength = Math.min(targetText.length, displayedLength + step);
          updateAssistantMessage(targetText.slice(0, displayedLength));
        } else if (streamDone) {
          clearInterval(drainTimer);
        }
      }, 18);

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          targetText += decoder.decode(value, { stream: true });
        }
        targetText += decoder.decode();
        streamDone = true;

        while (displayedLength < targetText.length && !controller.signal.aborted) {
          await new Promise((r) => setTimeout(r, 20));
        }
      } finally {
        clearInterval(drainTimer);
      }

      if (!targetText.trim()) {
        updateAssistantMessage(
          "I couldn't generate a response for that. Try asking about specific projects, skills, or availability."
        );
      } else if (!controller.signal.aborted) {
        updateAssistantMessage(targetText);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const msg =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsStreaming(false);
    }
  }

  sendMessageRef.current = (text: string) => {
    void sendMessage(text);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          trackAiDrawerOpened("button");
        }}
        aria-label={`Open Ask ${firstName} AI assistant`}
        className="group fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full border border-blue-400/35 bg-slate-900/90 pl-2 pr-4 py-2 text-sm font-medium text-white shadow-[0_0_28px_rgba(37,99,235,0.28)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/70 hover:bg-slate-900 hover:shadow-[0_0_34px_rgba(59,130,246,0.42)] cursor-pointer"
      >
        <div className="relative h-8 w-8 shrink-0">
          <Image
            src="/ai-avatar.jpeg"
            alt={`${firstName} AI Avatar`}
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-blue-400/50 transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-slate-900 bg-emerald-400" />
          </span>
        </div>
        <span className="hidden sm:inline tracking-tight">
          Ask {firstName} AI
        </span>
        <kbd className="hidden md:inline-flex items-center rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-white/60">
          ⌘K
        </kbd>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              role="dialog"
              aria-modal="true"
              aria-label={`Ask ${firstName} AI Drawer`}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#070E1E]/95 text-foreground shadow-2xl backdrop-blur-2xl"
            >
              {/* Header */}
              <div className="bg-gradient-to-b from-blue-950/40 to-transparent border-b border-white/10 px-5 pt-4 pb-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Image
                      src="/ai-avatar.jpeg"
                      alt={`${firstName} AI Avatar`}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-xl object-cover ring-1 ring-blue-400/40 shadow-md"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-white tracking-tight">
                          Ask {firstName} AI
                        </h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Live
                        </span>
                      </div>
                      <p className="text-[11px] text-white/50">
                        Voice + Multilingual · Grounded in Sanity
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {messages.length > 0 && activeTab === "chat" && (
                      <button
                        type="button"
                        onClick={handleClear}
                        title="Clear conversation"
                        aria-label="Clear conversation"
                        className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      aria-label="Close drawer"
                      className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Segmented Pill Tabs */}
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveTab("chat")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      activeTab === "chat"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
                    <span>Ask AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("actions")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      activeTab === "actions"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <BoltIcon className="h-3.5 w-3.5" />
                    <span>Quick Actions</span>
                  </button>
                </div>

                {/* Language Selector Pills */}
                {activeTab === "chat" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      Language
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {LANGUAGE_OPTIONS.map((lang) => {
                        const isActive = preferredLanguage === lang.id;
                        return (
                          <button
                            key={lang.id}
                            type="button"
                            onClick={() => setPreferredLanguage(lang.id)}
                            aria-pressed={isActive}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? "bg-blue-600/30 text-blue-200 border border-blue-400/40"
                                : "text-white/50 hover:bg-white/5 hover:text-white border border-transparent"
                            }`}
                          >
                            {lang.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {activeTab === "chat" ? (
                <ChatTab
                  ownerName={ownerName}
                  starterPrompts={starterPrompts}
                  messages={messages}
                  input={input}
                  isStreaming={isStreaming}
                  isOpen={isOpen}
                  error={error}
                  preferredLanguage={preferredLanguage}
                  onInputChange={setInput}
                  onSendMessage={(text) => void sendMessage(text)}
                  onCloseDrawer={() => setIsOpen(false)}
                />
              ) : (
                <QuickActionsTab
                  projects={projects}
                  onNavigate={() => setIsOpen(false)}
                />
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
