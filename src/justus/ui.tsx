import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { font, GET_LINK } from '../theme';
import { us, usFont } from './theme';

type Kind = 'rose' | 'outline' | 'ink' | 'cream' | 'whatsapp';

export function UsButton({
  label, onPress, kind = 'rose', style, disabled, small,
}: { label: string; onPress: () => void; kind?: Kind; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        s.btn,
        small && { minHeight: 46, paddingHorizontal: 18 },
        kind === 'rose' && s.rose,
        kind === 'outline' && s.outline,
        kind === 'ink' && s.ink,
        kind === 'cream' && s.cream,
        kind === 'whatsapp' && s.wa,
        pressed && { transform: [{ scale: 0.97 }] },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      <Text style={[s.btnText, small && { fontSize: 16 }, (kind === 'outline' || kind === 'ink') && { color: us.text }]}>{label}</Text>
    </Pressable>
  );
}

/** Serif italic headline: the signature of the Just Us section. */
export function Serif({ children, style, numberOfLines }: { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  return <Text style={[s.serif, style]} numberOfLines={numberOfLines} adjustsFontSizeToFit={!!numberOfLines}>{children}</Text>;
}

/** A chat bubble, used for real quotes from the chat. */
export function Bubble({ text, side = 'left', style, size = 18 }: { text: string; side?: 'left' | 'right'; style?: StyleProp<ViewStyle>; size?: number }) {
  return (
    <View
      style={[
        s.bubble,
        side === 'left' ? { borderBottomLeftRadius: 6, alignSelf: 'flex-start' } : { borderBottomRightRadius: 6, alignSelf: 'flex-end', backgroundColor: '#DCF8C6' },
        style,
      ]}
    >
      <Text style={{ fontFamily: font.body, fontSize: size, lineHeight: size * 1.35, color: '#1C1C1C' }}>{text}</Text>
    </View>
  );
}

export function UsWatermark({ color = us.text, scale = 1 }: { color?: string; scale?: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: usFont.serif, fontSize: 17 * scale, color }}>Just Us <Text style={{ fontFamily: font.bold, fontSize: 12 * scale }}>by yapcard</Text></Text>
      <Text style={{ fontFamily: font.bold, fontSize: 10.5 * scale, color, opacity: 0.75, marginTop: 1 * scale }}>Try it at {GET_LINK}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 56, borderRadius: 28, paddingHorizontal: 26, alignItems: 'center', justifyContent: 'center' },
  rose: { backgroundColor: us.rose },
  outline: { borderWidth: 2, borderColor: us.faint },
  ink: { backgroundColor: us.ink },
  wa: { backgroundColor: '#25D366' },
  cream: { backgroundColor: us.text },
  btnText: { fontFamily: font.display, fontSize: 18, letterSpacing: -0.3, color: us.ink },
  serif: { fontFamily: usFont.serif, color: us.text, letterSpacing: -0.5 },
  bubble: { backgroundColor: us.white, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, maxWidth: '92%' },
});
