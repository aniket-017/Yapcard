import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

export type Motion = 'bob' | 'bounce' | 'wiggle' | 'float' | 'none';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => (reduceMotion = v))
  .catch(() => {});

/**
 * A 3D mascot that feels alive: a soft idle loop (breathing squash, a little hop or a sway).
 * `delay` offsets the loop so a row of mascots doesn't move in lockstep.
 * `pop` plays a springy entrance the first time it appears.
 */
export function Mascot({
  source, size, motion = 'bob', delay = 0, pop = false, style, label,
}: {
  source: ImageSourcePropType;
  size: number;
  motion?: Motion;
  delay?: number;
  pop?: boolean;
  style?: StyleProp<ViewStyle>;
  label?: string;
}) {
  const t = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(pop ? 0 : 1)).current;

  useEffect(() => {
    if (pop) Animated.spring(enter, { toValue: 1, friction: 5, tension: 80, delay, useNativeDriver: true }).start();
    if (motion === 'none' || reduceMotion) return;
    const dur = motion === 'bounce' ? 700 : motion === 'wiggle' ? 1300 : motion === 'float' ? 2600 : 1800;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: dur / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: dur / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    const timer = setTimeout(() => loop.start(), delay % dur);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [t, enter, motion, delay, pop]);

  const transform: any[] = [];
  if (motion === 'bob') {
    transform.push(
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.035] }) },
      { scaleY: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) },
      { scaleX: t.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] }) }
    );
  } else if (motion === 'bounce') {
    transform.push(
      { translateY: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -size * 0.09, -size * 0.11] }) },
      { scaleY: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.94, 1.04, 1] }) },
      { scaleX: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [1.05, 0.97, 1] }) }
    );
  } else if (motion === 'wiggle') {
    transform.push({ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) });
  } else if (motion === 'float') {
    transform.push(
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.06] }) },
      { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] }) }
    );
  }
  if (pop) {
    transform.unshift({ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) });
  }

  return (
    <Animated.View
      accessible={!!label}
      accessibilityLabel={label}
      style={[{ width: size, height: size, opacity: pop ? enter : 1, transform }, style]}
    >
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" />
    </Animated.View>
  );
}
