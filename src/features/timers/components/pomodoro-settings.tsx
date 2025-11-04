import { useState } from 'react';
import { Settings } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export function PomodoroSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [workDuration, setWorkDuration] = useState(25);
  const [shortBreak, setShortBreak] = useState(5);
  const [longBreak, setLongBreak] = useState(15);
  const [autoStartBreaks, setAutoStartBreaks] = useState(false);
  const [autoStartPomodoros, setAutoStartPomodoros] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant='outline' className='w-full'>
          <Settings className='mr-2 h-4 w-4' />
          Pomodoro Settings
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className='mt-4 space-y-6 p-6 rounded-lg border bg-card'>
        {/* Work Duration */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='work-duration'>Focus Duration</Label>
            <span className='text-sm text-muted-foreground'>{workDuration} minutes</span>
          </div>
          <Slider
            id='work-duration'
            min={5}
            max={60}
            step={5}
            value={[workDuration]}
            onValueChange={(value) => setWorkDuration(value[0])}
            className='w-full'
          />
        </div>

        {/* Short Break */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='short-break'>Short Break</Label>
            <span className='text-sm text-muted-foreground'>{shortBreak} minutes</span>
          </div>
          <Slider
            id='short-break'
            min={1}
            max={15}
            step={1}
            value={[shortBreak]}
            onValueChange={(value) => setShortBreak(value[0])}
            className='w-full'
          />
        </div>

        {/* Long Break */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <Label htmlFor='long-break'>Long Break</Label>
            <span className='text-sm text-muted-foreground'>{longBreak} minutes</span>
          </div>
          <Slider
            id='long-break'
            min={10}
            max={30}
            step={5}
            value={[longBreak]}
            onValueChange={(value) => setLongBreak(value[0])}
            className='w-full'
          />
        </div>

        <div className='border-t pt-4 space-y-4'>
          {/* Auto-start breaks */}
          <div className='flex items-center justify-between'>
            <div className='space-y-0.5'>
              <Label htmlFor='auto-breaks'>Auto-start Breaks</Label>
              <p className='text-sm text-muted-foreground'>
                Automatically start break timers
              </p>
            </div>
            <Switch
              id='auto-breaks'
              checked={autoStartBreaks}
              onCheckedChange={setAutoStartBreaks}
            />
          </div>

          {/* Auto-start pomodoros */}
          <div className='flex items-center justify-between'>
            <div className='space-y-0.5'>
              <Label htmlFor='auto-pomodoros'>Auto-start Focus Sessions</Label>
              <p className='text-sm text-muted-foreground'>
                Automatically start next focus timer after break
              </p>
            </div>
            <Switch
              id='auto-pomodoros'
              checked={autoStartPomodoros}
              onCheckedChange={setAutoStartPomodoros}
            />
          </div>

          {/* Sound enabled */}
          <div className='flex items-center justify-between'>
            <div className='space-y-0.5'>
              <Label htmlFor='sound'>Sound Effects</Label>
              <p className='text-sm text-muted-foreground'>
                Play sound when timer completes
              </p>
            </div>
            <Switch
              id='sound'
              checked={soundEnabled}
              onCheckedChange={setSoundEnabled}
            />
          </div>
        </div>

        <Button className='w-full'>Save Settings</Button>
      </CollapsibleContent>
    </Collapsible>
  );
}
