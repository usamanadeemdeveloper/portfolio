"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, PreferredLanguage } from "@/app/components/AiAssistant/types";
import { OPEN_AI_DRAWER_EVENT } from "@/app/lib/testimonials/reviewBridge";
import {
  trackAiDrawerOpened,
  trackAiQuestionAsked,
} from "@/app/lib/analytics";

export function usePortfolioChat() {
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

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setMessages([]);
    setError(null);
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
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
            data?.error ||
              "Unable to get a response right now. Please try again."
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
            displayedLength = Math.min(
              targetText.length,
              displayedLength + step
            );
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

          while (
            displayedLength < targetText.length &&
            !controller.signal.aborted
          ) {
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
    },
    [isStreaming, messages, preferredLanguage]
  );

  useEffect(() => {
    sendMessageRef.current = (text: string) => {
      void sendMessage(text);
    };
  }, [sendMessage]);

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

  return {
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
  };
}
