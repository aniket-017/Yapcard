import React, { forwardRef } from 'react';
import { Text, View } from 'react-native';
import type { ViewRef } from '../types';
import type { DuoStats } from '../lib/duo';
import { chemistryLabel } from '../lib/duo';
import { duoMascot } from '../mascots';
import { firstName, fmt, font } from '../theme';
import { Mascot } from '../components/Mascot';
import { us, usFont } from './theme';
import { UsWatermark } from './ui';

/** The 9:16 card both people post: names, their pair title, the chemistry score. */
export const DuoCard = forwardRef<ViewRef, { d: DuoStats; width: number; height: number; animate?: boolean }>(({ d, width, height, animate = true }, ref) => {
  const k = width / 340;
  const a = firstName(d.a.name);
  const b = firstName(d.b.name);
  const tiles = [
    { v: fmt(d.totalMessages), l: 'messages' },
    { v: `${fmt(d.spanDays)}`, l: 'days' },
    { v: `${d.longestStreakDays}`, l: 'day streak' },
  ];
  return (
    <View ref={ref} collapsable={false} style={{ width, height, borderRadius: 34 * k, backgroundColor: us.blush, overflow: 'hidden', borderWidth: 5 * k, borderColor: us.white }}>
      {/* soft peach sun behind the mascots */}
      <View style={{ position: 'absolute', width: width * 1.1, height: width * 1.1, borderRadius: width, backgroundColor: us.peach, opacity: 0.55, top: -width * 0.28, left: -width * 0.05 }} />
      <View style={{ flex: 1, padding: 20 * k }}>
        <Text style={{ fontFamily: font.bold, fontSize: 13 * k, color: us.ink, opacity: 0.7, textAlign: 'center' }}>{a} & {b}</Text>
        <View style={{ alignItems: 'center', marginTop: 4 * k }}>
          <Mascot source={duoMascot(d.title.id)} size={168 * k} motion={animate ? 'float' : 'none'} />
        </View>
        <Text style={{ fontFamily: usFont.serif, fontSize: 36 * k, lineHeight: 39 * k, color: us.ink, textAlign: 'center', marginTop: 2 * k }} adjustsFontSizeToFit numberOfLines={2}>
          {d.title.name}
        </Text>
        <Text style={{ fontFamily: font.body, fontSize: 14.5 * k, lineHeight: 20 * k, color: us.ink, textAlign: 'center', marginTop: 8 * k, opacity: 0.85 }} numberOfLines={3}>
          {d.title.line}
        </Text>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: us.ink, borderRadius: 22 * k, paddingVertical: 12 * k, paddingHorizontal: 22 * k, alignItems: 'center', transform: [{ rotate: '-2deg' }] }}>
            <Text style={{ fontFamily: font.bold, fontSize: 12 * k, color: us.blush }}>Texting chemistry</Text>
            <Text style={{ fontFamily: font.display, fontSize: 46 * k, lineHeight: 50 * k, letterSpacing: -2 * k, color: us.text }}>{d.chemistry}%</Text>
            <Text style={{ fontFamily: usFont.serif, fontSize: 14 * k, color: us.peach }}>{chemistryLabel(d.chemistry)}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 * k, marginBottom: 12 * k }}>
          {tiles.map((t) => (
            <View key={t.l} style={{ flex: 1, backgroundColor: 'rgba(42,14,43,0.09)', borderRadius: 14 * k, paddingVertical: 8 * k, alignItems: 'center' }}>
              <Text style={{ fontFamily: font.display, fontSize: 18 * k, color: us.ink }}>{t.v}</Text>
              <Text style={{ fontFamily: font.bold, fontSize: 10.5 * k, color: us.ink, opacity: 0.7 }}>{t.l}</Text>
            </View>
          ))}
        </View>
        <UsWatermark color={us.ink} scale={k} />
      </View>
    </View>
  );
});
