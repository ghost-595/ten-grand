import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/**
 * Reorders a list of equal-height rows by dragging a handle, or with the arrow keys.
 * Spread `handleProps(index)` onto each row's handle, which must be inside the row's `<li>`.
 */
export function useReorder(count: number, move: (from: number, to: number) => void) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const list = useRef<HTMLElement | null>(null);

  const moveTo = (from: number, to: number) => {
    if (to !== from && to >= 0 && to < count) {
      move(from, to);
      return true;
    }
    return false;
  };

  const handleProps = (index: number) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      list.current = event.currentTarget.closest("li")?.parentElement ?? null;
      setDraggedIndex(index);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (draggedIndex === null || !list.current) return;
      const rowHeight = event.currentTarget.closest("li")!.offsetHeight;
      const y = event.clientY - list.current.getBoundingClientRect().top;
      const target = Math.max(0, Math.min(count - 1, Math.floor(y / rowHeight)));
      if (moveTo(draggedIndex, target)) setDraggedIndex(target);
    },
    onPointerUp: () => setDraggedIndex(null),
    onPointerCancel: () => setDraggedIndex(null),
    onKeyDown: (event: KeyboardEvent) => {
      const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      moveTo(index, index + step);
    },
  });

  return { draggedIndex, handleProps };
}
