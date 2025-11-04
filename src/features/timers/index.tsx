import { useState } from 'react';
import { Header } from '../../components/layout/header';
import { Main } from '../../components/layout/main';
import { ProfileDropdown } from '../../components/profile-dropdown';
import { ThemeSwitch } from '../../components/theme-switch';
import { VisualTimer } from './components/visual-timer';
import { PomodoroSettings } from './components/pomodoro-settings';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from 'wasp/client/operations';
import { getActiveTimer } from 'wasp/client/operations';

export default function Timers() {
  const { data: activeTimer, refetch } = useQuery(getActiveTimer);
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [timerType, setTimerType] = useState<'pomodoro' | 'custom'>('pomodoro');

  const pomodoroPresets = [
    { label: '5 min', value: 5 },
    { label: '15 min', value: 15 },
    { label: '25 min', value: 25 },
    { label: '45 min', value: 45 },
    { label: '60 min', value: 60 },
  ];

  return (
    <>
      <Header fixed>
        <div className='flex-1'>
          <h1 className='text-xl font-semibold'>Focus Timer</h1>
        </div>
        <div className='ml-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>

      <Main>
        <div className='max-w-4xl mx-auto space-y-8'>
          {/* Header */}
          <div className='text-center space-y-2'>
            <h2 className='text-3xl font-bold tracking-tight'>Focus Timer</h2>
            <p className='text-muted-foreground'>
              Make time visible. Stay focused. Build momentum.
            </p>
          </div>

          {/* Timer Display */}
          <VisualTimer
            durationMinutes={selectedDuration}
            timerType={timerType}
            activeTimer={activeTimer}
            onTimerUpdate={refetch}
          />

          {/* Duration Presets */}
          <div className='space-y-4'>
            <h3 className='text-lg font-semibold text-center'>Quick Start</h3>
            <div className='flex flex-wrap justify-center gap-3'>
              {pomodoroPresets.map((preset) => (
                <Button
                  key={preset.value}
                  variant={selectedDuration === preset.value ? 'default' : 'outline'}
                  onClick={() => {
                    setSelectedDuration(preset.value);
                    setTimerType('pomodoro');
                  }}
                  className='min-w-[100px]'
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Pomodoro Settings */}
          <PomodoroSettings />

          {/* Info Cards */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-8'>
            <div className='p-6 rounded-lg border bg-card text-center space-y-2'>
              <div className='text-3xl'>🎯</div>
              <h4 className='font-semibold'>Focus Mode</h4>
              <p className='text-sm text-muted-foreground'>
                Work in focused bursts with clear time boundaries
              </p>
            </div>
            <div className='p-6 rounded-lg border bg-card text-center space-y-2'>
              <div className='text-3xl'>⏰</div>
              <h4 className='font-semibold'>Visual Time</h4>
              <p className='text-sm text-muted-foreground'>
                See time passing with multiple visual formats
              </p>
            </div>
            <div className='p-6 rounded-lg border bg-card text-center space-y-2'>
              <div className='text-3xl'>🎉</div>
              <h4 className='font-semibold'>Completion Feedback</h4>
              <p className='text-sm text-muted-foreground'>
                Celebrate every session with dopamine-positive rewards
              </p>
            </div>
          </div>
        </div>
      </Main>
    </>
  );
}
