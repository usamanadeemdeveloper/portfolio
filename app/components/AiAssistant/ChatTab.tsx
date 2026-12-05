"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import {
  CalendarDaysIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardDocumentIcon,
  CodeBracketSquareIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { chatMarkdownComponents } from "./chatMarkdown";
import { ChatMessage } from "./types";

type StarterPrompt = {
  id: string;
  text: string;
};

type ChatTabProps = {
  ownerName: string;
  starterPrompts: StarterPrompt[];
  messages: ChatMessage[];
  input: string;
  isStreaming: boolean;
  isOpen: boolean;
  error: string | null;
  onInputChange: (value: string) => void;
  onSendMessage: (text: string) => void;
};

const PROMPT_ICONS: Record<string, typeof UserIcon> = {
  summary: UserIcon,
  projects: CodeBracketSquareIcon,
  availability: CalendarDaysIcon,
  contact: DocumentTextIcon,
};

export function ChatTab({
  ownerName,
  starterPrompts,
  messages,
  input,
  isStreaming,
  isOpen,
  error,
  onInputChange,
  onSendMessage,
}: ChatTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: isStreaming ? "auto" : "smooth",
    });
  }, [messages, isStreaming]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSendMessage(input);
  }

  async function handleCopy(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4 pt-1">
            <div className="rounded-2xl border border-blue-400/20 bg-blue-500/5 p-3.5">
              <p className="text-xs leading-relaxed text-white/75">
                In a hurry? Ask anything about{" "}
                <span className="font-medium text-white">{ownerName}</span>
                &apos;s experience, stack, projects, or availability, or tap a
                shortcut below:
              </p>
            </div>
            <div className="space-y-2">
              {starterPrompts.map((prompt) => {
                const Icon = PROMPT_ICONS[prompt.id] ?? SparklesIcon;
                return (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => onSendMessage(prompt.text)}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-xs text-white/85 hover:border-blue-400/40 hover:bg-blue-500/10 transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-blue-400" />
                      <span className="leading-snug">{prompt.text}</span>
                    </span>
                    <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-white/30 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-400" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isLastAssistant =
              msg.role === "assistant" && idx === messages.length - 1;

            if (msg.role === "user") {
              return (
                <div key={idx} className="flex justify-end">
                  <div className="max-w-[84%] rounded-2xl rounded-br-sm bg-gradient-to-br from-blue-600 to-blue-700 px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-md">
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <div key={idx} className="flex items-start gap-2.5">
                <Image
                  src="/ai-avatar.jpeg"
                  alt={`${ownerName} AI Avatar`}
                  width={24}
                  height={24}
                  className="mt-0.5 h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-blue-400/35"
                />

                <div className="group relative max-w-[85%] rounded-2xl rounded-tl-sm border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-xs leading-relaxed text-white/90 shadow-sm">
                  {msg.content ? (
                    <div>
                      <ReactMarkdown components={chatMarkdownComponents}>
                        {msg.content}
                      </ReactMarkdown>
                      {isStreaming && isLastAssistant ? (
                        <span
                          aria-hidden="true"
                          className="mt-1 inline-block h-3.5 w-1.5 animate-pulse rounded-xs bg-blue-400 align-middle"
                        />
                      ) : (
                        <div className="mt-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.content, idx)}
                            aria-label="Copy response"
                            title="Copy response"
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-white/40 hover:bg-white/10 hover:text-white/80 transition-colors cursor-pointer"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <CheckIcon className="h-3 w-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <ClipboardDocumentIcon className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 py-0.5 text-white/50">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce" />
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-white/10 p-4">
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 pl-3.5 transition-all focus-within:border-blue-500/60 focus-within:ring-2 focus-within:ring-blue-500/15">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Ask about skills, projects, availability..."
            disabled={isStreaming}
            className="flex-1 bg-transparent text-xs text-white placeholder-white/40 outline-none"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            aria-label="Send message"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
          </button>
        </div>
      </form>
    </>
  );
}
