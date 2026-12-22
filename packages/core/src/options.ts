export type BackdropElement = HTMLCanvasElement | HTMLImageElement | HTMLVideoElement;

export type Backdrop =
  | BackdropElement
  | {
      readonly current: BackdropElement | null;
    };

export type GlassRenderer = "auto" | "svg" | "webgl";

export type GlassSurfaceOptions = {
  backdrop: Backdrop | null;
  backgroundOpacity: number;
  blueOffset: number;
  blur: number;
  borderRadius: number | "inherit";
  distortionScale: number;
  edgeWidth: number;
  greenOffset: number;
  highlight: number;
  lightAngle: number | "inherit";
  redOffset: number;
  refraction: boolean;
  renderer: GlassRenderer;
  saturation: number;
  shape: string | null;
  smoothing: number;
};

export type GlassSurfaceInput = {
  [Option in keyof GlassSurfaceOptions]?: GlassSurfaceOptions[Option] | undefined;
};

export const defaultOptions: Readonly<GlassSurfaceOptions> = {
  backdrop: null,
  backgroundOpacity: 0,
  blueOffset: 8,
  blur: 0.8,
  borderRadius: 20,
  distortionScale: 80,
  edgeWidth: 0.5,
  greenOffset: 4,
  highlight: 0.8,
  lightAngle: "inherit",
  redOffset: 0,
  refraction: true,
  renderer: "auto",
  saturation: 1,
  shape: null,
  smoothing: 4,
};

const OPTION_KEYS = Object.keys(defaultOptions) as (keyof GlassSurfaceOptions)[];

export function resolveOptions(input: GlassSurfaceInput): GlassSurfaceOptions {
  const options = {
    ...defaultOptions,
  };

  OPTION_KEYS.forEach(<Key extends keyof GlassSurfaceOptions>(key: Key) => {
    if (!Object.hasOwn(input, key)) {
      return;
    }

    const value = input[key];

    if (value !== undefined) {
      options[key] = value;
    }
  });

  return options;
}
