import React from 'react';
import { cn } from '../../lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  trend?: string;
  icon: any;
  color: string;
}

export default function StatCard({ label, value, trend, icon: Icon, color }: StatCardProps) {
  return (
    <div className="data-card flex flex-col gap-2">
      <div className="flex justify-between items-start">
        <div className={cn('p-2 rounded-lg', color)}>
          <Icon size={20} className="text-white" />
        </div>
        {trend && <span className="text-xs font-medium text-green-500">{trend}</span>}
      </div>
      <div className="mt-2">
        <p className="text-sm text-slate-500">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
    </div>
  );
}
