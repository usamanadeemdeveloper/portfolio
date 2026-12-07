"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  CalendarDaysIcon,
  ChatBubbleBottomCenterTextIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardDocumentIcon,
  CodeBracketSquareIcon,
  DocumentMagnifyingGlassIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { chatMarkdownComponents } from "./chatMarkdown";
import { ChatMessage, type PreferredLanguage } from "./types";
import { parseAgentMessage } from "./agentMessageParser";
import { VoiceMicControl } from "./VoiceMicControl";
import {
  executeAgentAction,
  getAgentActionMeta,
} from "./actionRegistry";
import { useTechFilter } from "@/app/components/TechFilterContext";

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
  preferredLanguage: PreferredLanguage;
  onInputChange: (value: string) => void;
  onSendMessage: (text: string) => void;
  onCloseDrawer: () => void;
};

const PROMPT_ICONS: Record<string, typeof UserIcon> = {
  summary: UserIcon,
  projects: CodeBracketSquareIcon,
  availability: CalendarDaysIcon,
  jd_fit: DocumentMagnifyingGlassIcon,
  contact: DocumentTextIcon,
  testimonial: ChatBubbleBottomCenterTextIcon,
};

export function ChatTab({
  ownerName,
  starterPrompts,
  messages,
  input,
  isStreaming,
  isOpen,
  error,
  preferredLanguage,
  onInputChange,
  onSendMessage,
  onCloseDrawer,
}: ChatTabProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { setSelectedTech } = useTechFilter();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [input]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: isStreaming ? "auto" : "smooth",
    });
  }, [messages, isStreaming]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && input.trim()) {
        onSendMessage(input);
      }
    }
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

  function navigateToSection(sectionId: string) {
    if (pathname === "/") {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(`/#${sectionId}`);
    }
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4 pt-1">
            <div className="rounded-2xl border border-blue-400/20 bg-blue-500/5 p-3.5">
              <p className="text-xs leading-relaxed text-white/75">
                Ask or speak in any language (English, اردو, Roman Urdu) about{" "}
                <span className="font-medium text-white">{ownerName}</span>
                —paste a job description, scope a project, or draft a review:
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
                  <div className="max-w-[84%] rounded-2xl rounded-br-sm bg-gradient-to-br from-blue-600 to-blue-700 px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-md whitespace-pre-wrap break-words">
                    {msg.content}
                  </div>
                </div>
              );
            }

            const { cleanContent, actions, followUpChips } = parseAgentMessage(
              msg.content
            );

            return (
              <div key={idx} className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <Image
                    src="/ai-avatar.jpeg"
                    alt={`${ownerName} AI Avatar`}
                    width={24}
                    height={24}
                    className="mt-0.5 h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-blue-400/35"
                  />

                  <div className="group relative min-w-0 max-w-[85%] overflow-hidden rounded-2xl rounded-tl-sm border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-xs leading-relaxed text-white/90 shadow-sm break-words">
                    {cleanContent || actions.length > 0 ? (
                      <div>
                        {cleanContent && (
                          <ReactMarkdown components={chatMarkdownComponents}>
                            {cleanContent}
                          </ReactMarkdown>
                        )}

                        {actions.map((action, actionIdx) => {
                          const { title, buttonLabel, Icon } =
                            getAgentActionMeta(action);
                          return (
                            <div
                              key={`${action.type}-${actionIdx}`}
                              className="mt-3 rounded-xl border border-blue-400/30 bg-blue-600/10 p-3 space-y-2"
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
                                <Icon className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                                <span>{title}</span>
                              </div>
                              {action.type === "open_review_form" &&
                                action.payload.quote && (
                                  <p className="text-[11px] italic text-white/75 line-clamp-3">
                                    &ldquo;{action.payload.quote}&rdquo;
                                  </p>
                                )}
                              <button
                                type="button"
                                onClick={() =>
                                  executeAgentAction(action, {
                                    setSelectedTech,
                                    onCloseDrawer,
                                    navigateToSection,
                                  })
                                }
                                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-[11px] font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                              >
                                <span>{buttonLabel}</span>
                                <ChevronRightIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}

                        {isStreaming && isLastAssistant ? (
                          <span
                            aria-hidden="true"
                            className="mt-1 inline-block h-3.5 w-1.5 animate-pulse rounded-xs bg-blue-400 align-middle"
                          />
                        ) : (
                          <div className="mt-1.5 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => void handleCopy(cleanContent, idx)}
                              aria-label="Copy response"
                              title="Copy response"
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-white/40 hover:bg-white/10 hover:text-white/80 transition-colors cursor-pointer"
                            >
                              {copiedIndex === idx ? (
                                <>
                                  <CheckIcon className="h-3 w-3 text-emerald-400" />
                                  <span className="text-emerald-400">
                                    Copied
                                  </span>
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

                {isLastAssistant && !isStreaming && followUpChips.length > 0 && (
                  <div className="pl-8 flex flex-wrap gap-1.5">
                    {followUpChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => onSendMessage(chip)}
                        className="rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-[11px] font-medium text-blue-200 hover:border-blue-400/60 hover:bg-blue-500/20 transition-colors cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {(error || voiceError) && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error || voiceError}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-white/15 bg-[#060C1A]/95 p-4"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-white/20 bg-slate-900/90 p-2 pl-3.5 shadow-inner transition-all focus-within:border-blue-400/80 focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-blue-500/25">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask or tap mic (EN, اردو, Roman)..."
            disabled={isStreaming}
            className="max-h-32 min-h-[24px] flex-1 resize-none bg-transparent py-1 text-sm leading-relaxed text-white placeholder-white/50 outline-none"
          />
          <VoiceMicControl
            preferredLanguage={preferredLanguage}
            disabled={isStreaming}
            onTranscriptReady={(text) => {
              setVoiceError(null);
              onSendMessage(text);
            }}
            onError={(msg) => setVoiceError(msg)}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/25 hover:bg-blue-500 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[10px] text-white/40">
          Tap mic to speak &amp; auto-send ·{" "}
          <kbd className="font-mono text-white/55">Enter</kbd> to send ·{" "}
          <kbd className="font-mono text-white/55">Shift + Enter</kbd> new line
        </p>
      </form>
    </>
  );
}
