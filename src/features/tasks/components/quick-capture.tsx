import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import { Loader2, Plus, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createTask } from 'wasp/client/operations';
import { cn } from '@/lib/cn';

interface QuickCaptureProps {
  onTaskCreated?: () => void;
  className?: string;
}

export function QuickCapture({ onTaskCreated, className }: QuickCaptureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut: Cmd+Shift+T (Mac) or Ctrl+Shift+T (Windows/Linux)
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        setIsOpen(true);
      }

      // Escape to close
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setTitle('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      // Use setTimeout to ensure DOM is ready
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!title.trim()) return;

    setIsCreating(true);

    try {
      await createTask({
        title: title.trim(),
        priority: 'medium',
        energyLevel: 'medium',
      });

      // Clear and close immediately for instant feel
      setTitle('');
      setIsOpen(false);
      setIsCreating(false);

      // Notify parent
      onTaskCreated?.();
    } catch (error) {
      console.error('Failed to create task:', error);
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-lg',
          'bg-blue-600 hover:bg-blue-700 text-white',
          'flex items-center justify-center',
          'transition-all duration-200 ease-in-out',
          'hover:scale-110 active:scale-95',
          'z-50',
          className
        )}
        title="Quick capture task (⌘⇧T)"
      >
        <Plus className="h-8 w-8" />
      </Button>

      {/* Quick Capture Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/20 backdrop-blur-sm">
          <div className="w-full max-w-2xl mx-4 bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900">
                <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Quick Capture
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  What's on your mind?
                </p>
              </div>
            </div>

            <Input
              ref={inputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your task and press Enter..."
              className="text-lg h-12"
              disabled={isCreating}
              autoComplete="off"
            />

            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Press <kbd className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700">Enter</kbd> to save,{' '}
                <kbd className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700">Esc</kbd> to cancel
              </p>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsOpen(false);
                    setTitle('');
                  }}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!title.trim() || isCreating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4" />
                      Capture
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
