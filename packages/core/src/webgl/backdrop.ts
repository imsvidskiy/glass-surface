import { haveSameValues } from "../lib/equality";
import { isEmptySize, type Rectangle, type Size } from "../lib/geometry";
import { fitObject } from "../lib/object-fit";
import type { Backdrop, BackdropElement } from "../options";

export type BackdropVersion = Size & {
  element: BackdropElement;
  source: string;
  time: number;
};

function readImageVersion(image: HTMLImageElement): BackdropVersion | null {
  if (!image.complete) {
    return null;
  }

  return {
    element: image,
    height: image.naturalHeight,
    source: image.currentSrc,
    time: 0,
    width: image.naturalWidth,
  };
}

function readVideoVersion(video: HTMLVideoElement): BackdropVersion | null {
  if (video.readyState < video.HAVE_CURRENT_DATA) {
    return null;
  }

  return {
    element: video,
    height: video.videoHeight,
    source: video.currentSrc,
    time: video.currentTime,
    width: video.videoWidth,
  };
}

function resolveBackdrop(backdrop: Backdrop | null): BackdropElement | null {
  if (backdrop === null) {
    return null;
  }

  if ("current" in backdrop) {
    return backdrop.current;
  }

  return backdrop;
}

export function readBackdropVersion(backdrop: Backdrop | null, previous?: BackdropVersion): BackdropVersion | null {
  const element = resolveBackdrop(backdrop);

  if (element === null) {
    return null;
  }

  if (element instanceof HTMLCanvasElement) {
    if (isEmptySize(element)) {
      return null;
    }

    return {
      element,
      height: element.height,
      source: "",
      time: 0,
      width: element.width,
    };
  }

  const version = element instanceof HTMLImageElement ? readImageVersion(element) : readVideoVersion(element);

  if (version === null) {
    return null;
  }

  if (isEmptySize(version)) {
    return null;
  }

  if (previous === undefined) {
    return version;
  }

  return haveSameValues(previous, version) ? previous : version;
}

export function getContentBox(backdrop: BackdropVersion): Rectangle {
  const { element } = backdrop;

  return fitObject(element.getBoundingClientRect(), backdrop, getComputedStyle(element));
}
