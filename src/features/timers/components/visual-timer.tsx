import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { startTimer, pauseTimer, stopTimer } from 'wasp/client/operations';
import type { Timer } from 'wasp/entities';
import { cn } from '@/lib/cn';

interface VisualTimerProps {
  durationMinutes: number;
  timerType: 'pomodoro' | 'custom';
  activeTimer: Timer | null;
  onTimerUpdate: () => void;
}

export function VisualTimer({
  durationMinutes,
  timerType,
  activeTimer,
  onTimerUpdate,
}: VisualTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(durationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [displayFormat, setDisplayFormat] = useState<'disk' | 'bar' | 'digital' | 'analog'>('disk');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const totalSeconds = durationMinutes * 60;
  const progress = 1 - remainingSeconds / totalSeconds;

  // Sync with active timer from backend
  useEffect(() => {
    if (activeTimer?.isActive) {
      setIsActive(true);
      setIsPaused(activeTimer.isPaused);
      setRemainingSeconds(activeTimer.remainingSeconds);
    }
  }, [activeTimer]);

  // Timer countdown logic
  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused]);

  // Draw circular progress
  useEffect(() => {
    if (displayFormat === 'disk' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 10;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background circle
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 20;
      ctx.stroke();

      // Progress arc
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, -Math.PI / 2, (-Math.PI / 2) + (2 * Math.PI * progress));
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }, [progress, displayFormat]);

  const handleStart = async () => {
    try {
      await startTimer({
        type: timerType,
        durationMinutes,
      });
      setIsActive(true);
      setIsPaused(false);
      setRemainingSeconds(durationMinutes * 60);
      onTimerUpdate();
    } catch (error) {
      console.error('Failed to start timer:', error);
    }
  };

  const handlePause = async () => {
    if (!activeTimer) return;

    try {
      await pauseTimer({
        id: activeTimer.id,
        remainingSeconds,
      });
      setIsPaused(true);
      onTimerUpdate();
    } catch (error) {
      console.error('Failed to pause timer:', error);
    }
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleStop = async () => {
    if (!activeTimer) return;

    try {
      await stopTimer({
        id: activeTimer.id,
        wasCompleted: false,
      });
      setIsActive(false);
      setIsPaused(false);
      setRemainingSeconds(durationMinutes * 60);
      onTimerUpdate();
    } catch (error) {
      console.error('Failed to stop timer:', error);
    }
  };

  const handleComplete = async () => {
    if (!activeTimer) return;

    // Play completion animation/sound
    try {
      await stopTimer({
        id: activeTimer.id,
        wasCompleted: true,
      });
      setIsActive(false);
      setIsPaused(false);
      setRemainingSeconds(durationMinutes * 60);
      onTimerUpdate();

      // Show celebration
      alert('🎉 Timer completed! Great work!');
    } catch (error) {
      console.error('Failed to complete timer:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatClockTime = () => {
    const now = new Date();
    const endTime = new Date(now.getTime() + remainingSeconds * 1000);
    return endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className='space-y-6'>
      {/* Display Format Selector */}
      <div className='flex justify-center gap-2'>
        <Button
          variant={displayFormat === 'disk' ? 'default' : 'outline'}
          size='sm'
          onClick={() => setDisplayFormat('disk')}
        >
          Disk
        </Button>
        <Button
          variant={displayFormat === 'bar' ? 'default' : 'outline'}
          size='sm'
          onClick={() => setDisplayFormat('bar')}
        >
          Bar
        </Button>
        <Button
          variant={displayFormat === 'digital' ? 'default' : 'outline'}
          size='sm'
          onClick={() => setDisplayFormat('digital')}
        >
          Digital
        </Button>
      </div>

      {/* Timer Display */}
      <div className='flex flex-col items-center justify-center p-8 rounded-lg border bg-card'>
        {/* Disk Display */}
        {displayFormat === 'disk' && (
          <div className='relative'>
            <canvas ref={canvasRef} width={300} height={300} />
            <div className='absolute inset-0 flex flex-col items-center justify-center'>
              <div className='text-5xl font-bold tabular-nums'>{formatTime(remainingSeconds)}</div>
              <div className='text-sm text-muted-foreground mt-2 flex items-center gap-2'>
                <Clock className='w-4 h-4' />
                Ends at {formatClockTime()}
              </div>
            </div>
          </div>
        )}

        {/* Bar Display */}
        {displayFormat === 'bar' && (
          <div className='w-full max-w-md space-y-6'>
            <div className='text-6xl font-bold text-center tabular-nums'>
              {formatTime(remainingSeconds)}
            </div>
            <div className='w-full h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden'>
              <div
                className='h-full bg-blue-600 transition-all duration-1000 ease-linear'
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className='text-center text-sm text-muted-foreground flex items-center justify-center gap-2'>
              <Clock className='w-4 h-4' />
              Ends at {formatClockTime()}
            </div>
          </div>
        )}

        {/* Digital Display */}
        {displayFormat === 'digital' && (
          <div className='space-y-4'>
            <div className='text-8xl font-bold tabular-nums text-center'>
              {formatTime(remainingSeconds)}
            </div>
            <div className='text-center text-muted-foreground space-y-1'>
              <div className='text-2xl'>{Math.round(progress * 100)}% complete</div>
              <div className='text-sm flex items-center justify-center gap-2'>
                <Clock className='w-4 h-4' />
                Ends at {formatClockTime()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className='flex justify-center gap-4'>
        {!isActive ? (
          <Button onClick={handleStart} size='lg' className='min-w-[150px]'>
            <Play className='mr-2 h-5 w-5' />
            Start
          </Button>
        ) : (
          <>
            {isPaused ? (
              <Button onClick={handleResume} size='lg' className='min-w-[150px]'>
                <Play className='mr-2 h-5 w-5' />
                Resume
              </Button>
            ) : (
              <Button onClick={handlePause} size='lg' variant='secondary' className='min-w-[150px]'>
                <Pause className='mr-2 h-5 w-5' />
                Pause
              </Button>
            )}
            <Button onClick={handleStop} size='lg' variant='destructive' className='min-w-[150px]'>
              <Square className='mr-2 h-5 w-5' />
              Stop
            </Button>
          </>
        )}
      </div>

      {/* Status */}
      {isActive && (
        <div className='text-center'>
          <span
            className={cn(
              'inline-flex items-center px-4 py-2 rounded-full text-sm font-medium',
              isPaused
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
            )}
          >
            {isPaused ? '⏸ Paused' : '▶️ In Progress'}
          </span>
        </div>
      )}
    </div>
  );
}
