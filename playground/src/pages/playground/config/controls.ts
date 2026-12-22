import type { GlassRenderer } from "@imsvidskiy/glass-surface";
import type { SliderDefinition } from "@/shared/ui/slider-control";
import type { NumericSetting } from "../model/settings";

type SliderSection = {
  sliders: SliderDefinition<NumericSetting>[];
  title: string;
};

const OFFSET_RANGE = {
  maximum: 30,
  minimum: -30,
  step: 1,
};

const FRACTION_RANGE = {
  maximum: 1,
  minimum: 0,
  step: 0.01,
};

export const RENDERERS: GlassRenderer[] = ["auto", "svg", "webgl"];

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
        maximum: 200,
        minimum: -200,
        name: "distortionScale",
        step: 1,
      },

      {
        ...FRACTION_RANGE,
        label: "Edge Width",
        name: "edgeWidth",
      },

      {
        label: "Smoothing",
        maximum: 20,
        minimum: 0,
        name: "smoothing",
        step: 0.5,
        unit: "px",
      },

      {
        label: "Blur",
        maximum: 10,
        minimum: 0,
        name: "blur",
        step: 0.1,
        unit: "px",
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
        ...FRACTION_RANGE,
        label: "Highlight",
        name: "highlight",
      },

      {
        label: "Light Angle",
        maximum: 180,
        minimum: -180,
        name: "lightAngle",
        step: 1,
        unit: "°",
      },
    ],

    title: "Light",
  },

  {
    sliders: [
      {
        ...FRACTION_RANGE,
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
