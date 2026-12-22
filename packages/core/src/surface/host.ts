import type { SurfaceProperties } from "./styles";

type InlineProperty = {
  priority: string;
  value: string;
};

type Host = {
  restore: () => void;
  sync: (classes: string[], properties: SurfaceProperties) => void;
};

export function createHost({ classList, style }: HTMLElement): Host {
  const addedClasses = new Set<string>();
  const originalProperties = new Map<string, InlineProperty>();

  function syncClasses(classes: string[]): void {
    for (const name of addedClasses) {
      if (!classes.includes(name)) {
        classList.remove(name);

        addedClasses.delete(name);
      }
    }

    for (const name of classes) {
      if (!classList.contains(name)) {
        classList.add(name);

        addedClasses.add(name);
      }
    }
  }

  function syncProperties(properties: SurfaceProperties): void {
    for (const [name, original] of originalProperties) {
      if (!Object.hasOwn(properties, name)) {
        style.setProperty(name, original.value, original.priority);

        originalProperties.delete(name);
      }
    }

    for (const [name, value] of Object.entries(properties)) {
      const current = style.getPropertyValue(name);

      if (!originalProperties.has(name)) {
        originalProperties.set(name, {
          priority: style.getPropertyPriority(name),
          value: current,
        });
      }

      if (current !== value) {
        style.setProperty(name, value);
      }
    }
  }

  function sync(classes: string[], properties: SurfaceProperties): void {
    syncClasses(classes);

    syncProperties(properties);
  }

  function restore(): void {
    sync([], {});
  }

  return {
    restore,
    sync,
  };
}
