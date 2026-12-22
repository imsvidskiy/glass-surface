import { defaultOptions } from "@imsvidskiy/glass-surface";
import { DEFAULT_SETTINGS, type Settings } from "../model/settings";

type Prop = [name: string, value: unknown];

const COMPONENT_DEFAULTS: Readonly<Record<string, unknown>> = {
  ...defaultOptions,
  lightAngle: DEFAULT_SETTINGS.lightAngle,
};

function isCustomized([name, value]: Prop): boolean {
  return value !== COMPONENT_DEFAULTS[name];
}

function formatProp([name, value]: Prop): string {
  if (typeof value === "string") {
    return `${name}="${value}"`;
  }

  return `${name}={${String(value)}}`;
}

export function createSnippet(settings: Settings): string {
  const customProps = Object.entries(settings).filter(isCustomized).map(formatProp);

  const props = [...customProps, "backdrop={backdropRef}", "style={layer}"].sort().join("\n        ");

  return `import "@imsvidskiy/glass-surface-react/style.css";
import { GlassSurface } from "@imsvidskiy/glass-surface-react";
import { useRef } from "react";

export function Glass() {
  const backdropRef = useRef<HTMLImageElement>(null);

  const layer = {
    gridArea: "1 / 1",
    maxWidth: "100%",
    placeSelf: "center",
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
      }}
    >
      <img alt="" ref={backdropRef} src="/backdrop.jpg" style={layer} />

      <GlassSurface
        ${props}
      />
    </div>
  );
}
`;
}
