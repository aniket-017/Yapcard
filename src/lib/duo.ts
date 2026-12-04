import type { Msg, ParsedChat } from '../types';
import { emojisIn } from './stats';

// "Just Us": stats for a chat between two people (partners, best friends, siblings).

const HOUR = 3600000;
const DAY = 24 * HOUR;
const SILENCE = 6 * HOUR;

const HEARTS = new Set(['❤️', '❤', '🥰', '😍', '😘', '💕', '💖', '💗', '💓', '💞', '💘', '💝', '💋', '🫶', '♥️', '❤️‍🔥', '😚', '💌', '🤍', '💜', '🩷', '💙', '💛', '💚', '🧡']);
const LOVE_WORDS = /\b(love you|luv u|love u|ily|i love|miss you|missing you|miss u)\b/i;
const PET_NAMES = ['baby', 'babe', 'bae', 'jaan', 'jaanu', 'shona', 'sona', 'darling', 'sweetheart', 'honey', 'cutie', 'bubu', 'babu', 'princess', 'hero', 'pookie', 'bestie', 'bro', 'sis', 'dude'];
const PET_RE = new RegExp(`\\b(${PET_NAMES.join('|')})\\b`, 'gi');
const SORRY = /\b(sorry|sry|soz|my bad|maaf|apologi[sz]e)\b/i;
const MORNING = /\b(good\s?morning|gm|morning|subah)\b/i;
const NIGHT = /\b(good\s?night|gn|night night|sweet dreams|shubh ratri)\b/i;
const LAUGH = /(\b(?:a?ha(?:ha)+h?|he(?:he)+|lo+l+|lmf?ao+|rofl|xd+)\b|😂|🤣|💀)/i;
const LINK = /https?:\/\/|www\./i;

export class DuoError extends Error {}

export type Person = {
  name: string;
  messages: number;
  share: number;
  words: number;
  avgWords: number;
  starters: number;
  replies: number;
  medianReplyMin: number | null;
  love: number; // hearts + love words
  sorry: number;
  morning: number;
  night: number; // "good night" messages
  lateNight: number; // sent 00:00-04:59
  laughs: number;
  questions: number;
  petName: string | null; // most used pet name
};

export type DuoStats = {
  a: Person;
  b: Person;
  totalMessages: number;
  start: number;
  end: number;
  spanDays: number;
  activeDays: number;
  longestStreakDays: number;
  busiestHour: number;
  first: { ts: number; author: string; text: string } | null;
  chemistry: number; // 0-100
  chemistryParts: { balance: number; effort: number; speed: number; consistency: number; warmth: number };
  title: DuoTitle;
};

export type DuoTitle = { id: string; name: string; emoji: string; line: string };

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const dayKey = (ts: number) => {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** The two people to compare. Accepts a 1-to-1 chat, or a group where two people send almost everything. */
export function pickPair(chat: ParsedChat): [string, string] {
  const counts = new Map<string, number>();
  for (const m of chat.messages) counts.set(m.author, (counts.get(m.author) || 0) + 1);
  const ranked = [...counts.entries()].sort((x, y) => y[1] - x[1]);
  if (ranked.length < 2) throw new DuoError('Only one person is talking in that chat. Pick a chat between two people.');
  const total = chat.messages.length;
  if ((ranked[0][1] + ranked[1][1]) / total < 0.9) {
    throw new DuoError('That looks like a group chat. Just Us works with a chat between two people — use the main Yapcard for groups.');
  }
  return [ranked[0][0], ranked[1][0]];
}

export function computeDuo(chat: ParsedChat): DuoStats {
  const [na, nb] = pickPair(chat);
  const msgs: Msg[] = chat.messages.filter((m) => m.author === na || m.author === nb);
  if (msgs.length < 20) throw new DuoError('That chat is too short. Try one with at least 20 messages.');

  type Acc = Person & { replyTimes: number[]; pets: Map<string, number> };
  const mk = (name: string): Acc => ({
    name, messages: 0, share: 0, words: 0, avgWords: 0, starters: 0, replies: 0, medianReplyMin: null,
    love: 0, sorry: 0, morning: 0, night: 0, lateNight: 0, laughs: 0, questions: 0, petName: null,
    replyTimes: [], pets: new Map(),
  });
  const acc = { [na]: mk(na), [nb]: mk(nb) } as Record<string, Acc>;
  const hours = new Array(24).fill(0);
  const days = new Set<number>();
  let prev: Msg | null = null;
  let first: DuoStats['first'] = null;

  for (const m of msgs) {
    const p = acc[m.author];
    p.messages++;
    const h = new Date(m.ts).getHours();
    hours[h]++;
    if (h < 5) p.lateNight++;
    days.add(dayKey(m.ts));

    if (m.kind === 'text') {
      if (!first && m.text.length > 1) first = { ts: m.ts, author: m.author, text: m.text };
      const words = m.text.split(/\s+/).filter(Boolean).length;
      p.words += words;
      const hearts = emojisIn(m.text).filter((e) => HEARTS.has(e)).length;
      p.love += hearts + (LOVE_WORDS.test(m.text) ? 1 : 0);
      if (SORRY.test(m.text)) p.sorry++;
      if (MORNING.test(m.text)) p.morning++;
      if (NIGHT.test(m.text)) p.night++;
      if (LAUGH.test(m.text)) p.laughs++;
      if (m.text.includes('?')) p.questions++;
      for (const hit of m.text.match(PET_RE) || []) {
        const k = hit.toLowerCase();
        p.pets.set(k, (p.pets.get(k) || 0) + 1);
      }
    }

    if (!prev || m.ts - prev.ts >= SILENCE) p.starters++;
    else if (prev.author !== m.author) {
      p.replies++;
      p.replyTimes.push((m.ts - prev.ts) / 60000);
    }
    prev = m;
  }

  const total = msgs.length;
  const finish = (p: Acc): Person => {
    const textMsgs = Math.max(1, p.messages);
    const pet = [...p.pets.entries()].sort((x, y) => y[1] - x[1])[0];
    const { replyTimes, pets, ...rest } = p;
    return {
      ...rest,
      share: p.messages / total,
      avgWords: p.words / textMsgs,
      medianReplyMin: replyTimes.length >= 5 ? median(replyTimes) : null,
      petName: pet && pet[1] >= 3 ? pet[0] : null,
    };
  };
  const a = finish(acc[na]);
  const b = finish(acc[nb]);

  const start = msgs[0].ts;
  const end = msgs[msgs.length - 1].ts;
  const spanDays = Math.max(1, Math.round((end - start) / DAY) + 1);
  const sortedDays = [...days].sort((x, y) => x - y);
  let streak = 1;
  let best = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    streak = sortedDays[i] - sortedDays[i - 1] < 1.2 * DAY ? streak + 1 : 1;
    if (streak > best) best = streak;
  }
  let busiestHour = 0;
  for (let h = 1; h < 24; h++) if (hours[h] > hours[busiestHour]) busiestHour = h;

  // Texting chemistry: how evenly and how warmly the two of you show up for each other.
  const even = (x: number, y: number) => (x + y === 0 ? 1 : 1 - Math.abs(x - y) / (x + y));
  const balance = even(a.messages, b.messages);
  const effort = even(a.starters, b.starters);
  const med = median([a.medianReplyMin, b.medianReplyMin].filter((x): x is number => x !== null));
  const speed = med === null ? 0.5 : Math.max(0, Math.min(1, 1 - Math.log10(1 + med) / Math.log10(1 + 240)));
  const consistency = Math.min(1, sortedDays.length / spanDays / 0.6);
  const warmth = Math.min(1, ((a.love + b.love) / total) * 8);
  const raw = 0.25 * balance + 0.2 * effort + 0.25 * speed + 0.15 * consistency + 0.15 * warmth;
  const chemistry = Math.round(35 + raw * 64); // 35-99: nobody scores zero, nobody is "perfect"

  const parts = { balance, effort, speed, consistency, warmth };
  const stats: Omit<DuoStats, 'title'> = {
    a, b, totalMessages: total, start, end, spanDays, activeDays: sortedDays.length, longestStreakDays: best,
    busiestHour, first, chemistry, chemistryParts: parts,
  };
  return { ...stats, title: duoTitle(stats) };
}

const fn = (n: string) => n.trim().split(/\s+/)[0];

export function duoTitle(s: Omit<DuoStats, 'title'>): DuoTitle {
  const { a, b, totalMessages: total } = s;
  const lateShare = (a.lateNight + b.lateNight) / total;
  const morningPer = (a.morning + b.morning) / Math.max(1, s.activeDays);
  const lovePer100 = ((a.love + b.love) / total) * 100;
  const med = [a.medianReplyMin, b.medianReplyMin].filter((x): x is number => x !== null);
  const fast = med.length === 2 && Math.max(...med) < 3;
  const chaser = a.starters + b.starters >= 6 && Math.max(a.starters, b.starters) / (a.starters + b.starters) > 0.7;
  const talker = Math.max(a.share, b.share) > 0.66;
  const wordy = Math.max(a.avgWords, b.avgWords) / Math.max(1, Math.min(a.avgWords, b.avgWords)) > 2.2;
  const sorry = (a.sorry + b.sorry) / total > 0.02;
  const lead = (x: Person, y: Person, f: (p: Person) => number) => (f(x) >= f(y) ? [x, y] : [y, x]);

  if (lovePer100 > 12) return { id: 'lovebirds', name: 'Certified Lovebirds', emoji: '💘', line: 'More hearts than words. Get a room. Or a separate phone.' };
  if (lateShare > 0.2) return { id: 'nightowls', name: 'The 2 a.m. Club', emoji: '🌙', line: 'Your best talks happen when everyone else is asleep.' };
  if (chaser) {
    const [c, d] = lead(a, b, (p) => p.starters);
    return { id: 'chaser', name: 'The Chaser & The Chased', emoji: '🏃', line: `${fn(c.name)} texts first. ${fn(d.name)} plays it cool. Every time.` };
  }
  if (fast) return { id: 'instant', name: 'Instant Soulmates', emoji: '⚡', line: 'Replies in seconds. Phones never more than an arm away.' };
  if (wordy) {
    const [w, k] = lead(a, b, (p) => p.avgWords);
    return { id: 'essay', name: 'The Essay & The Emoji', emoji: '📜', line: `${fn(w.name)} writes paragraphs. ${fn(k.name)} replies "haha".` };
  }
  if (talker) {
    const [t, l] = lead(a, b, (p) => p.messages);
    return { id: 'talker', name: 'The Talker & The Listener', emoji: '🎙️', line: `${fn(t.name)} talks. ${fn(l.name)} reads it all. A perfect system.` };
  }
  if (sorry) return { id: 'sorry', name: 'The Sorry Champions', emoji: '🙏', line: 'Fight, apologise, repeat. Somehow it works.' };
  if (morningPer > 0.4) return { id: 'morning', name: 'The Good-Morning Club', emoji: '🌅', line: 'Every day starts with each other. Disgustingly sweet.' };
  return { id: 'twins', name: 'Texting Twins', emoji: '👯', line: 'Same energy, same pace. Basically one brain in two phones.' };
}

export const chemistryLabel = (n: number) =>
  n >= 90 ? 'Off the charts' : n >= 80 ? 'Real chemistry' : n >= 70 ? 'Strong signal' : n >= 60 ? 'Getting there' : 'Slow burn';

export type SaidItRound = { text: string; author: string };

/** Real lines for "Who said it?": short, readable, no links or numbers, half from each person. */
export function pickSaidIt(chat: ParsedChat, pair: [string, string], rounds = 10, seed = Date.now()): SaidItRound[] {
  let s = seed % 2147483647 || 1;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const good = (m: Msg) => {
    if (m.kind !== 'text' || LINK.test(m.text) || /\d{4,}/.test(m.text)) return false;
    const w = m.text.split(/\s+/).length;
    return w >= 3 && w <= 22 && m.text.length <= 140;
  };
  const pools = pair.map((n) => {
    const seen = new Set<string>();
    return chat.messages.filter((m) => m.author === n && good(m) && !seen.has(m.text.toLowerCase()) && seen.add(m.text.toLowerCase()));
  });
  const out: SaidItRound[] = [];
  for (let i = 0; i < rounds; i++) {
    const pool = pools[i % 2].length ? pools[i % 2] : pools[(i + 1) % 2];
    if (!pool.length) break;
    const idx = Math.floor(rand() * pool.length);
    const [m] = pool.splice(idx, 1);
    out.push({ text: m.text, author: m.author });
  }
  // shuffle so the answers don't alternate
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** "Who's more likely to…?" prompts. Both players pick secretly; the score is how often you agree. */
export const LIKELY_PROMPTS = [
  'Who’s more likely to fall asleep mid-conversation?',
  'Who’s more likely to forget an important date?',
  'Who’s more likely to start a fight over food?',
  'Who’s more likely to cry at a movie?',
  'Who’s more likely to reply “k” when annoyed?',
  'Who’s more likely to be late to everything?',
  'Who’s more likely to say sorry first?',
  'Who’s more likely to stalk an ex’s profile?',
  'Who’s more likely to plan the perfect surprise?',
  'Who’s more likely to get lost with GPS on?',
  'Who’s more likely to spend all the money in one day?',
  'Who’s more likely to text “I’m 5 min away” from home?',
  'Who’s more likely to steal the blanket?',
  'Who’s more likely to win an argument?',
  'Who’s more likely to survive a zombie apocalypse?',
  'Who’s more likely to send a voice note instead of typing?',
];

export const syncLabel = (agree: number, total: number) => {
  const p = total ? agree / total : 0;
  return p >= 0.9 ? 'Telepathic' : p >= 0.75 ? 'Totally in sync' : p >= 0.55 ? 'Mostly on the same page' : p >= 0.35 ? 'Agree to disagree' : 'Do you two even know each other?';
};
