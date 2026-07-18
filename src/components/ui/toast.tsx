'use client';

import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="h-5 w-5 text-green-500" />,
  error: <AlertCircle className="h-5 w-5 text-red-500" />,
  warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
  info: <Info className="h-5 w-5 text-blue-500" />,
};

const toastStore: {
  listeners: Set<() => void>;
  toasts: Toast[];
  add(toast: Omit<Toast, 'id'>): void;
  remove(id: string): void;
} = {
  listeners: new Set(),
  toasts: [],
  add(toast) {
    const id = Math.random().toString(36).slice(2);
    this.toasts = [...this.toasts, { ...toast, id }];
    this.listeners.forEach((fn) => fn());
  },
  remove(id) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.listeners.forEach((fn) => fn());
  },
};

export function toast(title: string, options?: { description?: string; type?: ToastType }) {
  toastStore.add({ title, description: options?.description, type: options?.type || 'info' });
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  React.useEffect(() => {
    const listener = () => setToasts([...toastStore.toasts]);
    toastStore.listeners.add(listener);
    return () => { toastStore.listeners.delete(listener); };
  }, []);

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      {toasts.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          open={true}
          onOpenChange={() => toastStore.remove(t.id)}
          className={cn(
            'fixed bottom-4 right-4 z-50 flex items-start gap-3 rounded-lg bg-white p-4 shadow-lg border animate-slide-up dark:bg-gray-800 dark:border-gray-700',
          )}
        >
          <div className="flex-shrink-0">{icons[t.type]}</div>
          <div className="flex-1">
            <ToastPrimitive.Title className="text-sm font-medium">{t.title}</ToastPrimitive.Title>
            {t.description ? (
              <ToastPrimitive.Description className="mt-1 text-xs text-gray-500">
                {t.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>
          <ToastPrimitive.Close className="flex-shrink-0 rounded-md p-1 hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="h-4 w-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport />
    </ToastPrimitive.Provider>
  );
}
