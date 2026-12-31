import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform } from "react-native";

const TURN_DURATION_MS = 1000;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced, (error: unknown) =>
      console.warn("Couldn't read the reduced motion preference", error),
    );
    return () => subscription.remove();
  }, []);
  return reduced;
}

export function Spin({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reducedMotion) return;
    const rotation = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: TURN_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
      }),
    );
    rotation.start();
    return () => {
      rotation.stop();
      turn.setValue(0);
    };
  }, [reducedMotion, turn]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return <Animated.View style={{ transform: [{ rotate }] }}>{children}</Animated.View>;
}
