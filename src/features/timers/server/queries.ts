import { type GetActiveTimer, type GetTimerSessions } from 'wasp/server/operations';
import type { Timer, TimerSession } from 'wasp/entities';

// Get active timer for the authenticated user
export const getActiveTimer: GetActiveTimer<void, Timer | null> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  const timer = await context.entities.Timer.findFirst({
    where: {
      userId: context.user.id,
      isActive: true,
    },
    include: {
      task: true,
    },
  });

  return timer;
};

// Get timer sessions history
type GetTimerSessionsArgs = {
  limit?: number;
  offset?: number;
};

export const getTimerSessions: GetTimerSessions<GetTimerSessionsArgs, TimerSession[]> = async (
  args,
  context
) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  const sessions = await context.entities.TimerSession.findMany({
    where: {
      userId: context.user.id,
    },
    include: {
      task: true,
    },
    orderBy: {
      completedAt: 'desc',
    },
    take: args.limit || 50,
    skip: args.offset || 0,
  });

  return sessions;
};
