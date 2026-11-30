import type { CSSProperties } from "react";

export type Placement = {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
};

/** Where a popover goes next to its trigger: below, or above when there is more room there. */
export function measure(trigger: HTMLElement, minRoom = 220): Placement {
  const rect = trigger.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom - 12;
  const above = rect.top - 12;
  const flip = below < minRoom && above > below;
  return {
    left: rect.left,
    width: rect.width,
    top: flip ? undefined : rect.bottom + 4,
    bottom: flip ? window.innerHeight - rect.top + 4 : undefined,
    maxHeight: Math.max(160, Math.min(flip ? above : below, 420)),
  };
}

/** CSS variables read by .select-popover and .date-popover. Phones ignore them and use a bottom sheet. */
export function placementStyle(placement: Placement): CSSProperties {
  return {
    "--pop-left": `${placement.left}px`,
    "--pop-width": `${placement.width}px`,
    "--pop-top": placement.top === undefined ? "auto" : `${placement.top}px`,
    "--pop-bottom": placement.bottom === undefined ? "auto" : `${placement.bottom}px`,
    "--pop-max": `${placement.maxHeight}px`,
  } as CSSProperties;
}
