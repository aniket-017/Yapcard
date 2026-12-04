import type { Msg, ParsedChat } from '../types';

// A made-up chat so people can see the recap before exporting their own.
type P = { name: string; weight: number; night: number; lines: string[]; media: number };

const PEOPLE: P[] = [
  { name: 'Aarav', weight: 34, night: 0.1, media: 0.05, lines: ['guys listen', 'ok so', 'you will not believe what happened', 'wait', 'I have news', 'hello??', 'anyone alive?', 'plan for saturday?', 'who is coming', 'reply fast'] },
  { name: 'Meera', weight: 22, night: 0.05, media: 0.3, lines: ['😂😂😂', 'hahaha stop', 'look at this 😭', 'I can’t 💀', 'lol', 'this is so us 😂', 'sending the pics now'] },
  { name: 'Kabir', weight: 16, night: 0.7, media: 0.05, lines: ['anyone up?', 'can’t sleep', 'just watched the whole season', 'why is nobody awake', 'ok new theory about the ending', 'who wants food rn'] },
  { name: 'Zoya', weight: 12, night: 0.05, media: 0.02, lines: ['Honestly I think we should plan this properly because last time nobody confirmed until the final hour and then half of us showed up late and the table was gone', 'Let me explain why that restaurant is a bad idea, starting with the parking situation and ending with the fact that the menu has not changed since 2019', 'I made a full list of options with prices and timings, please read it before replying with just ok'] },
  { name: 'Dev', weight: 10, night: 0.1, media: 0.02, lines: ['k', 'ok', 'fine', 'hmm', 'sure', 'where?', 'when?', 'why?', 'who all?'] },
  { name: 'Riya', weight: 3, night: 0.1, media: 0.1, lines: ['just saw this', 'sorry was busy', 'what did I miss', 'in'] },
];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function demoChat(): ParsedChat {
  const rand = rng(42);
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
  const year = new Date().getFullYear();
  const start = new Date(year, 0, 3).getTime();
  const end = Math.min(Date.now(), new Date(year, 11, 28).getTime());
  const days = Math.max(30, Math.floor((end - start) / 86400000));
  const totalW = PEOPLE.reduce((s, p) => s + p.weight, 0);
  const messages: Msg[] = [];
  const bigDay = Math.floor(days * 0.6);

  for (let d = 0; d < days; d++) {
    if (d > days * 0.3 && d < days * 0.3 + 9) continue; // the great silence
    const n = d === bigDay ? 140 : Math.floor(rand() * 26);
    let last = '';
    for (let i = 0; i < n; i++) {
      let r = rand() * totalW;
      let p = PEOPLE[0];
      for (const q of PEOPLE) {
        r -= q.weight;
        if (r <= 0) { p = q; break; }
      }
      if (p.name === 'Riya' && d % 23 !== 0) continue;
      const night = rand() < p.night;
      const hour = night ? Math.floor(rand() * 4) : 9 + Math.floor(rand() * 14);
      const ts = start + d * 86400000 + hour * 3600000 + Math.floor(rand() * 3600000);
      const isMedia = rand() < p.media;
      const text = isMedia ? '<Media omitted>' : pick(p.lines);
      messages.push({ ts, author: p.name, text, kind: isMedia ? 'media' : 'text' });
      // Aarav double and triple texts.
      if (p.name === 'Aarav' && p.name !== last && rand() < 0.5) {
        for (let k = 1; k <= 3; k++) messages.push({ ts: ts + k * 20000, author: p.name, text: pick(p.lines), kind: 'text' });
      }
      last = p.name;
    }
  }
  messages.sort((a, b) => a.ts - b.ts);
  return { title: 'Weekend Plans (never happen)', source: 'whatsapp', messages };
}

// A made-up chat between two people for the Just Us demo.
export function demoDuoChat(): ParsedChat {
  const rand = rng(7);
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
  const year = new Date().getFullYear();
  const start = new Date(year, 1, 14, 21, 12).getTime();
  const end = Math.min(Date.now(), new Date(year, 11, 28).getTime());
  const days = Math.max(40, Math.floor((end - start) / 86400000));
  const A = 'Aarav';
  const B = 'Meera';
  const aLines = ['good morning ☀️', 'did you eat?', 'miss you already', 'call me when you’re free', 'I’m 5 min away (I’m not)', 'sorry sorry sorry', 'what are we eating tonight', 'you up?', 'ok but hear me out', 'love you ❤️', 'that was the best day', 'can’t stop thinking about that pasta', 'reached home', 'you’re so cute when you’re angry', 'goodnight babe 😴'];
  const bLines = ['haha', 'hahaha stop 😂', 'goodnight 🥰', 'no YOU', 'ok', 'send pics', 'I told you so', 'miss you 💕', 'you’re late again', 'fine 🙄', 'babe look at this', 'this is literally us', 'sleep now', 'ily', 'sorry babe 🥺', 'good morning baby'];
  const messages: Msg[] = [{ ts: start, author: A, text: 'hey, it was really nice meeting you today 🙂', kind: 'text' }, { ts: start + 240000, author: B, text: 'haha same! your friends are crazy', kind: 'text' }];
  for (let d = 1; d < days; d++) {
    if (d % 37 === 0) continue; // the occasional quiet day
    const n = 6 + Math.floor(rand() * 22);
    let t = start + d * 86400000 + (8 + Math.floor(rand() * 3)) * 3600000;
    for (let i = 0; i < n; i++) {
      const late = rand() < 0.12;
      t += late ? 0 : Math.floor(rand() * 40 * 60000);
      const who = rand() < 0.58 ? A : B;
      const ts = late ? start + d * 86400000 + (24 + Math.floor(rand() * 2)) * 3600000 + Math.floor(rand() * 3600000) : t;
      const media = rand() < 0.06;
      messages.push({ ts, author: who, text: media ? '<Media omitted>' : pick(who === A ? aLines : bLines), kind: media ? 'media' : 'text' });
    }
  }
  messages.sort((x, y) => x.ts - y.ts);
  return { title: 'Meera ❤️', source: 'whatsapp', messages };
}
