import {
  type StartTimer,
  type PauseTimer,
  type StopTimer,
} from 'wasp/server/operations';
import type { Timer, TimerSession } from 'wasp/entities';

// Start timer input type
type StartTimerInput = {
  type: string; // "pomodoro", "countdown", "focus", "break"
  durationMinutes: number;
  taskId?: string;
};

// Start a new timer
export const startTimer: StartTimer<StartTimerInput, Timer> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Stop any existing active timers
  await context.entities.Timer.updateMany({
    where: {
      userId: context.user.id,
      isActive: true,
    },
    data: {
      isActive: false,
    },
  });

  // Create new timer
  const timer = await context.entities.Timer.create({
    data: {
      type: args.type,
      durationMinutes: args.durationMinutes,
      remainingSeconds: args.durationMinutes * 60,
      isActive: true,
      isPaused: false,
      startedAt: new Date(),
      taskId: args.taskId,
      userId: context.user.id,
    },
    include: {
      task: true,
    },
  });

  return timer;
};

// Pause an active timer
type PauseTimerInput = {
  id: string;
  remainingSeconds: number;
};

export const pauseTimer: PauseTimer<PauseTimerInput, Timer> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Verify ownership
  const existingTimer = await context.entities.Timer.findUnique({
    where: { id: args.id },
  });

  if (!existingTimer || existingTimer.userId !== context.user.id) {
    throw new Error('Timer not found or unauthorized');
  }

  const timer = await context.entities.Timer.update({
    where: { id: args.id },
    data: {
      isPaused: true,
      remainingSeconds: args.remainingSeconds,
      pausedAt: new Date(),
    },
    include: {
      task: true,
    },
  });

  return timer;
};

// Stop a timer and create session record
type StopTimerInput = {
  id: string;
  wasCompleted: boolean;
};

export const stopTimer: StopTimer<StopTimerInput, Timer> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Verify ownership
  const existingTimer = await context.entities.Timer.findUnique({
    where: { id: args.id },
  });

  if (!existingTimer || existingTimer.userId !== context.user.id) {
    throw new Error('Timer not found or unauthorized');
  }

  // Create timer session record
  await context.entities.TimerSession.create({
    data: {
      type: existingTimer.type,
      durationMinutes: existingTimer.durationMinutes,
      wasCompleted: args.wasCompleted,
      taskId: existingTimer.taskId,
      userId: context.user.id,
      completedAt: new Date(),
    },
  });

  // Stop the timer
  const timer = await context.entities.Timer.update({
    where: { id: args.id },
    data: {
      isActive: false,
      isPaused: false,
    },
    include: {
      task: true,
    },
  });

  return timer;
};
