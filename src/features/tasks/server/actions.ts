import {
  type CreateTask,
  type UpdateTask,
  type DeleteTask,
  type CompleteTask,
} from 'wasp/server/operations';
import type { Task } from 'wasp/entities';

// Task creation input type
type CreateTaskInput = {
  title: string;
  description?: string;
  priority?: string;
  energyLevel?: string;
  estimatedMinutes?: number;
  dueDate?: Date;
  scheduledFor?: Date;
  tags?: string[];
  parentTaskId?: string;
  isComplex?: boolean;
  firstStep?: string;
};

// Create a new task
export const createTask: CreateTask<CreateTaskInput, Task> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // If this is a complex task, mark it for AI breakdown
  const isComplex = args.isComplex || (args.title && args.title.length > 50);

  const task = await context.entities.Task.create({
    data: {
      title: args.title,
      description: args.description,
      priority: args.priority || 'medium',
      energyLevel: args.energyLevel || 'medium',
      estimatedMinutes: args.estimatedMinutes,
      dueDate: args.dueDate,
      scheduledFor: args.scheduledFor,
      tags: args.tags || [],
      parentTaskId: args.parentTaskId,
      isComplex,
      firstStep: args.firstStep,
      userId: context.user.id,
    },
    include: {
      subtasks: true,
    },
  });

  return task;
};

// Update an existing task
type UpdateTaskInput = {
  id: string;
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  energyLevel?: string;
  estimatedMinutes?: number;
  dueDate?: Date;
  scheduledFor?: Date;
  tags?: string[];
  isComplex?: boolean;
  firstStep?: string;
};

export const updateTask: UpdateTask<UpdateTaskInput, Task> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Verify ownership
  const existingTask = await context.entities.Task.findUnique({
    where: { id: args.id },
  });

  if (!existingTask || existingTask.userId !== context.user.id) {
    throw new Error('Task not found or unauthorized');
  }

  const { id, ...updateData } = args;

  const task = await context.entities.Task.update({
    where: { id: args.id },
    data: updateData,
    include: {
      subtasks: true,
    },
  });

  return task;
};

// Delete a task
export const deleteTask: DeleteTask<{ id: string }, Task> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Verify ownership
  const existingTask = await context.entities.Task.findUnique({
    where: { id: args.id },
  });

  if (!existingTask || existingTask.userId !== context.user.id) {
    throw new Error('Task not found or unauthorized');
  }

  const task = await context.entities.Task.delete({
    where: { id: args.id },
  });

  return task;
};

// Complete a task and update streak
export const completeTask: CompleteTask<{ id: string }, Task> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  // Verify ownership
  const existingTask = await context.entities.Task.findUnique({
    where: { id: args.id },
  });

  if (!existingTask || existingTask.userId !== context.user.id) {
    throw new Error('Task not found or unauthorized');
  }

  const now = new Date();

  // Update task
  const task = await context.entities.Task.update({
    where: { id: args.id },
    data: {
      isCompleted: true,
      status: 'completed',
      completedAt: now,
    },
    include: {
      subtasks: true,
    },
  });

  // Update or create streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = await context.entities.Streak.findUnique({
    where: { userId: context.user.id },
  });

  if (!streak) {
    // Create initial streak
    streak = await context.entities.Streak.create({
      data: {
        userId: context.user.id,
        type: 'daily_tasks',
        currentStreak: 1,
        longestStreak: 1,
        lastCompletionDate: now,
        freezesAvailable: 2,
      },
    });
  } else {
    // Update existing streak
    const lastCompletion = streak.lastCompletionDate ? new Date(streak.lastCompletionDate) : null;

    if (lastCompletion) {
      lastCompletion.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today.getTime() - lastCompletion.getTime()) / (1000 * 60 * 60 * 24));

      let newStreak = streak.currentStreak;

      if (daysDiff === 0) {
        // Same day, no change to streak
      } else if (daysDiff === 1) {
        // Consecutive day, increment streak
        newStreak = streak.currentStreak + 1;
      } else if (daysDiff === 2 && streak.freezesAvailable > 0) {
        // Missed one day but has freeze available
        newStreak = streak.currentStreak + 1;
        await context.entities.Streak.update({
          where: { id: streak.id },
          data: {
            freezesUsed: streak.freezesUsed + 1,
            freezesAvailable: streak.freezesAvailable - 1,
            lastFreezeDate: now,
          },
        });
      } else {
        // Streak broken, reset to 1
        newStreak = 1;
      }

      await context.entities.Streak.update({
        where: { id: streak.id },
        data: {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, streak.longestStreak),
          lastCompletionDate: now,
        },
      });
    }
  }

  return task;
};
