import type { TeamMember } from './types';

/** Fisher–Yates shuffle returning a new array. */
export function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Shuffle team for the starting grid.
 * Avoids the same P1 twice in a row when there are ≥3 members
 * and consecutive poles are not allowed.
 */
export function shuffleTeam(
  team: TeamMember[],
  previousPoleId: string | null,
  allowConsecutivePole: boolean,
): TeamMember[] {
  if (team.length <= 1) return [...team];

  let order = shuffleArray(team);
  const shouldAvoid =
    !allowConsecutivePole &&
    team.length >= 3 &&
    previousPoleId !== null &&
    team.some((m) => m.id === previousPoleId);

  if (shouldAvoid) {
    let attempts = 0;
    while (order[0].id === previousPoleId && attempts < 40) {
      order = shuffleArray(team);
      attempts += 1;
    }
    // Guaranteed swap if still stuck
    if (order[0].id === previousPoleId) {
      const swapIndex = order.findIndex((m) => m.id !== previousPoleId);
      if (swapIndex > 0) {
        [order[0], order[swapIndex]] = [order[swapIndex], order[0]];
      }
    }
  }

  return order;
}

export function formatOrderPlain(order: TeamMember[]): string {
  const lines = order.map((m, i) => `${i + 1}. ${m.name}`);
  return `Today's Standup Order:\n${lines.join('\n')}`;
}

export function formatOrderChat(order: TeamMember[]): string {
  return `🏁 Standup order: ${order.map((m, i) => `${i + 1}. ${m.name}`).join(' → ')}`;
}
