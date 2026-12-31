import { useEffect, useRef } from "react";

interface Focusable {
  focus(): void;
}

export function useFocusAfterSave(saving: boolean, savedState: unknown) {
  const pending = useRef<(() => Focusable | null | undefined) | null>(null);
  useEffect(() => {
    if (saving || !pending.current) return;
    pending.current()?.focus();
    pending.current = null;
  }, [saving, savedState]);
  return (target: () => Focusable | null | undefined) => {
    pending.current = target;
  };
}
