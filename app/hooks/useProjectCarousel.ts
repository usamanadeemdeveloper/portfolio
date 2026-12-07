"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { useTechFilter } from "@/app/components/TechFilterContext";

export function useProjectCarousel(projects: PROJECTS_QUERY_RESULT) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [cardsPerView, setCardsPerView] = useState(1);
  const [progressKey, setProgressKey] = useState(0);
  const { selectedTech, setSelectedTech } = useTechFilter();

  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      const seen = new Set<string>();
      for (const tech of project.technologies ?? []) {
        const title = tech?.title?.trim();
        if (title && !seen.has(title)) {
          seen.add(title);
          counts.set(title, (counts.get(title) ?? 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 10);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!selectedTech) return projects;
    const needle = selectedTech.toLowerCase();
    return projects.filter((project) =>
      project.technologies?.some(
        (tech) => tech?.title?.trim().toLowerCase() === needle
      )
    );
  }, [projects, selectedTech]);

  const handleSelectTech = useCallback(
    (tech: string | null) => {
      setSelectedTech(tech);
      setCurrentIndex(0);
      setProgressKey((k) => k + 1);
      scrollRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    },
    [setSelectedTech]
  );

  useEffect(() => {
    const update = () => setCardsPerView(window.innerWidth >= 1024 ? 2 : 1);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const scrollToProject = useCallback(
    (index: number) => {
      if (!scrollRef.current) return;
      const container = scrollRef.current;
      const cardWidth = container.offsetWidth / cardsPerView;
      container.scrollTo({
        left: cardWidth * index,
        behavior: "smooth",
      });
      setCurrentIndex(index);
      setProgressKey((k) => k + 1);
    },
    [cardsPerView]
  );

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const cardWidth = container.offsetWidth / cardsPerView;
    if (!cardWidth) return;
    const newIndex = Math.round(container.scrollLeft / cardWidth);
    if (
      newIndex !== currentIndex &&
      newIndex >= 0 &&
      newIndex < filteredProjects.length
    ) {
      setCurrentIndex(newIndex);
    }
  }, [currentIndex, cardsPerView, filteredProjects.length]);

  const canScroll = filteredProjects.length > cardsPerView;

  useEffect(() => {
    if (isPaused || !canScroll) return;
    const interval = setInterval(() => {
      const maxScrollableIndex = filteredProjects.length - cardsPerView;
      const nextIndex =
        currentIndex >= maxScrollableIndex ? 0 : currentIndex + 1;
      scrollToProject(nextIndex);
    }, 6000);
    return () => clearInterval(interval);
  }, [
    currentIndex,
    filteredProjects.length,
    cardsPerView,
    isPaused,
    canScroll,
    scrollToProject,
  ]);

  const handleNext = useCallback(() => {
    const maxScrollableIndex = Math.max(
      0,
      filteredProjects.length - cardsPerView
    );
    scrollToProject(currentIndex >= maxScrollableIndex ? 0 : currentIndex + 1);
  }, [currentIndex, filteredProjects.length, cardsPerView, scrollToProject]);

  const handlePrev = useCallback(() => {
    const maxScrollableIndex = Math.max(
      0,
      filteredProjects.length - cardsPerView
    );
    scrollToProject(currentIndex <= 0 ? maxScrollableIndex : currentIndex - 1);
  }, [currentIndex, filteredProjects.length, cardsPerView, scrollToProject]);

  return {
    scrollRef,
    currentIndex,
    isPaused,
    setIsPaused,
    cardsPerView,
    progressKey,
    selectedTech,
    techOptions,
    filteredProjects,
    canScroll,
    handleSelectTech,
    scrollToProject,
    handleScroll,
    handleNext,
    handlePrev,
  };
}
