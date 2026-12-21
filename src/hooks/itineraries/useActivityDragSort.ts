import { useState, useRef, useEffect, useCallback } from "react";

interface MeasuredItem {
  top: number;
  height: number;
  midY: number;
}

interface ActivePointerSession {
  pointerId: number;
  fromIndex: number;
  startY: number;
  isTouch: boolean;
  hasActivated: boolean;
  items: MeasuredItem[];
  stepSize: number;
}

export interface UseActivityDragSortOptions {
  itemCount: number;
  enabled: boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export function useActivityDragSort({
  itemCount,
  enabled,
  onReorder,
}: UseActivityDragSortOptions) {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sessionRef = useRef<ActivePointerSession | null>(null);
  const onReorderRef = useRef(onReorder);

  useEffect(() => {
    onReorderRef.current = onReorder;
  }, [onReorder]);

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [targetIndex, setTargetIndex] = useState<number | null>(null);
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const [stepSize, setStepSize] = useState(0);

  const cleanupListeners = useCallback(() => {
    sessionRef.current = null;
    setDraggingIndex(null);
    setTargetIndex(null);
    setDragDeltaY(0);
    setStepSize(0);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const deltaY = e.clientY - session.startY;
      if (!session.hasActivated) {
        const threshold = session.isTouch ? 2 : 4;
        if (Math.abs(deltaY) < threshold) return;
        session.hasActivated = true;
        setDraggingIndex(session.fromIndex);
        setTargetIndex(session.fromIndex);
        setStepSize(session.stepSize);
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const draggedItem = session.items[session.fromIndex];
      if (!draggedItem) return;

      const draggedCenterY = draggedItem.midY + deltaY;
      let nextTarget = session.fromIndex;

      if (deltaY > 0) {
        for (let i = session.fromIndex + 1; i < session.items.length; i++) {
          if (draggedCenterY > session.items[i].midY) {
            nextTarget = i;
          }
        }
      } else if (deltaY < 0) {
        for (let i = session.fromIndex - 1; i >= 0; i--) {
          if (draggedCenterY < session.items[i].midY) {
            nextTarget = i;
          }
        }
      }

      setDragDeltaY(deltaY);
      setTargetIndex(nextTarget);
    };

    const handlePointerUpOrCancel = (e: PointerEvent) => {
      const session = sessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const fromIdx = session.fromIndex;
      const wasActivated = session.hasActivated;

      if (wasActivated) {
        const deltaY = e.clientY - session.startY;
        const draggedItem = session.items[fromIdx];
        let finalTarget = fromIdx;

        if (draggedItem) {
          const draggedCenterY = draggedItem.midY + deltaY;
          if (deltaY > 0) {
            for (let i = fromIdx + 1; i < session.items.length; i++) {
              if (draggedCenterY > session.items[i].midY) {
                finalTarget = i;
              }
            }
          } else if (deltaY < 0) {
            for (let i = fromIdx - 1; i >= 0; i--) {
              if (draggedCenterY < session.items[i].midY) {
                finalTarget = i;
              }
            }
          }
        }

        cleanupListeners();
        if (finalTarget !== fromIdx) {
          onReorderRef.current(fromIdx, finalTarget);
        }
      } else {
        cleanupListeners();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUpOrCancel);
    window.addEventListener("pointercancel", handlePointerUpOrCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUpOrCancel);
      window.removeEventListener("pointercancel", handlePointerUpOrCancel);
    };
  }, [cleanupListeners]);

  const startDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>, index: number) => {
      if (!enabled || itemCount < 2) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const measured: MeasuredItem[] = [];
      for (let i = 0; i < itemCount; i++) {
        const el = itemRefs.current[i];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        measured.push({
          top: rect.top,
          height: rect.height,
          midY: rect.top + rect.height / 2,
        });
      }

      const draggedRect = measured[index];
      const gap =
        measured.length > 1
          ? Math.max(0, measured[1].top - (measured[0].top + measured[0].height))
          : 12;
      const computedStep = draggedRect.height + gap;
      const isTouch = e.pointerType === "touch";

      sessionRef.current = {
        pointerId: e.pointerId,
        fromIndex: index,
        startY: e.clientY,
        isTouch,
        hasActivated: isTouch,
        items: measured,
        stepSize: computedStep,
      };

      if (isTouch) {
        setDraggingIndex(index);
        setTargetIndex(index);
        setDragDeltaY(0);
        setStepSize(computedStep);
      }
    },
    [enabled, itemCount],
  );

  const getItemTransform = useCallback(
    (index: number): string | undefined => {
      if (draggingIndex === null || targetIndex === null) return undefined;

      if (index === draggingIndex) {
        return `translate3d(0, ${dragDeltaY}px, 0) scale(1.015)`;
      }

      if (
        draggingIndex < targetIndex &&
        index > draggingIndex &&
        index <= targetIndex
      ) {
        return `translate3d(0, -${stepSize}px, 0)`;
      }

      if (
        draggingIndex > targetIndex &&
        index >= targetIndex &&
        index < draggingIndex
      ) {
        return `translate3d(0, ${stepSize}px, 0)`;
      }

      return "translate3d(0, 0, 0)";
    },
    [draggingIndex, targetIndex, dragDeltaY, stepSize],
  );

  const setItemRef = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      itemRefs.current[index] = el;
    },
    [],
  );

  return {
    draggingIndex,
    isDraggingAny: draggingIndex !== null,
    setItemRef,
    startDrag,
    getItemTransform,
  };
}
