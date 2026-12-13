import "./stage.css";
import { GlassSurface } from "@imsvidskiy/glass-surface-react";
import { type CSSProperties, memo, type ReactNode, useRef } from "react";
import { useDrag } from "../lib/use-drag";
import type { BackdropName, Settings } from "../model/settings";

type StageProps = {
  backdropName: BackdropName;
  settings: Settings;
};

const BACKDROP_HEIGHT = 1200;
const BACKDROP_WIDTH = 1920;

const Preview = memo(GlassSurface);

export function Stage({ backdropName, settings }: StageProps): ReactNode {
  const backdropRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const { handleKeyDown, handlePointerDown, handlePointerMove, position } = useDrag(stageRef);

  const positionStyle: CSSProperties = {
    left: `${position.x * 100}%`,
    top: `${position.y * 100}%`,
  };

  return (
    <div className="stage" ref={stageRef}>
      <img
        alt=""
        className="stage__backdrop"
        height={BACKDROP_HEIGHT}
        ref={backdropRef}
        src={`/backdrops/${backdropName}.webp`}
        width={BACKDROP_WIDTH}
      />

      <div
        aria-label="Glass position. Use arrow keys to move and Home to center."
        className="stage__handle"
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        role="group"
        style={positionStyle}
        tabIndex={0}
      >
        <Preview {...settings} backdrop={backdropRef} />
      </div>
    </div>
  );
}
