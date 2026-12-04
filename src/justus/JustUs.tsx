import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ParsedChat, ViewRef } from '../types';
import { computeDuo, DuoError, pickPair, pickSaidIt, type DuoStats } from '../lib/duo';
import { ImportError, pickChatFile } from '../lib/importFile';
import { demoDuoChat } from '../lib/demoChat';
import { sendOnWhatsApp, shareView } from '../lib/share';
import { duoCaption } from '../lib/captions';
import { firstName, font } from '../theme';
import { Mascot } from '../components/Mascot';
import { Rise } from '../components/ui';
import { mascots } from '../mascots';
import { DuoStory } from './DuoStory';
import { DuoCard } from './DuoCard';
import { LikelyGame, SaidItGame } from './Games';
import { us, usFont } from './theme';
import { Serif, UsButton } from './ui';

type View_ = 'home' | 'story' | 'card' | 'saidit' | 'likely';

const friendly = (e: unknown) =>
  e instanceof DuoError || e instanceof ImportError ? e.message : 'Couldn’t read that file. Pick the .txt or .zip from WhatsApp’s “Export chat”.';

/** "Just Us": everything for two people, in its own look, inside Yapcard. */
export function JustUs({ onExit }: { onExit: () => void }) {
  const [view, setView] = useState<View_>('home');
  const [chat, setChat] = useState<ParsedChat | null>(null);
  const [duo, setDuo] = useState<DuoStats | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saidSeed, setSaidSeed] = useState(Date.now());
  const [after, setAfter] = useState<'story' | 'saidit'>('story');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view === 'home') onExit();
      else setView(view === 'card' ? 'story' : 'home');
      return true;
    });
    return () => sub.remove();
  }, [view, onExit]);

  const use = (c: ParsedChat, then: 'story' | 'saidit') => {
    const d = computeDuo(c); // throws a friendly DuoError for groups and tiny chats
    setChat(c);
    setDuo(d);
    setError(null);
    setView(then);
  };

  const importChat = async (then: 'story' | 'saidit') => {
    setError(null);
    setBusy(true);
    setAfter(then);
    try {
      const picked = await pickChatFile();
      if (picked) use(picked.chat, then);
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const demo = (then: 'story' | 'saidit') => use(demoDuoChat(), then);

  if (view === 'story' && duo) return <DuoStory d={duo} onDone={() => setView('card')} onClose={() => setView('card')} />;
  if (view === 'card' && duo) return <CardView d={duo} onPlaySaid={() => { setSaidSeed(Date.now()); setView('saidit'); }} onPlayLikely={() => setView('likely')} onHome={() => setView('home')} onReplay={() => setView('story')} />;
  if (view === 'saidit' && chat) {
    const pair = pickPair(chat);
    return <SaidItGame key={saidSeed} rounds={pickSaidIt(chat, pair, 10, saidSeed)} pair={pair} onClose={() => setView(duo ? 'card' : 'home')} onAgain={() => setSaidSeed(Date.now())} />;
  }
  if (view === 'likely') return <LikelyGame initialNames={duo ? [duo.a.name, duo.b.name] : undefined} onClose={() => setView(duo ? 'card' : 'home')} />;

  return <Home busy={busy} error={error} after={after} hasChat={!!chat} onImport={importChat} onDemo={demo} onLikely={() => setView('likely')} onSaidIt={() => (chat ? (setSaidSeed(Date.now()), setView('saidit')) : importChat('saidit'))} onExit={onExit} onRecap={() => (duo ? setView('story') : importChat('story'))} />;
}

function Home({
  busy, error, after, hasChat, onImport, onDemo, onLikely, onSaidIt, onExit, onRecap,
}: {
  busy: boolean; error: string | null; after: 'story' | 'saidit'; hasChat: boolean;
  onImport: (then: 'story' | 'saidit') => void; onDemo: (then: 'story' | 'saidit') => void;
  onLikely: () => void; onSaidIt: () => void; onExit: () => void; onRecap: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: us.bg }} contentContainerStyle={[h.wrap, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 30 }]}>
      <Pressable onPress={onExit} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back to Yapcard">
        <Text style={h.back}>Back to Yapcard</Text>
      </Pressable>

      <View style={h.hero}>
        <View style={h.glow} />
        <Mascot source={mascots.pair} size={250} motion="float" pop />
      </View>
      <Rise delay={150}>
        <Serif style={h.h1}>Just Us</Serif>
        <Text style={h.sub}>For the two of you: partners, best friends, siblings. Find out what your chat really says.</Text>
      </Rise>

      {busy && (
        <View style={h.busy}>
          <ActivityIndicator color={us.rose} />
          <Text style={h.busyText}>Reading your chat…</Text>
        </View>
      )}
      {error && <Text style={h.error} accessibilityRole="alert">{error}</Text>}

      <Rise delay={250} style={[h.card, { backgroundColor: us.blush }]}>
        <View style={h.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={h.cardTitle}>Our chat, wrapped</Text>
            <Text style={h.cardText}>Your texting chemistry score, who texts first, who’s more in love, and the very first message.</Text>
          </View>
          <Mascot source={mascots.yay} size={84} motion="bob" />
        </View>
        <View style={h.row}>
          <UsButton label={hasChat ? 'See our recap' : 'Import our chat'} kind="ink" small onPress={onRecap} style={{ flex: 1.3 }} disabled={busy} />
          <UsButton label="Demo" kind="cream" small onPress={() => onDemo('story')} style={{ flex: 1, borderWidth: 2, borderColor: us.ink }} disabled={busy} />
        </View>
      </Rise>

      <Rise delay={350} style={[h.card, { backgroundColor: us.peach }]}>
        <View style={h.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={h.cardTitle}>Who’s more likely?</Text>
            <Text style={h.cardText}>Play on one phone. No chat needed. Answer in secret, then see how in sync you are.</Text>
          </View>
          <Mascot source={mascots.think} size={84} motion="wiggle" />
        </View>
        <UsButton label="Play now" kind="ink" small onPress={onLikely} />
      </Rise>

      <Rise delay={450} style={[h.card, { backgroundColor: us.lavender }]}>
        <View style={h.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={h.cardTitle}>Who said it?</Text>
            <Text style={h.cardText}>Real lines from your chat. Guess which of you sent each one.</Text>
          </View>
          <Mascot source={mascots.oops} size={84} motion="bounce" delay={300} />
        </View>
        <View style={h.row}>
          <UsButton label={hasChat ? 'Play' : 'Import our chat'} kind="ink" small onPress={onSaidIt} style={{ flex: 1.3 }} disabled={busy} />
          <UsButton label="Demo" kind="cream" small onPress={() => onDemo('saidit')} style={{ flex: 1, borderWidth: 2, borderColor: us.ink }} disabled={busy} />
        </View>
      </Rise>

      <Text style={h.privacy}>Works with a WhatsApp or Telegram chat between two people. It’s read on this phone and never uploaded.</Text>
    </ScrollView>
  );
}

function CardView({ d, onPlaySaid, onPlayLikely, onHome, onReplay }: { d: DuoStats; onPlaySaid: () => void; onPlayLikely: () => void; onHome: () => void; onReplay: () => void }) {
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const ref = useRef<ViewRef>(null);
  const cw = Math.max(220, Math.min(W - 70, 360, ((H - insets.top - insets.bottom - 366) * 9) / 16));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: us.bg }} contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24, paddingHorizontal: 22, gap: 14 }}>
      <Serif style={{ fontSize: 28 }}>{firstName(d.a.name)} & {firstName(d.b.name)}</Serif>
      <DuoCard ref={ref} d={d} width={cw} height={(cw * 16) / 9} />
      <View style={{ alignSelf: 'stretch', maxWidth: 480, width: '100%', gap: 10 }}>
        <UsButton label="Share our card" onPress={() => shareView(ref, `${firstName(d.a.name)} & ${firstName(d.b.name)}`)} />
        <UsButton label="Send on WhatsApp" kind="whatsapp" onPress={() => sendOnWhatsApp(duoCaption(d))} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <UsButton label="Who said it?" kind="outline" small onPress={onPlaySaid} style={{ flex: 1 }} />
          <UsButton label="More likely?" kind="outline" small onPress={onPlayLikely} style={{ flex: 1 }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 }}>
          <Pressable onPress={onReplay} hitSlop={12} accessibilityRole="button"><Text style={h.link}>Replay the recap</Text></Pressable>
          <Pressable onPress={onHome} hitSlop={12} accessibilityRole="button"><Text style={h.link}>Just Us home</Text></Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const h = StyleSheet.create({
  wrap: { paddingHorizontal: 22, gap: 16, maxWidth: 540, width: '100%', alignSelf: 'center' },
  back: { color: us.dim, fontFamily: font.bold, fontSize: 15 },
  hero: { alignItems: 'center', justifyContent: 'center', height: 250, marginTop: 4 },
  glow: { position: 'absolute', width: 230, height: 230, borderRadius: 115, backgroundColor: us.rose, opacity: 0.28 },
  h1: { fontSize: 58, lineHeight: 62, textAlign: 'center' },
  sub: { color: us.dim, fontFamily: font.body, fontSize: 16.5, lineHeight: 24, textAlign: 'center', marginTop: 6 },
  busy: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  busyText: { color: us.text, fontFamily: font.bold, fontSize: 15 },
  error: { color: '#FFB3C4', fontFamily: font.body, fontSize: 15, lineHeight: 21, textAlign: 'center' },
  card: { borderRadius: 28, padding: 18, gap: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle: { color: us.ink, fontFamily: usFont.serif, fontSize: 26, lineHeight: 30 },
  cardText: { color: us.ink, fontFamily: font.body, fontSize: 14.5, lineHeight: 20, marginTop: 4, opacity: 0.85 },
  row: { flexDirection: 'row', gap: 10 },
  privacy: { color: us.dim, fontFamily: font.body, fontSize: 13.5, lineHeight: 19, textAlign: 'center', marginTop: 4 },
  link: { color: us.dim, fontFamily: font.bold, fontSize: 15 },
});
