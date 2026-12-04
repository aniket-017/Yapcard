import type { DuoStats } from './duo';
import type { MemberCardData, Recap } from '../types';
import { firstName, getUrl } from '../theme';

// Text that goes with a share. The link is what turns a laugh in the group into an install.

const periodWords = (label: string) => (label === 'All time' ? 'all time' : label);

export function posterCaption(recap: Recap): string {
  const lines = recap.cards.slice(0, 12).map((c) => `${c.emoji} ${firstName(c.name)}: ${c.title}`);
  return [
    `${recap.stats.title}, ${periodWords(recap.stats.periodLabel)} wrapped 🃏`,
    '',
    ...lines,
    '',
    `Who are you in your group chat? Get your cards: ${getUrl('poster')}`,
  ].join('\n');
}

export function memberCaption(card: MemberCardData, groupTitle: string): string {
  return [
    `${firstName(card.name)} is officially ${card.title} ${card.emoji} in "${groupTitle}"`,
    `"${card.roast}"`,
    '',
    `Find out who you are in your group: ${getUrl('card')}`,
  ].join('\n');
}

export function duoCaption(d: DuoStats): string {
  return [
    `${firstName(d.a.name)} & ${firstName(d.b.name)}: ${d.title.name} ${d.title.emoji}`,
    `${d.chemistry}% texting chemistry`,
    '',
    `Check yours with your person: ${getUrl('us')}`,
  ].join('\n');
}

export function gameCaption(game: string, result: string): string {
  return [`${result} on "${game}" 😳`, '', `Play it with your person: ${getUrl('game')}`].join('\n');
}
