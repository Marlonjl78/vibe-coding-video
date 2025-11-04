import { type Task } from 'wasp/entities';
import { TaskItem } from './task-item';
import { cn } from '@/lib/cn';

interface TaskListProps {
  tasks: Task[];
  onUpdate: () => void;
}

export function TaskList({ tasks, onUpdate }: TaskListProps) {
  // Separate completed and incomplete tasks
  const incompleteTasks = tasks.filter((task) => !task.isCompleted);
  const completedTasks = tasks.filter((task) => task.isCompleted);

  const todayTasks = incompleteTasks.filter((task) => {
    if (!task.dueDate) return false;
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    return dueDate.toDateString() === today.toDateString();
  });

  const upcomingTasks = incompleteTasks.filter((task) => {
    if (!task.dueDate) return true; // Tasks without due dates go here
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    return dueDate > today;
  });

  const overdueTasks = incompleteTasks.filter((task) => {
    if (!task.dueDate) return false;
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  });

  return (
    <div className='space-y-8'>
      {/* Progress Overview */}
      {incompleteTasks.length > 0 && (
        <div className='rounded-lg border bg-card p-6'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-semibold'>Today's Progress</h3>
              <span className='text-sm text-muted-foreground'>
                {completedTasks.length} / {tasks.length} completed
              </span>
            </div>
            <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden'>
              <div
                className='bg-blue-600 h-3 rounded-full transition-all duration-500 ease-out'
                style={{
                  width: `${tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Overdue Tasks */}
      {overdueTasks.length > 0 && (
        <section className='space-y-4'>
          <div className='flex items-center gap-3'>
            <div className='h-8 w-1 bg-red-600 rounded-full' />
            <h3 className='text-lg font-semibold text-red-600 dark:text-red-400'>
              Overdue ({overdueTasks.length})
            </h3>
          </div>
          <div className='space-y-3 pl-4'>
            {overdueTasks.map((task) => (
              <TaskItem key={task.id} task={task} onUpdate={onUpdate} />
            ))}
          </div>
        </section>
      )}

      {/* Today's Tasks */}
      {todayTasks.length > 0 && (
        <section className='space-y-4'>
          <div className='flex items-center gap-3'>
            <div className='h-8 w-1 bg-orange-500 rounded-full' />
            <h3 className='text-lg font-semibold text-orange-600 dark:text-orange-400'>
              Due Today ({todayTasks.length})
            </h3>
          </div>
          <div className='space-y-3 pl-4'>
            {todayTasks.map((task) => (
              <TaskItem key={task.id} task={task} onUpdate={onUpdate} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Tasks */}
      {upcomingTasks.length > 0 && (
        <section className='space-y-4'>
          <div className='flex items-center gap-3'>
            <div className='h-8 w-1 bg-blue-600 rounded-full' />
            <h3 className='text-lg font-semibold'>
              Upcoming & Inbox ({upcomingTasks.length})
            </h3>
          </div>
          <div className='space-y-3 pl-4'>
            {upcomingTasks.map((task) => (
              <TaskItem key={task.id} task={task} onUpdate={onUpdate} />
            ))}
          </div>
        </section>
      )}

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <section className='space-y-4'>
          <div className='flex items-center gap-3'>
            <div className='h-8 w-1 bg-green-600 rounded-full' />
            <h3 className='text-lg font-semibold text-green-600 dark:text-green-400'>
              Completed ({completedTasks.length})
            </h3>
          </div>
          <div className='space-y-3 pl-4 opacity-60'>
            {completedTasks.slice(0, 5).map((task) => (
              <TaskItem key={task.id} task={task} onUpdate={onUpdate} />
            ))}
            {completedTasks.length > 5 && (
              <p className='text-sm text-muted-foreground pl-14'>
                +{completedTasks.length - 5} more completed tasks
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
