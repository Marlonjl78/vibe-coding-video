import { type GetTasks, type GetTask } from 'wasp/server/operations';
import type { Task } from 'wasp/entities';

// Get all tasks for the authenticated user
export const getTasks: GetTasks<void, Task[]> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  const tasks = await context.entities.Task.findMany({
    where: {
      userId: context.user.id,
      parentTaskId: null, // Only get top-level tasks
    },
    include: {
      subtasks: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
    orderBy: [
      { isCompleted: 'asc' }, // Incomplete tasks first
      { dueDate: 'asc' },     // Then by due date
      { createdAt: 'desc' },  // Then by creation date (newest first)
    ],
  });

  return tasks;
};

// Get a single task by ID
export const getTask: GetTask<{ id: string }, Task | null> = async (args, context) => {
  if (!context.user) {
    throw new Error('User not authenticated');
  }

  const task = await context.entities.Task.findUnique({
    where: {
      id: args.id,
    },
    include: {
      subtasks: {
        orderBy: {
          createdAt: 'asc',
        },
      },
      parentTask: true,
    },
  });

  // Ensure user owns the task
  if (task && task.userId !== context.user.id) {
    throw new Error('Unauthorized access to task');
  }

  return task;
};
