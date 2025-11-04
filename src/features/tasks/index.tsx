import { Header } from '../../components/layout/header';
import { Main } from '../../components/layout/main';
import { ProfileDropdown } from '../../components/profile-dropdown';
import { ThemeSwitch } from '../../components/theme-switch';
import { QuickCapture } from './components/quick-capture';
import { TaskList } from './components/task-list';
import { getTasks } from 'wasp/client/operations';
import { useQuery } from 'wasp/client/operations';

export default function Tasks() {
  const { data: tasks, isLoading, error, refetch } = useQuery(getTasks);

  return (
    <>
      <Header fixed>
        <div className='flex-1'>
          <h1 className='text-xl font-semibold'>My Tasks</h1>
        </div>
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='mb-8 space-y-2'>
          <div className='flex items-center justify-between'>
            <div>
              <h2 className='text-3xl font-bold tracking-tight'>Your Tasks</h2>
              <p className='text-muted-foreground mt-1'>
                Capture thoughts instantly. Break down big tasks. Get things done.
              </p>
            </div>
          </div>
        </div>

        <div className='space-y-6'>
          {isLoading && (
            <div className='flex items-center justify-center py-12'>
              <div className='text-center'>
                <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto'></div>
                <p className='mt-4 text-sm text-muted-foreground'>Loading your tasks...</p>
              </div>
            </div>
          )}

          {error && (
            <div className='rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/10 p-4'>
              <p className='text-sm text-red-600 dark:text-red-400'>
                Failed to load tasks. Please try again.
              </p>
            </div>
          )}

          {tasks && <TaskList tasks={tasks} onUpdate={refetch} />}

          {tasks && tasks.length === 0 && !isLoading && (
            <div className='text-center py-12 space-y-4'>
              <div className='text-6xl'>🎯</div>
              <div className='space-y-2'>
                <h3 className='text-xl font-semibold'>No tasks yet!</h3>
                <p className='text-muted-foreground'>
                  Press <kbd className='px-2 py-1 rounded bg-gray-100 dark:bg-gray-800'>⌘⇧T</kbd> or click the + button to capture your first task
                </p>
              </div>
            </div>
          )}
        </div>
      </Main>

      {/* Ultra-fast task capture */}
      <QuickCapture onTaskCreated={refetch} />
    </>
  );
}
