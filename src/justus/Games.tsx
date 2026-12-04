import React, { useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ViewRef } from '../types';
import type { SaidItRound } from '../lib/duo';
import { LIKELY_PROMPTS, syncLabel } from '../lib/duo';
import { firstName, font } from '../theme';
import { Mascot } from '../components/Mascot';
import { Rise } from '../components/ui';
import { mascots } from '../mascots';
import { sendOnWhatsApp, shareView } from '../lib/share';
import { gameCaption } from '../lib/captions';
import { us, usFont } from './theme';
import { Bubble, Serif, UsButton, UsWatermark } from './ui';

const buzz = (ok: boolean) => {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
};

function Frame({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: us.bg, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}>
      <View style={g.top}>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back"><Text style={g.back}>Back</Text></Pressable>
        <Text style={g.topTitle}>{title}</Text>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ flex: 1, paddingHorizontal: 22, maxWidth: 560, width: '100%', alignSelf: 'center' }}>{children}</View>
    </View>
  );
}

/** The result card both games end on, sized 9:16 for Stories. */
const ResultCard = React.forwardRef<ViewRef, { big: string; label: string; sub: string; mascot: any; width: number }>(({ big, label, sub, mascot, width }, ref) => {
  const k = width / 340;
  return (
    <View ref={ref} collapsable={false} style={{ width, height: (width * 16) / 9, borderRadius: 32 * k, borderWidth: 5 * k, borderColor: us.white, backgroundColor: us.peach, padding: 20 * k, overflow: 'hidden' }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Mascot source={mascot} size={170 * k} motion="bounce" />
        <Text style={{ fontFamily: font.display, fontSize: 70 * k, letterSpacing: -3 * k, color: us.ink, marginTop: 6 * k }}>{big}</Text>
        <Text style={{ fontFamily: usFont.serif, fontSize: 30 * k, lineHeight: 34 * k, color: us.ink, textAlign: 'center' }}>{label}</Text>
        <Text style={{ fontFamily: font.body, fontSize: 15 * k, lineHeight: 21 * k, color: us.ink, textAlign: 'center', marginTop: 10 * k, opacity: 0.85 }}>{sub}</Text>
      </View>
      <UsWatermark color={us.ink} scale={k} />
    </View>
  );
});

function Result({ big, label, sub, good, onAgain, onClose, title, brag }: { big: string; label: string; sub: string; good: boolean; onAgain: () => void; onClose: () => void; title: string; brag: string }) {
  const ref = useRef<ViewRef>(null);
  return (
    <ScrollView contentContainerStyle={{ alignItems: 'center', gap: 14, paddingVertical: 10 }}>
      <ResultCard ref={ref} big={big} label={label} sub={sub} mascot={good ? mascots.yay : mascots.oops} width={260} />
      <UsButton label="Share our score" onPress={() => shareView(ref, title)} style={{ alignSelf: 'stretch' }} />
      <UsButton label="Send on WhatsApp" kind="whatsapp" onPress={() => sendOnWhatsApp(gameCaption(title, brag))} style={{ alignSelf: 'stretch' }} />
      <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
        <UsButton label="Play again" kind="outline" small onPress={onAgain} style={{ flex: 1 }} />
        <UsButton label="Done" kind="outline" small onPress={onClose} style={{ flex: 1 }} />
      </View>
    </ScrollView>
  );
}

// ─── Who said it? ────────────────────────────────────────────────────────────

export function SaidItGame({ rounds, pair, onClose, onAgain }: { rounds: SaidItRound[]; pair: [string, string]; onClose: () => void; onAgain: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= rounds.length;

  if (done) {
    const n = rounds.length;
    const good = score / n >= 0.6;
    return (
      <Frame onClose={onClose} title="Who said it?">
        <Result
          title="Who said it?"
          brag={`I got ${score}/${n}`}
          big={`${score}/${n}`}
          label={score === n ? 'You know us by heart' : good ? 'Pretty sharp' : 'Do you even read the chat?'}
          sub={`We played “Who said it?” with real lines from our chat. Can you beat ${score}/${n}?`}
          good={good}
          onAgain={onAgain}
          onClose={onClose}
        />
      </Frame>
    );
  }

  const r = rounds[i];
  const show = picked !== null;
  const right = picked === r.author;
  return (
    <Frame onClose={onClose} title={`Round ${i + 1} of ${rounds.length}`}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Serif style={{ fontSize: 34, lineHeight: 38 }}>Who said it?</Serif>
        <Rise key={i} style={{ marginTop: 22 }}>
          <Bubble text={r.text} size={21} />
        </Rise>
        <View style={{ gap: 12, marginTop: 28 }}>
          {pair.map((p) => {
            const isAnswer = p === r.author;
            return (
              <Pressable
                key={p}
                disabled={show}
                onPress={() => {
                  setPicked(p);
                  const ok = p === r.author;
                  if (ok) setScore((s) => s + 1);
                  buzz(ok);
                }}
                accessibilityRole="button"
                accessibilityLabel={p}
                style={[g.option, show && isAnswer && { backgroundColor: us.rose, borderColor: us.rose }, show && picked === p && !isAnswer && { borderColor: us.faint, opacity: 0.6 }]}
              >
                <Text style={[g.optionText, show && isAnswer && { color: us.ink }]}>{firstName(p)}{show && isAnswer ? '  ✓' : ''}</Text>
              </Pressable>
            );
          })}
        </View>
        {show && (
          <Rise style={{ marginTop: 22, alignItems: 'center', gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Mascot source={right ? mascots.yay : mascots.oops} size={64} motion="bounce" />
              <Text style={g.verdict}>{right ? 'Correct!' : `Nope, that was ${firstName(r.author)}.`}</Text>
            </View>
            <UsButton label={i + 1 === rounds.length ? 'See our score' : 'Next line'} onPress={() => { setPicked(null); setI(i + 1); }} style={{ alignSelf: 'stretch' }} />
          </Rise>
        )}
      </View>
      <Text style={g.score}>Score: {score}</Text>
    </Frame>
  );
}

// ─── Who's more likely? (no chat needed) ───────────────────────────────────

type Stage = 'names' | 'ask1' | 'pass' | 'ask2' | 'reveal' | 'done';

export function LikelyGame({ initialNames, onClose }: { initialNames?: [string, string]; onClose: () => void }) {
  const [names, setNames] = useState<[string, string]>(initialNames ? [firstName(initialNames[0]), firstName(initialNames[1])] : ['', '']);
  const [stage, setStage] = useState<Stage>('names');
  const [round, setRound] = useState(0);
  const [p1, setP1] = useState<0 | 1 | null>(null);
  const [p2, setP2] = useState<0 | 1 | null>(null);
  const [agree, setAgree] = useState(0);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));
  const ROUNDS = 8;
  const prompts = useMemo(() => {
    const xs = [...LIKELY_PROMPTS];
    let s = seed + 1;
    for (let i = xs.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [xs[i], xs[j]] = [xs[j], xs[i]];
    }
    return xs.slice(0, ROUNDS);
  }, [seed]);
  const [A, B] = names;
  const ready = A.trim().length > 0 && B.trim().length > 0;

  const restart = () => {
    setSeed((x) => x + 7);
    setRound(0);
    setAgree(0);
    setP1(null);
    setP2(null);
    setStage('ask1');
  };

  if (stage === 'names') {
    return (
      <Frame onClose={onClose} title="Who’s more likely?">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'center' }}>
          <Mascot source={mascots.pair} size={150} motion="float" style={{ alignSelf: 'center' }} />
          <Serif style={{ fontSize: 34, lineHeight: 38, textAlign: 'center', marginTop: 8 }}>Who’s more likely?</Serif>
          <Text style={[g.lead, { textAlign: 'center' }]}>No chat needed. You each answer in secret on this phone, then see how often you agree.</Text>
          <View style={{ gap: 10, marginTop: 22 }}>
            {[0, 1].map((k) => (
              <TextInput
                key={k}
                value={names[k]}
                onChangeText={(t) => setNames((n) => (k === 0 ? [t, n[1]] : [n[0], t]))}
                placeholder={k === 0 ? 'Your name' : 'Their name'}
                placeholderTextColor={us.faint}
                style={g.input}
                maxLength={20}
                returnKeyType="next"
                accessibilityLabel={k === 0 ? 'Your name' : 'Their name'}
              />
            ))}
          </View>
          <UsButton label="Start" onPress={() => setStage('ask1')} disabled={!ready} style={{ marginTop: 18 }} />
        </KeyboardAvoidingView>
      </Frame>
    );
  }

  if (stage === 'done') {
    const good = agree / ROUNDS >= 0.55;
    return (
      <Frame onClose={onClose} title="Who’s more likely?">
        <Result
          title="Who’s more likely?"
          brag={`We agreed ${Math.round((agree / ROUNDS) * 100)}%`}
          big={`${Math.round((agree / ROUNDS) * 100)}%`}
          label={syncLabel(agree, ROUNDS)}
          sub={`${A} & ${B} agreed on ${agree} of ${ROUNDS} “Who’s more likely?” questions.`}
          good={good}
          onAgain={restart}
          onClose={onClose}
        />
      </Frame>
    );
  }

  const q = prompts[round];
  const turnName = stage === 'ask1' ? A : B;

  if (stage === 'pass') {
    return (
      <Frame onClose={onClose} title={`Question ${round + 1} of ${ROUNDS}`}>
        <Pressable style={g.passWrap} onPress={() => setStage('ask2')} accessibilityRole="button" accessibilityLabel={`I'm ${B}, show me the question`}>
          <Mascot source={mascots.think} size={160} motion="wiggle" />
          <Serif style={{ fontSize: 34, lineHeight: 38, textAlign: 'center', marginTop: 12 }}>Pass the phone to {B}</Serif>
          <Text style={[g.lead, { textAlign: 'center' }]}>No peeking, {A}. {B}, tap anywhere when you’re ready.</Text>
        </Pressable>
      </Frame>
    );
  }

  if (stage === 'reveal') {
    const same = p1 === p2;
    return (
      <Frame onClose={onClose} title={`Question ${round + 1} of ${ROUNDS}`}>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Text style={g.q}>{q}</Text>
          <Rise style={{ alignItems: 'center', marginTop: 18 }}>
            <Mascot source={same ? mascots.yay : mascots.oops} size={150} motion="bounce" pop />
            <Serif style={{ fontSize: 36, textAlign: 'center', marginTop: 6 }}>{same ? 'You agree!' : 'You disagree!'}</Serif>
          </Rise>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <View style={g.ansBox}><Text style={g.ansWho}>{A} said</Text><Text style={g.ans}>{p1 === 0 ? A : B}</Text></View>
            <View style={g.ansBox}><Text style={g.ansWho}>{B} said</Text><Text style={g.ans}>{p2 === 0 ? A : B}</Text></View>
          </View>
          {!same && <Text style={[g.lead, { textAlign: 'center' }]}>Discuss. Politely.</Text>}
          <UsButton
            label={round + 1 === ROUNDS ? 'See our score' : 'Next question'}
            style={{ marginTop: 22 }}
            onPress={() => {
              setP1(null);
              setP2(null);
              if (round + 1 === ROUNDS) setStage('done');
              else {
                setRound(round + 1);
                setStage('ask1');
              }
            }}
          />
        </View>
      </Frame>
    );
  }

  // ask1 / ask2
  const choose = (who: 0 | 1) => {
    if (stage === 'ask1') {
      setP1(who);
      setStage('pass');
    } else {
      setP2(who);
      const same = who === p1;
      if (same) setAgree((x) => x + 1);
      buzz(same);
      setStage('reveal');
    }
  };
  return (
    <Frame onClose={onClose} title={`Question ${round + 1} of ${ROUNDS}`}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={g.turn}>{turnName}, answer in secret</Text>
        <Text style={g.q}>{q}</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
          {[A, B].map((n, k) => (
            <Pressable key={k} onPress={() => choose(k as 0 | 1)} style={[g.pick, k === 1 && { backgroundColor: us.lavender }]} accessibilityRole="button" accessibilityLabel={n}>
              <Mascot source={k === 0 ? mascots.wave : mascots.think} size={86} motion="bob" delay={k * 400} />
              <Text style={g.pickName} numberOfLines={1}>{n}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Frame>
  );
}

const g = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 6 },
  back: { color: us.dim, fontFamily: font.bold, fontSize: 16, width: 44 },
  topTitle: { color: us.dim, fontFamily: font.bold, fontSize: 15 },
  lead: { color: us.dim, fontFamily: font.body, fontSize: 16.5, lineHeight: 23, marginTop: 10 },
  option: { minHeight: 60, borderRadius: 30, borderWidth: 2, borderColor: us.panel2, backgroundColor: us.panel, justifyContent: 'center', paddingHorizontal: 22 },
  optionText: { color: us.text, fontFamily: font.display, fontSize: 20 },
  verdict: { color: us.text, fontFamily: usFont.serif, fontSize: 22, flexShrink: 1 },
  score: { color: us.dim, fontFamily: font.bold, fontSize: 15, textAlign: 'center' },
  input: { minHeight: 56, borderRadius: 18, backgroundColor: us.panel, color: us.text, fontFamily: font.bold, fontSize: 18, paddingHorizontal: 18 },
  turn: { color: us.peach, fontFamily: font.bold, fontSize: 16 },
  q: { color: us.text, fontFamily: usFont.serif, fontSize: 34, lineHeight: 40, marginTop: 8 },
  pick: { flex: 1, backgroundColor: us.peach, borderRadius: 26, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8 },
  pickName: { color: us.ink, fontFamily: font.display, fontSize: 20, marginTop: 6 },
  passWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ansBox: { flex: 1, backgroundColor: us.panel, borderRadius: 18, padding: 14, alignItems: 'center' },
  ansWho: { color: us.dim, fontFamily: font.bold, fontSize: 13 },
  ans: { color: us.text, fontFamily: font.display, fontSize: 20, marginTop: 2 },
});
