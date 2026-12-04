import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ViewRef } from '../types';
import type { DuoStats, Person } from '../lib/duo';
import { chemistryLabel } from '../lib/duo';
import { dateLabel, firstName, fmt, font, hourLabel } from '../theme';
import { CountUp, Rise } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { duoMascot, mascots } from '../mascots';
import { shareView } from '../lib/share';
import { us, usFont, usSlides } from './theme';
import { Bubble, UsButton, UsWatermark } from './ui';

const Ink = React.createContext<string>(us.text);
function T({ style, ...rest }: TextProps) {
  const color = React.useContext(Ink);
  return <Text {...rest} style={[{ color }, style]} />;
}

const replyLabel = (min: number | null) =>
  min === null ? 'not enough replies' : min < 1 ? `${Math.max(1, Math.round(min * 60))} sec` : min < 90 ? `${Math.round(min)} min` : `${(min / 60).toFixed(1)} hrs`;

/** A tug-of-war bar between the two of you. `a` is the left share, 0..1. */
function Split({ a, nameA, nameB, labelA, labelB }: { a: number; nameA: string; nameB: string; labelA: string; labelB: string }) {
  const color = React.useContext(Ink);
  const pct = Math.max(0.06, Math.min(0.94, a));
  return (
    <View style={{ marginTop: 22 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T style={st.splitName}>{nameA}</T>
        <T style={st.splitName}>{nameB}</T>
      </View>
      <View style={[st.splitTrack, { borderColor: color }]}>
        <View style={{ width: `${pct * 100}%`, backgroundColor: color, height: '100%' }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <T style={st.splitVal}>{labelA}</T>
        <T style={st.splitVal}>{labelB}</T>
      </View>
    </View>
  );
}

type Slide = { key: string; render: () => React.ReactNode };

function buildSlides(d: DuoStats): Slide[] {
  const A = firstName(d.a.name);
  const B = firstName(d.b.name);
  const by = (f: (p: Person) => number): [Person, Person] => (f(d.a) >= f(d.b) ? [d.a, d.b] : [d.b, d.a]);
  const out: Slide[] = [];

  out.push({
    key: 'intro',
    render: () => (
      <View style={st.center}>
        <Mascot source={mascots.pair} size={230} motion="float" pop />
        <Rise delay={250}><T style={[st.serif, { fontSize: 50, lineHeight: 54, textAlign: 'center', marginTop: 10 }]}>{A} & {B}</T></Rise>
        <Rise delay={450}><T style={[st.lead, { textAlign: 'center' }]}>Let’s see what your chat says about the two of you.</T></Rise>
        <Rise delay={800}><T style={[st.hint, { textAlign: 'center' }]}>Tap the right side to continue</T></Rise>
      </View>
    ),
  });

  if (d.first) {
    const f = d.first;
    out.push({
      key: 'started',
      render: () => (
        <View style={st.body}>
          <Rise><T style={st.kicker}>How it started</T></Rise>
          <Rise delay={120}><T style={[st.serif, st.h1]}>{dateLabel(f.ts)}</T></Rise>
          <Rise delay={300}><T style={st.lead}>The first message in this chat, from {firstName(f.author)}:</T></Rise>
          <Rise delay={550} style={{ marginTop: 18 }}><Bubble text={f.text.length > 160 ? f.text.slice(0, 160) + '…' : f.text} side={f.author === d.a.name ? 'left' : 'right'} /></Rise>
          <Rise delay={850}><T style={[st.lead, { marginTop: 22 }]}>And look at you now.</T></Rise>
        </View>
      ),
    });
  }

  out.push({
    key: 'numbers',
    render: () => (
      <View style={st.body}>
        <Rise><T style={st.lead}>Since then, you’ve sent each other</T></Rise>
        <InkCount to={d.totalMessages} />
        <Rise delay={200}><T style={[st.serif, { fontSize: 32, lineHeight: 36 }]}>messages</T></Rise>
        <Rise delay={500}><T style={st.lead}>across {fmt(d.spanDays)} days. You talked on {fmt(d.activeDays)} of them.</T></Rise>
        {d.longestStreakDays >= 3 && <Rise delay={750}><Text style={st.badge}>Longest streak: {d.longestStreakDays} days in a row 🔥</Text></Rise>}
      </View>
    ),
  });

  const [cf] = by((p) => p.starters);
  const firstShare = d.a.starters + d.b.starters ? d.a.starters / (d.a.starters + d.b.starters) : 0.5;
  out.push({
    key: 'first',
    render: () => (
      <View style={st.body}>
        <Rise><T style={st.kicker}>Who texts first?</T></Rise>
        <Rise delay={120}><T style={[st.serif, st.h1]}>{Math.abs(firstShare - 0.5) < 0.06 ? 'You both do.' : `${firstName(cf.name)} does.`}</T></Rise>
        <Rise delay={300}>
          <Split a={firstShare} nameA={A} nameB={B} labelA={`${fmt(d.a.starters)} times`} labelB={`${fmt(d.b.starters)} times`} />
        </Rise>
        <Rise delay={500}><T style={[st.lead, { marginTop: 22 }]}>
          {Math.abs(firstShare - 0.5) < 0.06 ? 'Perfectly even effort. Suspiciously healthy.' : `${firstName(cf.name)} breaks the silence. ${firstName((cf === d.a ? d.b : d.a).name)}, maybe text first tomorrow?`}
        </T></Rise>
      </View>
    ),
  });

  if (d.a.medianReplyMin !== null || d.b.medianReplyMin !== null) {
    const ra = d.a.medianReplyMin ?? 9999;
    const rb = d.b.medianReplyMin ?? 9999;
    const fast = ra <= rb ? d.a : d.b;
    out.push({
      key: 'speed',
      render: () => (
        <View style={st.body}>
          <Rise><T style={st.kicker}>The reply race</T></Rise>
          <Rise delay={120}><T style={[st.serif, st.h1]}>{firstName(fast.name)} replies faster.</T></Rise>
          <Rise delay={300} style={{ marginTop: 20, gap: 14 }}>
            {[d.a, d.b].map((p) => (
              <View key={p.name} style={st.raceRow}>
                <T style={st.raceName}>{firstName(p.name)}</T>
                <T style={st.raceVal}>{replyLabel(p.medianReplyMin)}</T>
              </View>
            ))}
          </Rise>
          <Rise delay={500}><T style={[st.lead, { marginTop: 18 }]}>That’s the typical time to reply. Somebody is always checking their phone.</T></Rise>
        </View>
      ),
    });
  }

  const loveTotal = d.a.love + d.b.love;
  if (loveTotal >= 3) {
    const [lover] = by((p) => p.love);
    out.push({
      key: 'love',
      render: () => (
        <View style={st.body}>
          <Rise><T style={st.kicker}>Who’s more in love?</T></Rise>
          <Rise delay={120}><T style={[st.serif, st.h1]}>{Math.abs(d.a.love - d.b.love) / loveTotal < 0.1 ? 'Tied. Gross.' : `It’s ${firstName(lover.name)}.`}</T></Rise>
          <Rise delay={300}>
            <Split a={d.a.love / loveTotal} nameA={A} nameB={B} labelA={`${fmt(d.a.love)} ❤️`} labelB={`${fmt(d.b.love)} ❤️`} />
          </Rise>
          <Rise delay={500}><T style={[st.lead, { marginTop: 22 }]}>Hearts, “love you”s and “miss you”s, counted.</T></Rise>
        </View>
      ),
    });
  }

  const little = [
    { k: 'Sorry', a: d.a.sorry, b: d.b.sorry },
    { k: 'Good morning', a: d.a.morning, b: d.b.morning },
    { k: 'Good night', a: d.a.night, b: d.b.night },
    { k: 'Laughs', a: d.a.laughs, b: d.b.laughs },
  ].filter((x) => x.a + x.b > 0);
  const pet = d.a.petName || d.b.petName;
  if (little.length) {
    out.push({
      key: 'little',
      render: () => (
        <View style={st.body}>
          <Rise><T style={st.kicker}>The little things</T></Rise>
          <Rise delay={120}><T style={[st.serif, st.h1]}>Counted, so you can’t deny it.</T></Rise>
          <Rise delay={300} style={st.table}>
            <View style={st.tRow}>
              <T style={[st.tCell, { flex: 1.4 }]} />
              <T style={[st.tHead]} numberOfLines={1}>{A}</T>
              <T style={[st.tHead]} numberOfLines={1}>{B}</T>
            </View>
            {little.map((x) => (
              <View key={x.k} style={st.tRow}>
                <T style={[st.tCell, { flex: 1.4 }]}>{x.k}</T>
                <T style={[st.tNum, x.a > x.b && st.win]}>{fmt(x.a)}</T>
                <T style={[st.tNum, x.b > x.a && st.win]}>{fmt(x.b)}</T>
              </View>
            ))}
          </Rise>
          {pet && <Rise delay={550}><Text style={st.badge}>Most used name: “{pet}”</Text></Rise>}
          <Rise delay={700}><T style={st.lead}>Busiest hour together: {hourLabel(d.busiestHour)}.</T></Rise>
        </View>
      ),
    });
  }

  out.push({
    key: 'chem',
    render: () => (
      <View style={st.center}>
        <Rise><T style={[st.kicker, { textAlign: 'center' }]}>Your texting chemistry</T></Rise>
        <View style={st.ring}>
          <InkCount to={d.chemistry} suffix="%" />
        </View>
        <Rise delay={1200}><T style={[st.serif, { fontSize: 34, textAlign: 'center' }]}>{chemistryLabel(d.chemistry)}</T></Rise>
        <Rise delay={1400}><T style={[st.lead, { textAlign: 'center' }]}>Based on how evenly you text, who starts, how fast you reply, how often you talk and the hearts.</T></Rise>
      </View>
    ),
  });

  out.push({
    key: 'title',
    render: () => (
      <View style={st.center}>
        <Rise><T style={[st.kicker, { textAlign: 'center' }]}>You two are</T></Rise>
        <Mascot source={duoMascot(d.title.id)} size={220} motion="bounce" pop delay={150} />
        <Rise delay={400}><T style={[st.serif, { fontSize: 44, lineHeight: 48, textAlign: 'center' }]}>{d.title.name}</T></Rise>
        <Rise delay={600}><T style={[st.lead, { textAlign: 'center' }]}>{d.title.line}</T></Rise>
      </View>
    ),
  });
  return out;
}

function InkCount({ to, suffix = '' }: { to: number; suffix?: string }) {
  const color = React.useContext(Ink);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <CountUp to={to} style={[st.mega, { color }]} duration={suffix ? 1500 : 1100} />
      {!!suffix && <Text style={[st.mega, { color, fontSize: 52 }]}>{suffix}</Text>}
    </View>
  );
}

export function DuoStory({ d, onDone, onClose }: { d: DuoStats; onDone: () => void; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const slides = useMemo(() => buildSlides(d), [d]);
  const [i, setI] = useState(0);
  const shot = useRef<ViewRef>(null);
  const slide = slides[i];
  const [bg, fg] = usSlides[slide.key] || usSlides.intro;
  const last = i === slides.length - 1;
  const next = () => (last ? onDone() : setI(i + 1));
  const back = () => i > 0 && setI(i - 1);

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View ref={shot} collapsable={false} style={{ flex: 1, backgroundColor: bg }}>
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
          <Pressable style={{ flex: 1 }} onPress={back} accessibilityLabel="Previous" />
          <Pressable style={{ flex: 2 }} onPress={next} accessibilityLabel="Next" />
        </View>
        <Ink.Provider value={fg}>
          <View key={slide.key} pointerEvents="none" style={{ flex: 1, paddingTop: insets.top + 56, paddingBottom: insets.bottom + 100, paddingHorizontal: 26, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
            {slide.render()}
            <UsWatermark color={fg} />
          </View>
        </Ink.Provider>
      </View>
      <View style={[st.progress, { top: insets.top + 12 }]} pointerEvents="none">
        {slides.map((_, k) => <View key={k} style={[st.seg, { backgroundColor: fg, opacity: k <= i ? 1 : 0.25 }]} />)}
      </View>
      <Pressable onPress={onClose} style={[st.close, { top: insets.top + 26 }]} accessibilityRole="button" accessibilityLabel="Close recap" hitSlop={10}>
        <Text style={{ fontFamily: font.display, fontSize: 16, color: fg }}>✕</Text>
      </Pressable>
      <View style={[st.footer, { bottom: insets.bottom + 22 }]} pointerEvents="box-none">
        {last ? (
          <UsButton label="See our card" kind={fg === us.text ? 'rose' : 'ink'} onPress={onDone} />
        ) : (
          <UsButton label="Share this slide" kind={fg === us.text ? 'outline' : 'ink'} small onPress={() => shareView(shot, `${firstName(d.a.name)} & ${firstName(d.b.name)}`)} />
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  kicker: { fontFamily: font.bold, fontSize: 16 },
  serif: { fontFamily: usFont.serif, letterSpacing: -0.6 },
  h1: { fontSize: 46, lineHeight: 50, marginTop: 8 },
  lead: { fontFamily: font.body, fontSize: 19, lineHeight: 27, marginTop: 12 },
  hint: { fontFamily: font.bold, fontSize: 14, marginTop: 30, opacity: 0.7 },
  mega: { fontFamily: font.display, fontSize: 88, lineHeight: 94, letterSpacing: -4 },
  badge: { alignSelf: 'flex-start', marginTop: 20, backgroundColor: us.ink, color: us.text, fontFamily: font.bold, fontSize: 15, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, overflow: 'hidden', transform: [{ rotate: '-1.5deg' }] },
  splitName: { fontFamily: font.display, fontSize: 18 },
  splitVal: { fontFamily: font.bold, fontSize: 14.5, opacity: 0.85 },
  splitTrack: { height: 26, borderRadius: 13, borderWidth: 2.5, overflow: 'hidden', marginTop: 8 },
  raceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', borderBottomWidth: 2, borderColor: 'rgba(42,14,43,0.2)', paddingBottom: 10 },
  raceName: { fontFamily: font.display, fontSize: 24 },
  raceVal: { fontFamily: font.display, fontSize: 30, letterSpacing: -1 },
  table: { marginTop: 20, gap: 10 },
  tRow: { flexDirection: 'row', alignItems: 'baseline' },
  tHead: { flex: 1, fontFamily: font.display, fontSize: 16, textAlign: 'right' },
  tCell: { fontFamily: font.bold, fontSize: 17 },
  tNum: { flex: 1, fontFamily: font.display, fontSize: 24, textAlign: 'right', opacity: 0.6 },
  win: { opacity: 1 },
  ring: { width: 220, height: 220, borderRadius: 110, borderWidth: 10, borderColor: us.rose, alignItems: 'center', justifyContent: 'center', marginVertical: 18 },
  progress: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 4, borderRadius: 2 },
  close: { position: 'absolute', right: 16, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(128,64,110,0.25)' },
  footer: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
