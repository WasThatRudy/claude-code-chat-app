"use client";

import { useChatStore } from "@/stores/chatStore";
import { MODELS } from "@/types";
import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

export function ModelSelector() {
  const { selectedModel, setSelectedModel } = useChatStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-neutral-100)] transition-colors"
      >
        <span className="hidden sm:inline">{current.name}</span>
        <span className="sm:hidden text-xs">{current.name.split(" ").pop()}</span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-64 bg-[var(--color-neutral-0)] border border-[var(--color-neutral-200)] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
          {MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                setSelectedModel(model.id);
                setOpen(false);
              }}
              className={cn(
                "w-full text-left px-4 py-3 transition-colors",
                selectedModel === model.id
                  ? "bg-[var(--color-chat-sidebar-active)]"
                  : "hover:bg-[var(--color-neutral-50)]"
              )}
            >
              <div className="text-sm font-medium text-[var(--color-text-primary)]">
                {model.name}
              </div>
              <div className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                {model.description}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
