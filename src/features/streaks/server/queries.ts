import { type GetUserStreak } from 'wasp/server/operations';
import type { Streak } from 'wasp/entities';

// Get streak for the authenticated user
export const getUserStreak: GetUserStreak<void, Streak | null> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  let streak = await context.entities.Streak.findUnique({
    where: {
      userId: context.user.id,
    },
  });

  // Create streak if it doesn't exist
  if (!streak) {
    streak = await context.entities.Streak.create({
      data: {
        userId: context.user.id,
        type: 'daily_tasks',
        currentStreak: 0,
        longestStreak: 0,
        freezesAvailable: 2,
        freezesUsed: 0,
      },
    });
  }

  return streak;
};
