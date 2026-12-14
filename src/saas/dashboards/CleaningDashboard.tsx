import { useState } from 'react';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { DashboardSnapshot, ServiceRequestStatus } from '../../types/saas';
import { updateServiceRequestStatusApi } from '../apiClient';
import {
  PriorityBadge,
  RequestStatusBadge,
  TableStatusBadge,
  formatElapsed,
} from '../components/StatusBadges';

export function CleaningDashboard({
  snapshot,
  onRefresh,
}: {
  snapshot: DashboardSnapshot;
  onRefresh: () => void;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const restId = snapshot.restaurant.publicId;

  const activeRequests = snapshot.serviceRequests.filter(
    (sr) => sr.requestType === 'CLEANING' && sr.status !== 'COMPLETED',
  );
  const completedRequests = snapshot.serviceRequests
    .filter((sr) => sr.requestType === 'CLEANING' && sr.status === 'COMPLETED')
    .slice(0, 8);

  const handleAdvance = async (id: number, next: ServiceRequestStatus) => {
    setBusyId(id);
    try {
      await updateServiceRequestStatusApi(restId, id, next);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-[#E8893A] dark:text-[#FFB45E]" />
          Cleaning &amp; Sanitization Queue
        </h1>
        <p className="text-sm text-[#66736E] dark:text-[#AFBDB6]">
          {activeRequests.length} pending cleaning tasks · Completing a task marks the table
          AVAILABLE for reception.
        </p>
      </div>

      {/* Active Cleaning Queue */}
      {activeRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF]/60 dark:bg-[#142220]/60 p-10 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
          <h2 className="mt-2 font-display text-base font-bold">All Tables Clean</h2>
          <p className="mt-1 text-xs text-[#66736E] dark:text-[#AFBDB6]">
            Cleaning requests from Reception, Waiters, and Post-Checkout will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border-2 border-amber-300 dark:border-amber-700/70 bg-[#FFFFFF] dark:bg-[#142220] p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xl font-extrabold">
                      {req.tableNumber}
                    </span>
                    <PriorityBadge priority={req.priority} />
                  </div>
                  <p className="mt-1 text-sm text-[#66736E] dark:text-[#AFBDB6]">
                    {req.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#66736E]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      Requested {formatElapsed(req.createdAt)} ago · From {req.requestedByRole}
                    </span>
                  </div>
                </div>
                <RequestStatusBadge status={req.status} type="CLEANING" />
              </div>

              <div className="flex gap-2">
                {req.status === 'REQUESTED' && (
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAdvance(req.id, 'ACCEPTED')}
                    className="flex-1 rounded-xl bg-[#0F4C45] hover:bg-[#0c3c36] text-[#FAF7F0] dark:bg-[#83CBB8] dark:text-[#0D1716] py-3 text-sm font-bold cursor-pointer"
                  >
                    Accept Request
                  </button>
                )}
                {req.status === 'ACCEPTED' && (
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAdvance(req.id, 'IN_PROGRESS')}
                    className="flex-1 rounded-xl bg-[#E8893A] hover:bg-[#d87b2d] text-[#172322] dark:bg-[#FFB45E] dark:text-[#0D1716] py-3 text-sm font-bold cursor-pointer"
                  >
                    Start Cleaning
                  </button>
                )}
                {(req.status === 'ACCEPTED' || req.status === 'IN_PROGRESS') && (
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleAdvance(req.id, 'COMPLETED')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-sm font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark Cleaned (Table Ready)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table Status Overview (Table numbers & readiness only — zero payment/customer PII) */}
      <div className="space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#66736E] dark:text-[#AFBDB6]">
          Floor Readiness Overview
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {snapshot.tables.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-3.5 flex flex-col gap-2"
            >
              <span className="font-display text-sm font-bold">{t.tableNumber}</span>
              <TableStatusBadge status={t.status} />
            </div>
          ))}
        </div>
      </div>

      {completedRequests.length > 0 && (
        <div className="rounded-2xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 space-y-2">
          <h2 className="font-display text-sm font-bold">Recently Completed</h2>
          {completedRequests.map((req) => (
            <div
              key={req.id}
              className="flex items-center justify-between text-xs py-1.5 border-b last:border-b-0 border-[#DDE4DE]/60 dark:border-[#2A403B]/60"
            >
              <span className="font-semibold">{req.tableNumber}</span>
              <span className="text-[#66736E]">
                Completed {req.completedAt ? formatElapsed(req.completedAt) + ' ago' : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
