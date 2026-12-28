import { useEffect, useRef, type PointerEvent } from "react";

/** Milliseconds a button has to be held down for. */
const holdTime = 400;

/**
 * Props for a button that does one thing when tapped and another when held. `onHold` runs while
 * the button is still down.
 */
export function useHold(onTap: () => void, onHold: () => void) {
  const timer = useRef<number | undefined>(undefined);
  const wasHeld = useRef(false);

  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);

  return {
    onPointerDown: ({ button }: PointerEvent) => {
      cancel();
      wasHeld.current = false;
      if (button !== 0) return;
      timer.current = setTimeout(() => {
        wasHeld.current = true;
        onHold();
      }, holdTime);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel, // The touch turned into a scroll.
    onClick: () => {
      // Letting go after a hold can also count as a click, depending on the browser.
      if (!wasHeld.current) onTap();
      wasHeld.current = false;
    },
  };
}
