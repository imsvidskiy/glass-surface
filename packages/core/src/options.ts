export type BackdropElement = HTMLCanvasElement | HTMLImageElement | HTMLVideoElement;

export type Backdrop =
  | BackdropElement
  | {
      readonly current: BackdropElement | null;
    };

export type BlendMode =
  | "color"
  | "color-burn"
  | "color-dodge"
  | "darken"
  | "difference"
  | "exclusion"
  | "hard-light"
  | "hue"
  | "lighten"
  | "luminosity"
  | "multiply"
  | "normal"
  | "overlay"
  | "saturation"
  | "screen"
  | "soft-light";

export type ColorChannel = "A" | "B" | "G" | "R";

export type GlassRenderer = "auto" | "svg" | "webgl";

export type GlassSurfaceOptions = {
  backdrop: Backdrop | null;
  backgroundOpacity: number;
  blueOffset: number;
  blur: number;
  borderRadius: number | "inherit";
  borderWidth: number;
  brightness: number;
  displace: number;
  distortionScale: number;
  greenOffset: number;
  mixBlendMode: BlendMode;
  opacity: number;
  redOffset: number;
  refraction: boolean;
  renderer: GlassRenderer;
  saturation: number;
  shape: string | null;
  xChannel: ColorChannel;
  yChannel: ColorChannel;
};

export type GlassSurfaceInput = {
  [Option in keyof GlassSurfaceOptions]?: GlassSurfaceOptions[Option] | undefined;
};

export const defaultOptions: Readonly<GlassSurfaceOptions> = {
  backdrop: null,
  backgroundOpacity: 0,
  blueOffset: 20,
  blur: 11,
  borderRadius: 20,
  borderWidth: 0.07,
  brightness: 50,
  displace: 0.8,
  distortionScale: -180,
  greenOffset: 10,
  mixBlendMode: "difference",
  opacity: 0.93,
  redOffset: 0,
  refraction: true,
  renderer: "auto",
  saturation: 1,
  shape: null,
  xChannel: "R",
  yChannel: "G",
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
