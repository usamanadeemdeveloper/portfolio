"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckIcon,
  ChevronUpDownIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { ReviewProjectOption } from "./ReviewModal";

type ProjectSelectProps = {
  id?: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  projects: ReviewProjectOption[];
};

export function ProjectSelect({
  id = "review-project",
  selectedIds,
  onChange,
  projects,
}: ProjectSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const typeaheadBufferRef = useRef("");
  const typeaheadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const options = useMemo(
    () =>
      projects.map((p) => ({
        _id: p._id,
        title: p.title?.trim() || "Untitled Project",
      })),
    [projects]
  );

  const selectedProjects = useMemo(
    () => options.filter((o) => selectedIds.includes(o._id)),
    [options, selectedIds]
  );

  const triggerLabel =
    selectedProjects.length === 0
      ? "General Collaboration (or select projects)"
      : selectedProjects.length === 1
        ? selectedProjects[0].title
        : `${selectedProjects.length} projects selected`;

  useEffect(() => {
    if (!isOpen) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (typeaheadTimerRef.current) clearTimeout(typeaheadTimerRef.current);
    };
  }, []);

  function toggleProject(projectId: string) {
    if (selectedIds.includes(projectId)) {
      onChange(selectedIds.filter((idItem) => idItem !== projectId));
    } else {
      onChange([...selectedIds, projectId]);
    }
  }

  function findTypeaheadMatch(char: string, startFrom: number): number {
    if (typeaheadTimerRef.current) clearTimeout(typeaheadTimerRef.current);
    typeaheadBufferRef.current += char.toLowerCase();
    typeaheadTimerRef.current = setTimeout(() => {
      typeaheadBufferRef.current = "";
    }, 600);

    const query = typeaheadBufferRef.current;
    const total = options.length;
    if (total === 0) return -1;

    for (let offset = 0; offset < total; offset++) {
      const idx = (startFrom + offset) % total;
      if (options[idx].title.toLowerCase().startsWith(query)) {
        return idx;
      }
    }

    if (query.length > 1) {
      typeaheadBufferRef.current = char.toLowerCase();
      for (let offset = 0; offset < total; offset++) {
        const idx = (startFrom + offset) % total;
        if (options[idx].title.toLowerCase().startsWith(char.toLowerCase())) {
          return idx;
        }
      }
    }

    return -1;
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (options.length === 0) return;

    if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (e.key === "Home" && isOpen) {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (e.key === "End" && isOpen) {
      e.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      if (isOpen && !(e.key === " " && typeaheadBufferRef.current.length > 0)) {
        e.preventDefault();
        const chosen = options[activeIndex];
        if (chosen) toggleProject(chosen._id);
        return;
      }
    }

    if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key !== " "
    ) {
      e.preventDefault();
      const startFrom =
        typeaheadBufferRef.current.length === 0
          ? (activeIndex + 1) % options.length
          : activeIndex;
      const matchIdx = findTypeaheadMatch(e.key, startFrom);

      if (matchIdx !== -1) {
        setActiveIndex(matchIdx);
        if (!isOpen) {
          setIsOpen(true);
        }
      }
    }
  }

  return (
    <div ref={containerRef} onKeyDown={handleKeyDown} className="relative space-y-2">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={`${id}-listbox`}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer outline-none ${
          isOpen
            ? "border-blue-500/70 bg-white/[0.06] ring-2 ring-blue-500/15 text-white"
            : "border-white/10 bg-white/[0.04] text-white hover:border-white/20 hover:bg-white/[0.06]"
        }`}
      >
        <span
          className={`truncate ${
            selectedProjects.length === 0 ? "text-white/60" : "text-white"
          }`}
        >
          {triggerLabel}
        </span>
        <ChevronUpDownIcon
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-white/50"
        />
      </button>

      {selectedProjects.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedProjects.map((proj) => (
            <span
              key={proj._id}
              className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-1 text-[11px] font-medium text-blue-200"
            >
              <span className="truncate max-w-[180px]">{proj.title}</span>
              <button
                type="button"
                onClick={() => toggleProject(proj._id)}
                aria-label={`Remove ${proj.title}`}
                className="rounded-full p-0.5 text-blue-300/70 hover:bg-blue-400/20 hover:text-white transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            id={`${id}-listbox`}
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={id}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-xl border border-white/15 bg-[#0A1428]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
          >
            {options.map((option, idx) => {
              const isSelected = selectedIds.includes(option._id);
              const isActive = idx === activeIndex;
              return (
                <li
                  key={option._id}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => toggleProject(option._id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-blue-600/20 text-blue-200 font-medium"
                        : isActive
                          ? "bg-white/10 text-white"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="truncate">{option.title}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        isSelected
                          ? "border-blue-400 bg-blue-500 text-white"
                          : "border-white/25 bg-transparent"
                      }`}
                    >
                      {isSelected && <CheckIcon className="h-3 w-3" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
