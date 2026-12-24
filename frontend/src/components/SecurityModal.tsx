import { Activity, CheckCircle2, Shield, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { AuditLogItem, HealthInfo, User } from '../types';

interface Props {
  open: boolean;
  user: User | null;
  health: HealthInfo | null;
  onClose: () => void;
}

export function SecurityModal({ open, user, health, onClose }: Props) {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !user) {
      setLogs([]);
      return;
    }
    setLoading(true);
    api
      .getAuditLogs()
      .then((res) => setLogs(res.logs))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [open, user]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-xl rounded-3xl p-6 relative max-h-[88vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-600 dark:text-emerald-300">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Voya3D Security & Trust Center</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time cryptographic guarantees & account audit trail</p>
          </div>
        </div>

        <div className="space-y-2.5 mb-6">
          {(health?.securityFeatures ?? []).map((feat) => (
            <div
              key={feat}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-emerald-500/25 text-xs text-slate-800 dark:text-slate-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
              <span>{feat}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 dark:border-white/10 pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white mb-3">
            <Activity className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            Your Account Security Audit Log
          </div>
          {!user ? (
            <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/60 rounded-xl p-3 border border-slate-200 dark:border-white/10">
              Sign in to inspect your personal login, booking, and cancellation audit logs.
            </div>
          ) : loading ? (
            <div className="text-xs text-slate-500 dark:text-slate-400">Loading audit events...</div>
          ) : logs.length === 0 ? (
            <div className="text-xs text-slate-500 dark:text-slate-400">No security events recorded yet.</div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-900/75 border border-slate-200 dark:border-white/10 text-xs flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-300">{log.action}</span>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs">
                      {JSON.stringify(log.details)}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
