import { cn } from '@/lib/utils';
import { Card, CardContent } from './card';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: { value: number; isUp: boolean };
  description?: string;
  className?: string;
}

export function StatsCard({ title, value, icon, trend, description, className }: StatsCardProps) {
  return (
    <Card className={cn('', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            {description ? (
              <p className="mt-1 text-xs text-gray-400">{description}</p>
            ) : null}
            {trend ? (
              <div className="mt-2 flex items-center gap-1">
                {trend.isUp ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span className={cn('text-sm font-medium', trend.isUp ? 'text-green-500' : 'text-red-500')}>
                  {trend.value}%
                </span>
              </div>
            ) : null}
          </div>
          {icon ? (
            <div className="rounded-lg bg-brand-50 p-3 text-brand-500 dark:bg-brand-900/50 dark:text-brand-300">
              {icon}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
