import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock,
  CreditCard,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type {
  OrderPriority,
  OrderStatus,
  ServiceRequestStatus,
  TableStatus,
} from '../../types/saas';

export function TableStatusBadge({ status }: { status: TableStatus }) {
  const configs: Record<
    TableStatus,
    { label: string; className: string; Icon: typeof CheckCircle2 }
  > = {
    AVAILABLE: {
      label: 'AVAILABLE',
      className:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      Icon: CheckCircle2,
    },
    OCCUPIED: {
      label: 'OCCUPIED',
      className:
        'bg-[#0F4C45]/10 text-[#0F4C45] border-[#0F4C45]/25 dark:bg-[#83CBB8]/15 dark:text-[#83CBB8] dark:border-[#83CBB8]/30',
      Icon: Users,
    },
    RESERVED: {
      label: 'RESERVED',
      className:
        'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
      Icon: CalendarClock,
    },
    ORDER_IN_PROGRESS: {
      label: 'ORDER IN PROGRESS',
      className:
        'bg-[#E8893A]/15 text-[#9F4E0E] border-[#E8893A]/40 dark:bg-[#FFB45E]/15 dark:text-[#FFB45E] dark:border-[#FFB45E]/35',
      Icon: UtensilsCrossed,
    },
    PAYMENT_PENDING: {
      label: 'PAYMENT PENDING',
      className:
        'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
      Icon: CreditCard,
    },
    CLEANING_REQUIRED: {
      label: 'CLEANING REQUIRED',
      className:
        'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
      Icon: Sparkles,
    },
  };

  const cfg = configs[status] || configs.AVAILABLE;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cfg.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const configs: Record<
    OrderStatus,
    { label: string; className: string; Icon: typeof Clock }
  > = {
    PENDING: {
      label: 'NEW ORDER',
      className:
        'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
      Icon: Bell,
    },
    ACCEPTED: {
      label: 'ACCEPTED',
      className:
        'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
      Icon: CheckCircle2,
    },
    PREPARING: {
      label: 'PREPARING',
      className:
        'bg-[#E8893A]/15 text-[#9F4E0E] border-[#E8893A]/40 dark:bg-[#FFB45E]/15 dark:text-[#FFB45E] dark:border-[#FFB45E]/35',
      Icon: ChefHat,
    },
    READY: {
      label: 'READY',
      className:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      Icon: CheckCircle2,
    },
    SERVED: {
      label: 'SERVED',
      className:
        'bg-[#0F4C45]/10 text-[#0F4C45] border-[#0F4C45]/25 dark:bg-[#83CBB8]/15 dark:text-[#83CBB8] dark:border-[#83CBB8]/30',
      Icon: UtensilsCrossed,
    },
    COMPLETED: {
      label: 'COMPLETED',
      className:
        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
      Icon: CheckCircle2,
    },
    CANCELLED: {
      label: 'CANCELLED',
      className:
        'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
      Icon: AlertCircle,
    },
  };

  const cfg = configs[status] || configs.PENDING;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cfg.className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function RequestStatusBadge({
  status,
  type,
}: {
  status: ServiceRequestStatus;
  type: 'WAITER' | 'CLEANING';
}) {
  const labels: Record<ServiceRequestStatus, string> = {
    REQUESTED: type === 'CLEANING' ? 'CLEANING REQUESTED' : 'WAITER REQUESTED',
    ACCEPTED: 'ACCEPTED',
    IN_PROGRESS: type === 'CLEANING' ? 'CLEANING IN PROGRESS' : 'IN PROGRESS',
    COMPLETED: type === 'CLEANING' ? 'CLEANING COMPLETED' : 'COMPLETED',
  };

  const classes: Record<ServiceRequestStatus, string> = {
    REQUESTED:
      'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    ACCEPTED:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
    IN_PROGRESS:
      'bg-[#E8893A]/15 text-[#9F4E0E] border-[#E8893A]/40 dark:bg-[#FFB45E]/15 dark:text-[#FFB45E] dark:border-[#FFB45E]/35',
    COMPLETED:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${classes[status]}`}
    >
      <span>{labels[status]}</span>
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: OrderPriority }) {
  if (priority === 'NORMAL') return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
        priority === 'URGENT'
          ? 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700'
          : 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700'
      }`}
    >
      <AlertCircle className="h-3 w-3" aria-hidden="true" />
      {priority}
    </span>
  );
}

export function formatElapsed(isoDate: string | null): string {
  if (!isoDate) return '—';
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const totalMins = Math.floor(diffMs / 60000);
  if (totalMins < 1) return 'Just now';
  if (totalMins < 60) return `${totalMins}m`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hrs}h ${mins}m`;
}

export function elapsedMinutes(isoDate: string | null): number {
  if (!isoDate) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000));
}
