"use client";

import { useEffect, useId, useRef, useState } from "react";

import type { BasemapMode } from "@/components/map/map-style";

const BASEMAP_OPTIONS: Array<{ value: BasemapMode; label: string }> = [
  { value: "map", label: "Map" },
  { value: "satellite", label: "Satellite" },
];

type BasemapMenuProps = {
  value: BasemapMode;
  onChange: (value: BasemapMode) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function BasemapMenu({ value, onChange, open, onOpenChange }: BasemapMenuProps) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const currentLabel = BASEMAP_OPTIONS.find((option) => option.value === value)?.label ?? "Map";

  const closeAndReturnFocus = () => {
    onOpenChange(false);
    triggerRef.current?.focus();
  };

  const openAt = (index: number) => {
    setFocusIndex(index);
    onOpenChange(true);
  };

  useEffect(() => {
    if (open) itemRefs.current[focusIndex]?.focus();
  }, [focusIndex, open]);

  useEffect(() => {
    if (!open) return;
    const handleOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [onOpenChange, open]);

  const moveFocus = (index: number) => {
    const nextIndex = (index + BASEMAP_OPTIONS.length) % BASEMAP_OPTIONS.length;
    setFocusIndex(nextIndex);
  };

  return (
    <div className="basemap-choice" ref={rootRef}>
      <button
        ref={triggerRef}
        className="basemap-trigger"
        type="button"
        aria-label={`Map background: ${currentLabel}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => open ? closeAndReturnFocus() : openAt(BASEMAP_OPTIONS.findIndex((option) => option.value === value))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openAt(0);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            openAt(BASEMAP_OPTIONS.length - 1);
          }
        }}
      >
        <span>{currentLabel}</span>
        <span className="basemap-chevron" aria-hidden="true">⌄</span>
      </button>

      {open && (
        <div id={menuId} className="basemap-menu" role="menu" aria-label="Map background options">
          {BASEMAP_OPTIONS.map((option, index) => (
            <button
              key={option.value}
              ref={(element) => { itemRefs.current[index] = element; }}
              type="button"
              role="menuitemradio"
              aria-checked={value === option.value}
              tabIndex={-1}
              onClick={() => {
                onChange(option.value);
                closeAndReturnFocus();
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  moveFocus(index + 1);
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  moveFocus(index - 1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  moveFocus(0);
                } else if (event.key === "End") {
                  event.preventDefault();
                  moveFocus(BASEMAP_OPTIONS.length - 1);
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  closeAndReturnFocus();
                } else if (event.key === "Tab") {
                  onOpenChange(false);
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
