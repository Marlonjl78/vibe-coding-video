import { type UpdateStreak } from 'wasp/server/operations';
import type { Streak } from 'wasp/entities';

// Update streak input type
type UpdateStreakInput = {
  freezesAvailable?: number;
};

// Update streak settings
export const updateStreak: UpdateStreak<UpdateStreakInput, Streak> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  let streak = await context.entities.Streak.findUnique({
    where: { userId: context.user.id },
  });

  if (!streak) {
    // Create streak if it doesn't exist
    streak = await context.entities.Streak.create({
      data: {
        userId: context.user.id,
        type: 'daily_tasks',
        currentStreak: 0,
        longestStreak: 0,
        freezesAvailable: args.freezesAvailable || 2,
        freezesUsed: 0,
      },
    });
  } else {
    // Update existing streak
    streak = await context.entities.Streak.update({
      where: { userId: context.user.id },
      data: {
        freezesAvailable: args.freezesAvailable,
      },
    });
  }

  return streak;
};
