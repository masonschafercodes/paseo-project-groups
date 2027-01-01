import { useLayoutEffect, useRef } from "react";

const DOUBLE_CLICK_MS = 500;
let ignorePressesUntil = 0;

export function unlessGuarded(onPress: () => void): () => void {
  return () => {
    if (Date.now() >= ignorePressesUntil) onPress();
  };
}

// When an archived row disappears, whatever is below slides under the pointer. Without this guard,
// the second click of a double click would press that instead.
export function useGuardAfterRowDisappears(isRowVisible: boolean) {
  const armed = useRef(false);
  useLayoutEffect(() => {
    if (!isRowVisible) return;
    return () => {
      if (armed.current) ignorePressesUntil = Date.now() + DOUBLE_CLICK_MS;
    };
  }, [isRowVisible]);
  return armed;
}
