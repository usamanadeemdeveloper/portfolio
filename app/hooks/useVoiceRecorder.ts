"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LANGUAGE_OPTIONS,
  type PreferredLanguage,
} from "@/app/components/AiAssistant/types";

type SpeechRecognitionResultEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

type UseVoiceRecorderOptions = {
  preferredLanguage: PreferredLanguage;
  disabled?: boolean;
  onTranscriptReady: (text: string) => void;
  onError: (msg: string) => void;
};

export function useVoiceRecorder({
  preferredLanguage,
  disabled = false,
  onTranscriptReady,
  onError,
}: UseVoiceRecorderOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveCaption, setLiveCaption] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const liveTranscriptRef = useRef("");
  const cancelledRef = useRef(false);

  const langMeta =
    LANGUAGE_OPTIONS.find((l) => l.id === preferredLanguage) ??
    LANGUAGE_OPTIONS[0];

  const cleanupMedia = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const transcribeOrFallback = useCallback(
    async (audioBlob: Blob | null) => {
      const fallbackText = liveTranscriptRef.current.trim();

      if (audioBlob && audioBlob.size > 0) {
        try {
          const formData = new FormData();
          formData.append("audio", audioBlob, "voice.webm");
          if (langMeta.whisperLang) {
            formData.append("language", langMeta.whisperLang);
          }

          const res = await fetch("/api/transcribe", {
            method: "POST",
            body: formData,
          });

          if (res.ok) {
            const data = (await res.json().catch(() => null)) as {
              text?: string;
            } | null;
            const transcribedText = data?.text?.trim();
            if (transcribedText) {
              onTranscriptReady(transcribedText);
              return;
            }
          }
        } catch {
          // Fall through to browser Web Speech transcript
        }
      }

      if (fallbackText) {
        onTranscriptReady(fallbackText);
      } else {
        onError(
          "Couldn't catch any speech. Please check your microphone and try again."
        );
      }
    },
    [langMeta.whisperLang, onError, onTranscriptReady]
  );

  const startListening = useCallback(async () => {
    if (disabled || isListening || isTranscribing) return;
    cancelledRef.current = false;
    liveTranscriptRef.current = "";
    setLiveCaption("");
    chunksRef.current = [];

    const win = window as WindowWithSpeech;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = langMeta.speechLang;
        rec.onresult = (event) => {
          let combined = "";
          for (let i = 0; i < event.results.length; i++) {
            const alt = event.results[i]?.[0]?.transcript;
            if (alt) combined += `${alt} `;
          }
          const clean = combined.trim();
          liveTranscriptRef.current = clean;
          setLiveCaption(clean);
        };
        rec.onerror = () => {
          // Non-fatal if MediaRecorder is active
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        recognitionRef.current = null;
      }
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;

        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob =
            chunksRef.current.length > 0
              ? new Blob(chunksRef.current, {
                  type: recorder.mimeType || "audio/webm",
                })
              : null;
          cleanupMedia();

          if (!cancelledRef.current) {
            setIsTranscribing(true);
            void transcribeOrFallback(blob).finally(() => {
              setIsTranscribing(false);
              setLiveCaption("");
            });
          }
        };

        recorder.start(250);
        mediaRecorderRef.current = recorder;
        setIsListening(true);
        return;
      } catch {
        if (!recognitionRef.current) {
          onError("Microphone access was denied or is unavailable.");
          cleanupMedia();
          return;
        }
      }
    }

    if (recognitionRef.current) {
      setIsListening(true);
    } else {
      onError("Voice input is not supported in this browser.");
    }
  }, [
    cleanupMedia,
    disabled,
    isListening,
    isTranscribing,
    langMeta.speechLang,
    onError,
    transcribeOrFallback,
  ]);

  const stopAndSend = useCallback(() => {
    if (!isListening) return;
    setIsListening(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMedia();
      const text = liveTranscriptRef.current.trim();
      setLiveCaption("");
      if (text) {
        onTranscriptReady(text);
      } else {
        onError("Couldn't catch any speech. Please try again.");
      }
    }
  }, [cleanupMedia, isListening, onError, onTranscriptReady]);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    setIsListening(false);
    setLiveCaption("");
    liveTranscriptRef.current = "";
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMedia();
    }
  }, [cleanupMedia]);

  return {
    isListening,
    isTranscribing,
    liveCaption,
    startListening,
    stopAndSend,
    cancelListening,
  };
}
