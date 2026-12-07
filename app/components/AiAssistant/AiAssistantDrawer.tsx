"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AiAssistantDrawerProps } from "./types";
import { usePortfolioChat } from "@/app/hooks/usePortfolioChat";
import { trackAiDrawerOpened } from "@/app/lib/analytics";

const AiDrawerPanel = dynamic(
  () => import("./AiDrawerPanel").then((m) => m.AiDrawerPanel),
  { ssr: false },
);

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
    [firstName],
  );

  const {
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    messages,
    input,
    setInput,
    isStreaming,
    error,
    preferredLanguage,
    setPreferredLanguage,
    sendMessage,
    handleClear,
  } = usePortfolioChat();

  const hasOpenedOrMessages = isOpen || messages.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          trackAiDrawerOpened("button");
        }}
        aria-label={`Ask ${firstName} AI`}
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
        <kbd
          aria-hidden="true"
          className="hidden md:inline-flex items-center rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-white/60"
        >
          ⌘K
        </kbd>
      </button>

      {hasOpenedOrMessages && (
        <AiDrawerPanel
          onSendMessage={(text) => void sendMessage(text)}
          setPreferredLanguage={setPreferredLanguage}
          preferredLanguage={preferredLanguage}
          onClose={() => setIsOpen(false)}
          starterPrompts={starterPrompts}
          setActiveTab={setActiveTab}
          isStreaming={isStreaming}
          ownerName={ownerName}
          firstName={firstName}
          activeTab={activeTab}
          onClear={handleClear}
          setInput={setInput}
          projects={projects}
          messages={messages}
          isOpen={isOpen}
          input={input}
          error={error}
        />
      )}
    </>
  );
}
