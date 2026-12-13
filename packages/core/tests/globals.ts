export function stubGlobals(values: Record<string, unknown>): () => void {
  const originals = new Map<string, PropertyDescriptor | undefined>();

  for (const [name, value] of Object.entries(values)) {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));

    Object.defineProperty(globalThis, name, {
      configurable: true,
      value,
      writable: true,
    });
  }

  return () => {
    for (const [name, descriptor] of originals) {
      if (descriptor === undefined) {
        Reflect.deleteProperty(globalThis, name);

        continue;
      }

      Object.defineProperty(globalThis, name, descriptor);
    }
  };
}
