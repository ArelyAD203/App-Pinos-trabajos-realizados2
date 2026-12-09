import type { PointerEvent } from 'react';

// Pointer-only enhancement; no state update, no animation loop, no layout shift.
export const moveSpotlight = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  element.style.setProperty('--light-x', ((event.clientX - box.left) / Math.max(1,box.width) * 100)+'%');
  element.style.setProperty('--light-y', ((event.clientY - box.top) / Math.max(1,box.height) * 100)+'%');
};

export const leaveSpotlight = (event: PointerEvent<HTMLElement>) => {
  event.currentTarget.style.removeProperty('--light-x');
  event.currentTarget.style.removeProperty('--light-y');
};
