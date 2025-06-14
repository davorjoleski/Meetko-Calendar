
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface EmployeeStatCardProps {
  title: string;
  value: string | number | null;
  subtitle?: string;
  icon?: React.ReactNode;
  className?: string;
  isLoading?: boolean;
}

const EmployeeStatCard: React.FC<EmployeeStatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  className,
  isLoading,
}) => {
  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          {title}
        </CardTitle>
        {icon && <div className="text-gray-400">{icon}</div>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2"></div>
        ) : (
          <div className="text-2xl font-bold text-gray-900">
            {value ?? 'N/A'}
          </div>
        )}
        {subtitle && !isLoading && (
          <p className="text-xs text-gray-500 pt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default EmployeeStatCard;
