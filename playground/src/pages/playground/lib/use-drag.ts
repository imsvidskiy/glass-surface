import { type KeyboardEvent, type PointerEvent, type RefObject, useCallback, useRef, useState } from "react";

type Position = {
  x: number;
  y: number;
};

type GrabOffset = Position & {
  pointerId: number;
};

type Drag = {
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  handlePointerDown: (event: PointerEvent<HTMLElement>) => void;
  handlePointerMove: (event: PointerEvent<HTMLElement>) => void;
  position: Position;
};

const CENTER: Position = {
  x: 0.5,
  y: 0.5,
};

const KEY_STEP = 0.05;

const KEY_OFFSETS = new Map<string, [number, number]>([
  ["ArrowDown", [0, KEY_STEP]],
  ["ArrowLeft", [-KEY_STEP, 0]],
  ["ArrowRight", [KEY_STEP, 0]],
  ["ArrowUp", [0, -KEY_STEP]],
]);

function clampFraction(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

export function useDrag(stageRef: RefObject<HTMLElement | null>): Drag {
  const [position, setPosition] = useState(CENTER);
  const grabOffsetRef = useRef<GrabOffset | null>(null);

  const handlePointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary) {
      return;
    }

    if (event.button !== 0) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    event.currentTarget.setPointerCapture(event.pointerId);

    grabOffsetRef.current = {
      pointerId: event.pointerId,
      x: event.clientX - (bounds.left + bounds.width / 2),
      y: event.clientY - (bounds.top + bounds.height / 2),
    };
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        return;
      }

      const grabOffset = grabOffsetRef.current;

      const stage = stageRef.current;

      if (grabOffset?.pointerId !== event.pointerId) {
        return;
      }

      if (stage === null) {
        return;
      }

      const bounds = stage.getBoundingClientRect();

      setPosition({
        x: clampFraction((event.clientX - grabOffset.x - bounds.left - stage.clientLeft) / stage.clientWidth),
        y: clampFraction((event.clientY - grabOffset.y - bounds.top - stage.clientTop) / stage.clientHeight),
      });
    },

    [stageRef],
  );

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const { key } = event;

    if (key === "Home") {
      event.preventDefault();

      setPosition(CENTER);

      return;
    }

    const offset = KEY_OFFSETS.get(key);

    if (offset === undefined) {
      return;
    }

    const [deltaX, deltaY] = offset;

    event.preventDefault();

    setPosition(({ x, y }) => ({
      x: clampFraction(x + deltaX),
      y: clampFraction(y + deltaY),
    }));
  }, []);

  return {
    handleKeyDown,
    handlePointerDown,
    handlePointerMove,
    position,
  };
}
