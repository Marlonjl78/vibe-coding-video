import { type Task } from 'wasp/entities';
import { useState } from 'react';
import { Check, Clock, Zap, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { completeTask, deleteTask } from 'wasp/client/operations';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

interface TaskItemProps {
  task: Task;
  onUpdate: () => void;
  isSubtask?: boolean;
}

export function TaskItem({ task, onUpdate, isSubtask = false }: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasSubtasks = task.subtasks && task.subtasks.length > 0;

  const handleComplete = async () => {
    if (task.isCompleted) return;

    setIsCompleting(true);
    try {
      await completeTask({ id: task.id });
      onUpdate();
    } catch (error) {
      console.error('Failed to complete task:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    setIsDeleting(true);
    try {
      await deleteTask({ id: task.id });
      onUpdate();
    } catch (error) {
      console.error('Failed to delete task:', error);
      setIsDeleting(false);
    }
  };

  const priorityColors = {
    low: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
    medium: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    high: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
  };

  const energyIcons = {
    low: '🌙',
    medium: '☀️',
    high: '⚡',
  };

  return (
    <div
      className={cn(
        'rounded-lg border bg-card transition-all duration-200',
        'hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700',
        task.isCompleted && 'opacity-60',
        isSubtask && 'ml-8 border-l-4 border-l-blue-300 dark:border-l-blue-700'
      )}
    >
      <div className='p-5 space-y-3'>
        {/* Main task row */}
        <div className='flex items-start gap-4'>
          {/* Checkbox */}
          <button
            onClick={handleComplete}
            disabled={isCompleting || task.isCompleted}
            className={cn(
              'mt-0.5 flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center',
              'transition-all duration-200',
              task.isCompleted
                ? 'bg-green-600 border-green-600'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20',
              isCompleting && 'animate-pulse'
            )}
          >
            {task.isCompleted && <Check className='w-4 h-4 text-white' />}
          </button>

          {/* Task content */}
          <div className='flex-1 min-w-0 space-y-2'>
            {/* Title and metadata */}
            <div className='flex items-start justify-between gap-4'>
              <div className='flex-1 space-y-1'>
                <h4
                  className={cn(
                    'text-base font-medium leading-snug',
                    task.isCompleted && 'line-through text-muted-foreground'
                  )}
                >
                  {task.title}
                </h4>
                {task.description && (
                  <p className='text-sm text-muted-foreground line-clamp-2'>{task.description}</p>
                )}
              </div>

              {/* Actions */}
              <div className='flex items-center gap-2'>
                {hasSubtasks && (
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => setIsExpanded(!isExpanded)}
                    className='h-8 w-8 p-0'
                  >
                    {isExpanded ? (
                      <ChevronDown className='h-4 w-4' />
                    ) : (
                      <ChevronRight className='h-4 w-4' />
                    )}
                  </Button>
                )}
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className='h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20'
                >
                  <Trash2 className='h-4 w-4' />
                </Button>
              </div>
            </div>

            {/* Metadata badges */}
            <div className='flex flex-wrap items-center gap-2'>
              {/* Priority */}
              <span
                className={cn(
                  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                  priorityColors[task.priority as keyof typeof priorityColors] || priorityColors.medium
                )}
              >
                {task.priority}
              </span>

              {/* Energy level */}
              <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800'>
                {energyIcons[task.energyLevel as keyof typeof energyIcons] || '☀️'}{' '}
                {task.energyLevel}
              </span>

              {/* Estimated time */}
              {task.estimatedMinutes && (
                <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800'>
                  <Clock className='w-3 h-3' />
                  {task.estimatedMinutes}m
                </span>
              )}

              {/* Complex task indicator */}
              {task.isComplex && (
                <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'>
                  <Zap className='w-3 h-3' />
                  Complex
                </span>
              )}

              {/* Subtask count */}
              {hasSubtasks && (
                <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'>
                  {task.subtasks.filter((st: Task) => st.isCompleted).length} / {task.subtasks.length} subtasks
                </span>
              )}

              {/* Due date */}
              {task.dueDate && (
                <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800'>
                  📅 {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* First step highlight for complex tasks */}
            {task.isComplex && task.firstStep && !task.isCompleted && (
              <div className='mt-3 p-3 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'>
                <div className='flex items-start gap-2'>
                  <span className='text-xs font-semibold text-blue-600 dark:text-blue-400'>
                    FIRST STEP:
                  </span>
                  <span className='text-sm text-blue-900 dark:text-blue-100 flex-1'>
                    {task.firstStep}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subtasks (expanded) */}
        {hasSubtasks && isExpanded && (
          <div className='ml-10 space-y-2 pt-2 border-t'>
            {task.subtasks.map((subtask: Task) => (
              <TaskItem key={subtask.id} task={subtask} onUpdate={onUpdate} isSubtask />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
