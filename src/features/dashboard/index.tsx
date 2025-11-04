import { Link } from 'wasp/client/router';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Header } from '../../components/layout/header';
import { Main } from '../../components/layout/main';
import { ProfileDropdown } from '../../components/profile-dropdown';
import { ThemeSwitch } from '../../components/theme-switch';
import { QuickCapture } from '../tasks/components/quick-capture';
import { useQuery } from 'wasp/client/operations';
import { getTasks, getUserStreak } from 'wasp/client/operations';
import { Zap, Target, Timer, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { data: tasks, isLoading: tasksLoading, refetch: refetchTasks } = useQuery(getTasks);
  const { data: streak, isLoading: streakLoading } = useQuery(getUserStreak);

  const incompleteTasks = tasks?.filter((t) => !t.isCompleted) || [];
  const completedToday = tasks?.filter((t) => {
    if (!t.completedAt) return false;
    const today = new Date();
    const completedDate = new Date(t.completedAt);
    return completedDate.toDateString() === today.toDateString();
  }) || [];

  // Calculate today's progress
  const todayTotal = completedToday.length + incompleteTasks.slice(0, 3).length;
  const todayProgress = todayTotal > 0 ? (completedToday.length / todayTotal) * 100 : 0;

  return (
    <>
      <Header fixed>
        <div className='flex-1'>
          <h1 className='text-xl font-semibold'>ADHD Focus</h1>
        </div>
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='max-w-6xl mx-auto space-y-8'>
          {/* Welcome Section */}
          <div className='space-y-2'>
            <h2 className='text-4xl font-bold tracking-tight'>
              Let's focus on what matters
            </h2>
            <p className='text-xl text-muted-foreground'>
              One task at a time. You've got this! 💪
            </p>
          </div>

          {/* Stats Grid */}
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Current Streak
                </CardTitle>
                <TrendingUp className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold'>
                  {streak?.currentStreak || 0} 🔥
                </div>
                <p className='text-xs text-muted-foreground mt-1'>
                  Best: {streak?.longestStreak || 0} days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Completed Today
                </CardTitle>
                <Target className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-green-600'>
                  {completedToday.length}
                </div>
                <p className='text-xs text-muted-foreground mt-1'>
                  Keep the momentum going!
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Tasks Remaining
                </CardTitle>
                <Zap className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-blue-600'>
                  {incompleteTasks.length}
                </div>
                <p className='text-xs text-muted-foreground mt-1'>
                  You can do this!
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Freeze Days Left
                </CardTitle>
                <Timer className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-purple-600'>
                  {streak?.freezesAvailable || 2}
                </div>
                <p className='text-xs text-muted-foreground mt-1'>
                  No judgment days available
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Today's Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Progress</CardTitle>
              <CardDescription>
                {completedToday.length > 0 ? "You're doing great! " : "Ready to start? "}
                {Math.round(todayProgress)}% complete
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden'>
                <div
                  className='h-full bg-gradient-to-r from-blue-600 to-green-600 transition-all duration-500 ease-out'
                  style={{ width: `${todayProgress}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Top 3 Priorities */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>Today's Top 3 Priorities</CardTitle>
                  <CardDescription className='mt-1'>
                    Focus on these first. Everything else can wait.
                  </CardDescription>
                </div>
                <Link to='/tasks'>
                  <Button variant='outline'>View All Tasks</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className='text-center py-8'>
                  <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto'></div>
                </div>
              ) : incompleteTasks.length === 0 ? (
                <div className='text-center py-12 space-y-4'>
                  <div className='text-6xl'>🎉</div>
                  <div>
                    <h3 className='text-lg font-semibold'>All caught up!</h3>
                    <p className='text-sm text-muted-foreground mt-1'>
                      Press <kbd className='px-2 py-1 rounded bg-gray-100 dark:bg-gray-800'>⌘⇧T</kbd> to add a new task
                    </p>
                  </div>
                </div>
              ) : (
                <div className='space-y-4'>
                  {incompleteTasks.slice(0, 3).map((task, index) => (
                    <div
                      key={task.id}
                      className='flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors'
                    >
                      <div className='flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 font-bold flex-shrink-0'>
                        {index + 1}
                      </div>
                      <div className='flex-1 space-y-1'>
                        <h4 className='font-medium leading-snug'>{task.title}</h4>
                        {task.description && (
                          <p className='text-sm text-muted-foreground line-clamp-2'>
                            {task.description}
                          </p>
                        )}
                        {task.firstStep && (
                          <p className='text-sm text-blue-600 dark:text-blue-400 mt-2'>
                            → {task.firstStep}
                          </p>
                        )}
                      </div>
                      <div className='flex items-center gap-2'>
                        {task.estimatedMinutes && (
                          <span className='text-sm text-muted-foreground'>
                            {task.estimatedMinutes}m
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <Link to='/tasks' className='block'>
              <Card className='hover:shadow-md transition-shadow cursor-pointer h-full'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Zap className='h-5 w-5 text-blue-600' />
                    All Tasks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className='text-sm text-muted-foreground'>
                    View and manage all your tasks
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to='/timers' className='block'>
              <Card className='hover:shadow-md transition-shadow cursor-pointer h-full'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Timer className='h-5 w-5 text-green-600' />
                    Focus Timer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className='text-sm text-muted-foreground'>
                    Start a Pomodoro session
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to='/settings' className='block'>
              <Card className='hover:shadow-md transition-shadow cursor-pointer h-full'>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <Target className='h-5 w-5 text-purple-600' />
                    Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className='text-sm text-muted-foreground'>
                    Customize your ADHD preferences
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </Main>

      {/* Ultra-fast task capture */}
      <QuickCapture onTaskCreated={refetchTasks} />
    </>
  );
}
