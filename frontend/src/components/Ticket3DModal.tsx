import { Bus, CheckCircle2, Plane, Printer, ShieldCheck, Train, X } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { api } from '../api';
import type { BookingItem } from '../types';

interface Props {
  booking: BookingItem | null;
  onClose: () => void;
}

function DeterministicQrSvg({ value }: { value: string }) {
  const cells = 11;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const isCorner =
        (x < 3 && y < 3) || (x >= cells - 3 && y < 3) || (x < 3 && y >= cells - 3);
      const bit = ((hash >>> ((x * 7 + y * 13) % 24)) ^ (x + y)) & 1;
      if (isCorner || bit === 1) rects.push({ x, y });
    }
  }

  return (
    <svg viewBox={`0 0 ${cells} ${cells}`} className="w-24 h-24 rounded-lg bg-white p-1.5">
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={0.92} height={0.92} fill="#050814" rx={0.12} />
      ))}
    </svg>
  );
}

export function Ticket3DModal({ booking, onClose }: Props) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  if (!booking) return null;

  function onMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 12, ry: px * 14 });
  }

  async function verifySignature() {
    if (!booking) return;
    setVerifying(true);
    setVerifyMsg(null);
    try {
      const res = await api.verifyBooking(booking.pnr);
      setVerifyMsg(
        res.verification.cryptographicAuthentic
          ? `Cryptographically Verified (HMAC-SHA256 match: ${res.verification.ticketHash})`
          : 'Signature mismatch!'
      );
    } catch (err) {
      setVerifyMsg(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setVerifying(false);
    }
  }

  const ModeIcon = booking.mode === 'flight' ? Plane : booking.mode === 'train' ? Train : Bus;
  const accent =
    booking.mode === 'flight'
      ? 'from-sky-500/30 via-cyan-500/10 to-slate-900'
      : booking.mode === 'train'
        ? 'from-indigo-500/30 via-purple-500/10 to-slate-900'
        : 'from-emerald-500/30 via-teal-500/10 to-slate-900';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-11 right-0 p-2 rounded-full bg-slate-900/90 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="ticket-3d-wrap">
          <div
            onMouseMove={onMouseMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
            className={`ticket-3d-card rounded-3xl border border-white/20 bg-gradient-to-br ${accent} p-6 shadow-2xl`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-cyan-300">
                  <ModeIcon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-cyan-300 font-semibold">
                    Voya3D Holographic E-Ticket
                  </div>
                  <div className="text-base font-bold text-white">
                    {booking.carrier} ({booking.code})
                  </div>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  booking.status === 'CONFIRMED'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                }`}
              >
                {booking.status}
              </span>
            </div>

            <div className="grid grid-cols-3 items-center gap-2 py-5 border-b border-dashed border-white/20">
              <div>
                <div className="text-2xl font-extrabold text-white">{booking.originCode}</div>
                <div className="text-xs text-slate-300">{booking.origin}</div>
                <div className="text-sm font-mono text-cyan-300 mt-1">{booking.departureTime}</div>
              </div>
              <div className="text-center">
                <div className="text-[11px] font-mono text-slate-400">{booking.travelDate}</div>
                <div className="my-1.5 h-[2px] w-full bg-gradient-to-r from-cyan-400/20 via-cyan-400 to-cyan-400/20" />
                <div className="text-[10px] uppercase tracking-wider text-slate-300">
                  {booking.bookedVia === 'AI_CONCIERGE' ? 'Booked via Voya AI' : 'Booked via 3D Web'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-extrabold text-white">{booking.destinationCode}</div>
                <div className="text-xs text-slate-300">{booking.destination}</div>
                <div className="text-sm font-mono text-cyan-300 mt-1">{booking.arrivalTime}</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-5">
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">PNR:</span>{' '}
                  <span className="font-mono font-bold text-white text-sm">{booking.pnr}</span>
                </div>
                <div>
                  <span className="text-slate-400">Passengers:</span>{' '}
                  <span className="text-slate-100 font-medium">{booking.passengerNames.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-400">Seats:</span>{' '}
                  <span className="font-mono text-emerald-300 font-semibold">{booking.seats.join(', ')}</span>
                </div>
                <div>
                  <span className="text-slate-400">Total Paid:</span>{' '}
                  <span className="font-bold text-white">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  SIG: {booking.ticketHash}
                </div>
              </div>

              <DeterministicQrSvg value={`${booking.pnr}:${booking.ticketHash}`} />
            </div>

            {verifyMsg && (
              <div className="mt-4 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{verifyMsg}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={verifySignature}
                disabled={verifying}
                className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {verifying ? 'Verifying...' : 'Verify HMAC Signature'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-4 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
