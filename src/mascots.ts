// Generated 3D mascots (Google Flow), one per title, background removed.
import type { ImageSourcePropType } from 'react-native';

const AWARD: Record<string, ImageSourcePropType> = {
  yapper: require('../assets/mascots/yapper.png'),
  ghost: require('../assets/mascots/ghost.png'),
  nightowl: require('../assets/mascots/nightowl.png'),
  earlybird: require('../assets/mascots/earlybird.png'),
  speed: require('../assets/mascots/speed.png'),
  slow: require('../assets/mascots/slow.png'),
  starter: require('../assets/mascots/starter.png'),
  killer: require('../assets/mascots/killer.png'),
  essay: require('../assets/mascots/essay.png'),
  oneword: require('../assets/mascots/oneword.png'),
  emoji: require('../assets/mascots/emoji.png'),
  media: require('../assets/mascots/media.png'),
  laugh: require('../assets/mascots/laugh.png'),
  question: require('../assets/mascots/question.png'),
  caps: require('../assets/mascots/caps.png'),
  spam: require('../assets/mascots/spam.png'),
  links: require('../assets/mascots/links.png'),
  deleter: require('../assets/mascots/deleter.png'),
  lurker: require('../assets/mascots/lurker.png'),
  steady: require('../assets/mascots/steady.png'),
};

const DUO: Record<string, ImageSourcePropType> = {
  lovebirds: require('../assets/mascots/duo-lovebirds.png'),
  nightowls: require('../assets/mascots/duo-nightowls.png'),
  chaser: require('../assets/mascots/duo-chaser.png'),
  instant: require('../assets/mascots/duo-instant.png'),
  essay: require('../assets/mascots/duo-essay.png'),
  talker: require('../assets/mascots/duo-talker.png'),
  sorry: require('../assets/mascots/duo-sorry.png'),
  morning: require('../assets/mascots/duo-morning.png'),
  twins: require('../assets/mascots/duo-twins.png'),
};

export const mascots = {
  hero: require('../assets/mascots/hero.png') as ImageSourcePropType,
  pair: require('../assets/mascots/pair.png') as ImageSourcePropType,
  wave: require('../assets/mascots/wave.png') as ImageSourcePropType,
  think: require('../assets/mascots/think.png') as ImageSourcePropType,
  yay: require('../assets/mascots/yay.png') as ImageSourcePropType,
  oops: require('../assets/mascots/oops.png') as ImageSourcePropType,
};

export const awardMascot = (id: string): ImageSourcePropType => AWARD[id] || mascots.wave;
export const duoMascot = (id: string): ImageSourcePropType => DUO[id] || mascots.pair;
export const ALL_MASCOTS = [...Object.values(AWARD), ...Object.values(DUO), ...Object.values(mascots)];
