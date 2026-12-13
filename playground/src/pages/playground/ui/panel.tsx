import "./panel.css";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { SelectControl } from "@/shared/ui/select-control";
import { SliderControl } from "@/shared/ui/slider-control";
import { ToggleControl } from "@/shared/ui/toggle-control";
import { BLEND_MODES, COLOR_CHANNELS, RENDERERS, SLIDER_SECTIONS } from "../config/controls";
import { createSnippet } from "../lib/create-snippet";
import type { SettingChangeHandler, Settings } from "../model/settings";
import { PanelGroup } from "./panel-group";

type PanelProps = {
  onChange: SettingChangeHandler;
  onReset: () => void;
  settings: Settings;
};

const COPY_NOTICE_DURATION = 1500;

export function Panel({ onChange, onReset, settings }: PanelProps): ReactNode {
  const [copyNotice, setCopyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (copyNotice === null) {
      return;
    }

    const timer = window.setTimeout(() => setCopyNotice(null), COPY_NOTICE_DURATION);

    return () => window.clearTimeout(timer);
  }, [copyNotice]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(createSnippet(settings));

      setCopyNotice("Copied");
    } catch {
      setCopyNotice("Copy failed");
    }
  }, [settings]);

  return (
    <section className="panel">
      <header className="panel__header">
        <h2 className="panel__title">Customize</h2>

        <button aria-live="polite" className="panel__button" onClick={handleCopy} type="button">
          {copyNotice === null ? "Copy code" : copyNotice}
        </button>

        <button className="panel__button" onClick={onReset} type="button">
          Reset
        </button>
      </header>

      <PanelGroup title="Surface">
        <SegmentedControl
          label="Renderer"
          name="renderer"
          onChange={onChange}
          options={RENDERERS}
          value={settings.renderer}
        />

        <ToggleControl isChecked={settings.refraction} label="Refraction" name="refraction" onChange={onChange} />
      </PanelGroup>

      {SLIDER_SECTIONS.map((section) => (
        <PanelGroup key={section.title} title={section.title}>
          {section.sliders.map((slider) => (
            <SliderControl {...slider} key={slider.name} onChange={onChange} value={settings[slider.name]} />
          ))}
        </PanelGroup>
      ))}

      <PanelGroup title="Displacement map">
        <SegmentedControl
          label="X channel"
          name="xChannel"
          onChange={onChange}
          options={COLOR_CHANNELS}
          value={settings.xChannel}
        />

        <SegmentedControl
          label="Y channel"
          name="yChannel"
          onChange={onChange}
          options={COLOR_CHANNELS}
          value={settings.yChannel}
        />

        <SelectControl
          label="Blend mode"
          name="mixBlendMode"
          onChange={onChange}
          options={BLEND_MODES}
          value={settings.mixBlendMode}
        />
      </PanelGroup>
    </section>
  );
}
