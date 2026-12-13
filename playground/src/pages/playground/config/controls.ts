import type { BlendMode, ColorChannel, GlassRenderer } from "@imsvidskiy/glass-surface";
import type { SliderDefinition } from "@/shared/ui/slider-control";
import type { NumericSetting } from "../model/settings";

type SliderSection = {
  sliders: SliderDefinition<NumericSetting>[];
  title: string;
};

const OFFSET_RANGE = {
  maximum: 60,
  minimum: -60,
  step: 1,
};

const OPACITY_RANGE = {
  maximum: 1,
  minimum: 0,
  step: 0.01,
};

export const RENDERERS: GlassRenderer[] = ["auto", "svg", "webgl"];

export const COLOR_CHANNELS: ColorChannel[] = ["R", "G", "B", "A"];

export const BLEND_MODES: BlendMode[] = [
  "normal",
  "multiply",
  "screen",
  "overlay",
  "darken",
  "lighten",
  "color-dodge",
  "color-burn",
  "hard-light",
  "soft-light",
  "difference",
  "exclusion",
  "hue",
  "saturation",
  "color",
  "luminosity",
];

export const SLIDER_SECTIONS: SliderSection[] = [
  {
    sliders: [
      {
        label: "Width",
        maximum: 640,
        minimum: 60,
        name: "width",
        step: 1,
        unit: "px",
      },

      {
        label: "Height",
        maximum: 420,
        minimum: 40,
        name: "height",
        step: 1,
        unit: "px",
      },

      {
        label: "Border Radius",
        maximum: 210,
        minimum: 0,
        name: "borderRadius",
        step: 1,
        unit: "px",
      },
    ],

    title: "Size",
  },

  {
    sliders: [
      {
        label: "Distortion Scale",
        maximum: 400,
        minimum: -400,
        name: "distortionScale",
        step: 1,
      },

      {
        label: "Border Width",
        maximum: 0.5,
        minimum: 0,
        name: "borderWidth",
        step: 0.01,
      },

      {
        label: "Blur",
        maximum: 40,
        minimum: 0,
        name: "blur",
        step: 0.5,
        unit: "px",
      },

      {
        label: "Brightness",
        maximum: 100,
        minimum: 0,
        name: "brightness",
        step: 1,
        unit: "%",
      },

      {
        ...OPACITY_RANGE,
        label: "Opacity",
        name: "opacity",
      },

      {
        label: "Displace",
        maximum: 10,
        minimum: 0,
        name: "displace",
        step: 0.1,
      },
    ],

    title: "Refraction",
  },

  {
    sliders: [
      {
        ...OFFSET_RANGE,
        label: "Red Offset",
        name: "redOffset",
      },

      {
        ...OFFSET_RANGE,
        label: "Green Offset",
        name: "greenOffset",
      },

      {
        ...OFFSET_RANGE,
        label: "Blue Offset",
        name: "blueOffset",
      },
    ],

    title: "Chromatic aberration",
  },

  {
    sliders: [
      {
        ...OPACITY_RANGE,
        label: "Background Opacity",
        name: "backgroundOpacity",
      },

      {
        label: "Saturation",
        maximum: 3,
        minimum: 0,
        name: "saturation",
        step: 0.05,
      },
    ],

    title: "Tint",
  },
];
