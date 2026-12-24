import {
  ArrowLeftRight,
  ArrowRight,
  Bot,
  Bus,
  Calendar,
  CheckCircle2,
  LogOut,
  MapPin,
  Moon,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Ticket,
  Train,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { api } from './api';
import { AiConciergeDrawer } from './components/AiConciergeDrawer';
import { AuthModal } from './components/AuthModal';
import { HeroTravelGlobe3D } from './components/HeroTravelGlobe3D';
import { SeatMap3D } from './components/SeatMap3D';
import { SecurityModal } from './components/SecurityModal';
import { Ticket3DModal } from './components/Ticket3DModal';
import type { BookingItem, HealthInfo, RouteItem, SeatItem, TransportMode, User } from './types';

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

const MODE_BOXES: Array<{
  id: TransportMode;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Plane;
  quickPairs: Array<[string, string]>;
  cities: string[];
}> = [
  {
    id: 'flight',
    title: 'Flight Booking',
    subtitle: '3D Aircraft Cabin • Business & Economy',
    badge: 'Sky Express',
    icon: Plane,
    quickPairs: [
      ['Delhi', 'Mumbai'],
      ['Bengaluru', 'Delhi'],
      ['Mumbai', 'Goa'],
    ],
    cities: ['Delhi', 'Mumbai', 'Bengaluru', 'Goa'],
  },
  {
    id: 'train',
    title: 'Train Booking',
    subtitle: '3D Rail Coach • Vande Bharat & Rajdhani',
    badge: 'High-Speed Rail',
    icon: Train,
    quickPairs: [
      ['Delhi', 'Mumbai'],
      ['Bengaluru', 'Chennai'],
      ['Delhi', 'Jaipur'],
    ],
    cities: ['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Jaipur'],
  },
  {
    id: 'bus',
    title: 'Bus Booking',
    subtitle: '3D Sleeper Coach • Upper & Lower Deck',
    badge: 'EV & Volvo',
    icon: Bus,
    quickPairs: [
      ['Mumbai', 'Pune'],
      ['Delhi', 'Jaipur'],
      ['Bengaluru', 'Hyderabad'],
      ['Mumbai', 'Goa'],
    ],
    cities: ['Mumbai', 'Pune', 'Delhi', 'Jaipur', 'Bengaluru', 'Hyderabad', 'Goa'],
  },
];

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('voya3d_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    window.localStorage.setItem('voya3d_theme', theme);
  }, [theme]);

  const [user, setUser] = useState<User | null>(null);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  // Step-by-step dashboard state: choose one of the 3 boxes -> fill From/To/Date -> show available routes
  const [selectedMode, setSelectedMode] = useState<TransportMode | null>(null);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hasSearched, setHasSearched] = useState(false);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Active view / modals
  const [activeTab, setActiveTab] = useState<'explore' | 'bookings'>('explore');
  const [authOpen, setAuthOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [ticketModalBooking, setTicketModalBooking] = useState<BookingItem | null>(null);

  // 3D Seat selection modal state
  const [activeRoute, setActiveRoute] = useState<RouteItem | null>(null);
  const [routeSeats, setRouteSeats] = useState<SeatItem[]>([]);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerNames, setPassengerNames] = useState<string[]>([]);
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4500);
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      const res = await api.getBookings();
      setBookings(res.bookings);
    } catch {
      setBookings([]);
    }
  }, []);

  useEffect(() => {
    api.health().then(setHealth).catch(() => null);
    api
      .me()
      .then((res) => {
        setUser(res.user);
        if (res.user) {
          setContactEmail(res.user.email);
          setContactPhone(res.user.phone || '');
          void loadBookings();
        }
      })
      .catch(() => null);
  }, [loadBookings]);

  const activeModeConfig = useMemo(
    () => MODE_BOXES.find((m) => m.id === selectedMode) ?? null,
    [selectedMode]
  );

  function handleSelectModeBox(mode: TransportMode) {
    setSelectedMode(mode);
    setOrigin('');
    setDestination('');
    setRoutes([]);
    setHasSearched(false);
    setSearchError(null);
  }

  const executeRouteSearch = useCallback(
    async (params: { mode: TransportMode; from: string; to: string; date: string }) => {
      if (!params.from.trim() || !params.to.trim() || !params.date.trim()) {
        setSearchError('Please fill From, To, and Travel Date to see available options.');
        return;
      }
      setSearchError(null);
      setLoadingRoutes(true);
      try {
        const res = await api.searchRoutes({
          mode: params.mode,
          origin: params.from.trim(),
          destination: params.to.trim(),
          date: params.date.trim(),
        });
        setRoutes(res.routes);
        setHasSearched(true);
      } catch (err) {
        setSearchError(err instanceof Error ? err.message : 'Failed to fetch routes');
      } finally {
        setLoadingRoutes(false);
      }
    },
    []
  );

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedMode) return;
    void executeRouteSearch({
      mode: selectedMode,
      from: origin,
      to: destination,
      date: travelDate,
    });
  }

  function handleQuickPairFill(from: string, to: string) {
    if (!selectedMode) return;
    setOrigin(from);
    setDestination(to);
    void executeRouteSearch({
      mode: selectedMode,
      from,
      to,
      date: travelDate,
    });
  }

  async function openSeatStudio(route: RouteItem) {
    setActiveRoute(route);
    setSelectedSeats([]);
    setPassengerNames([]);
    setBookingError(null);
    setLoadingSeats(true);
    if (user) {
      setContactEmail(user.email);
      setContactPhone(user.phone || '');
    }
    try {
      const res = await api.getRouteSeats(route.id);
      setActiveRoute(res.route);
      setRouteSeats(res.seats);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Failed to load 3D seat layout');
    } finally {
      setLoadingSeats(false);
    }
  }

  function handleToggleSeat(label: string) {
    setBookingError(null);
    setSelectedSeats((prev) => {
      if (prev.includes(label)) {
        const next = prev.filter((s) => s !== label);
        setPassengerNames((names) => names.slice(0, next.length));
        return next;
      }
      if (prev.length >= 6) {
        setBookingError('Maximum 6 seats can be booked per transaction.');
        return prev;
      }
      const next = [...prev, label];
      setPassengerNames((names) => {
        const copy = [...names];
        while (copy.length < next.length) {
          copy.push(copy.length === 0 && user ? user.name : '');
        }
        return copy;
      });
      return next;
    });
  }

  const selectedTotal = useMemo(() => {
    const map = new Map(routeSeats.map((s) => [s.label, s.price]));
    return selectedSeats.reduce((sum, label) => sum + (map.get(label) ?? 0), 0);
  }, [routeSeats, selectedSeats]);

  async function handleConfirmBooking(e: FormEvent) {
    e.preventDefault();
    if (!activeRoute) return;
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (selectedSeats.length === 0) {
      setBookingError('Please select at least 1 seat in the 3D cabin.');
      return;
    }

    setBookingBusy(true);
    setBookingError(null);
    try {
      const res = await api.createBooking({
        routeId: activeRoute.id,
        seats: selectedSeats,
        passengerNames: passengerNames.map((n, i) => n.trim() || `Passenger ${i + 1}`),
        contactEmail: contactEmail || user.email,
        contactPhone: contactPhone || user.phone || '+91-9000000000',
      });
      setActiveRoute(null);
      setTicketModalBooking(res.booking);
      showToast(`Confirmed! PNR ${res.booking.pnr}`);
      void loadBookings();
      if (selectedMode && hasSearched) {
        void executeRouteSearch({ mode: selectedMode, from: origin, to: destination, date: travelDate });
      }
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBookingBusy(false);
    }
  }

  async function handleCancelBooking(pnr: string) {
    try {
      await api.cancelBooking(pnr);
      showToast(`Booking ${pnr} cancelled & seats released.`);
      void loadBookings();
      if (selectedMode && hasSearched) {
        void executeRouteSearch({ mode: selectedMode, from: origin, to: destination, date: travelDate });
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cancel failed');
    }
  }

  async function handleLogout() {
    await api.logout();
    setUser(null);
    setBookings([]);
    showToast('Signed out securely. Session revoked.');
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#050814] text-slate-900 dark:text-slate-100 relative overflow-x-hidden transition-colors duration-300">
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-cyan-500/12 dark:bg-cyan-500/10 blur-[130px]" />
        <div className="absolute top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-indigo-500/12 dark:bg-indigo-500/10 blur-[130px]" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#050814]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-slate-950 font-extrabold shadow-lg shadow-cyan-500/25">
              V3
            </div>
            <div className="text-left">
              <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Voya3D
              </div>
              <div className="text-[10px] uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                Bus • Train • Flight
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/70 p-1 rounded-xl border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'explore'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Booking Dashboard
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              My Bookings {bookings.length > 0 ? `(${bookings.length})` : ''}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Light or Dark Mode"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 text-xs font-medium transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSecurityOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-500/20 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Security
            </button>

            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 dark:bg-indigo-500/20 border border-indigo-500/35 text-indigo-700 dark:text-indigo-200 text-xs font-semibold hover:bg-indigo-500/25 transition cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span className="hidden sm:inline">Voya AI</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-white/10">
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{user.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{user.email}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-300 hover:border-rose-400/40 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:brightness-110 transition cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900/95 border border-cyan-500/40 text-xs text-slate-900 dark:text-cyan-100 shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-10 space-y-8">
        {activeTab === 'explore' ? (
          <>
            {/* Hero Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs font-medium">
                  <Sparkles className="w-3.5 h-3.5" />
                  3D Cabin Seat Studio + Gemini AI Booking Concierge
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                  Choose Your Mode.{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 dark:from-cyan-400 dark:via-sky-300 dark:to-indigo-400">
                    Book in Real 3D.
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Select <strong>Bus</strong>, <strong>Train</strong>, or <strong>Flight</strong> below, enter your
                  route & date, explore interactive 3D seats, or ask <strong>Voya AI</strong> to answer doubts and
                  book tickets directly for you.
                </p>

                {/* Mobile Navigation Helper */}
                <div className="flex md:hidden gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="px-3.5 py-2 rounded-xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    My Bookings ({bookings.length})
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroTravelGlobe3D activeMode={selectedMode} theme={theme} />
              </div>
            </section>

            {/* Step 1: 3 Dedicated Mode Boxes (Bus / Train / Flight) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    1. Select Booking Category
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any box below to enter your From, To & Travel Date
                  </p>
                </div>
                {selectedMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMode(null);
                      setRoutes([]);
                      setHasSearched(false);
                      setSearchError(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline cursor-pointer"
                  >
                    Clear Selection
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {MODE_BOXES.map((box) => {
                  const Icon = box.icon;
                  const isSelected = selectedMode === box.id;

                  const palette =
                    box.id === 'flight'
                      ? {
                          ring: isSelected
                            ? 'border-sky-500 ring-2 ring-sky-500/35 bg-sky-500/10 dark:bg-sky-500/15'
                            : 'hover:border-sky-400/60',
                          iconBox: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-400/35',
                          pill: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
                        }
                      : box.id === 'train'
                        ? {
                            ring: isSelected
                              ? 'border-indigo-500 ring-2 ring-indigo-500/35 bg-indigo-500/10 dark:bg-indigo-500/15'
                              : 'hover:border-indigo-400/60',
                            iconBox: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-400/35',
                            pill: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
                          }
                        : {
                            ring: isSelected
                              ? 'border-emerald-500 ring-2 ring-emerald-500/35 bg-emerald-500/10 dark:bg-emerald-500/15'
                              : 'hover:border-emerald-400/60',
                            iconBox: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-400/35',
                            pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                          };

                  return (
                    <button
                      key={box.id}
                      type="button"
                      onClick={() => handleSelectModeBox(box.id)}
                      className={`glass-panel rounded-3xl p-6 text-left transition-all duration-200 cursor-pointer group hover:-translate-y-1 ${palette.ring}`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div
                          className={`w-13 h-13 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-105 ${palette.iconBox}`}
                        >
                          <Icon className="w-7 h-7" />
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${palette.pill}`}>
                          {isSelected ? 'Selected ✓' : box.badge}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{box.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{box.subtitle}</p>

                      <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-xs font-semibold text-cyan-600 dark:text-cyan-300">
                        <span>{isSelected ? 'Fill route & date below' : `Book ${box.id} ticket`}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: From / To / Date Form (Only shown after clicking one of the 3 boxes) */}
            {activeModeConfig && (
              <section className="glass-panel rounded-3xl p-6 space-y-4 border-cyan-500/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                      Step 2 • {activeModeConfig.title}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Enter Origin, Destination & Travel Date
                    </h3>
                  </div>

                  {/* Quick route fill chips for this mode */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 mr-1">Popular:</span>
                    {activeModeConfig.quickPairs.map(([o, d]) => (
                      <button
                        key={`${o}-${d}`}
                        type="button"
                        onClick={() => handleQuickPairFill(o, d)}
                        className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 hover:border-cyan-500 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-200 transition cursor-pointer"
                      >
                        {o} → {d}
                      </button>
                    ))}
                  </div>
                </div>

                <datalist id="voya-mode-cities">
                  {activeModeConfig.cities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>

                <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      From City
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-cyan-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        list="voya-mode-cities"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder={`e.g. ${activeModeConfig.cities[0]}`}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-1 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setOrigin(destination);
                        setDestination(origin);
                      }}
                      title="Swap cities"
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:text-cyan-500 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      To City
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-indigo-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        list="voya-mode-cities"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder={`e.g. ${activeModeConfig.cities[1]}`}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Travel Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-emerald-500 absolute left-3 top-3" />
                      <input
                        type="date"
                        required
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-300 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={loadingRoutes}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 hover:brightness-110 transition cursor-pointer disabled:opacity-50"
                    >
                      <Search className="w-4 h-4" />
                      {loadingRoutes ? 'Searching...' : 'Show Options'}
                    </button>
                  </div>
                </form>

                {searchError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-700 dark:text-rose-200">
                    {searchError}
                  </div>
                )}
              </section>
            )}

            {/* Step 3: Available Options (Only rendered AFTER filling From/To/Date and searching) */}
            {hasSearched && selectedMode && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Available {selectedMode === 'flight' ? 'Flights' : selectedMode === 'train' ? 'Trains' : 'Buses'} ({origin} → {destination})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Date: {travelDate} • Click any option to open its 3D Cabin Seat Map
                    </p>
                  </div>
                  <div className="text-xs font-mono text-cyan-600 dark:text-cyan-300">
                    {loadingRoutes ? 'Checking live seats...' : `${routes.length} option(s) found`}
                  </div>
                </div>

                {loadingRoutes ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-48 rounded-2xl bg-slate-200/70 dark:bg-slate-900/60 border border-slate-300 dark:border-white/10 animate-pulse"
                      />
                    ))}
                  </div>
                ) : routes.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-8 text-center space-y-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      No {selectedMode} found for {origin} → {destination} on {travelDate}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Try one of the popular quick route chips above or pick a date within the next 7 days.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {routes.map((route) => {
                      const ModeIcon =
                        route.mode === 'flight' ? Plane : route.mode === 'train' ? Train : Bus;
                      const badgeStyle =
                        route.mode === 'flight'
                          ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-400/35'
                          : route.mode === 'train'
                            ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-400/35'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-400/35';

                      return (
                        <div
                          key={route.id}
                          className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-cyan-400/60 transition"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${badgeStyle}`}>
                                  <ModeIcon className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                                    {route.carrier}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                    {route.code} • {route.cabinClass}
                                  </div>
                                </div>
                              </div>
                              <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 dark:text-amber-300">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                {route.rating.toFixed(1)}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 py-2.5 px-3 rounded-xl bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200 dark:border-white/5">
                              <div>
                                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                                  {route.departureTime}
                                </div>
                                <div className="text-xs text-slate-600 dark:text-slate-300">{route.origin}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                  {formatDuration(route.durationMins)}
                                </div>
                                <ArrowRight className="w-4 h-4 text-cyan-500 dark:text-cyan-400 mx-auto my-0.5" />
                                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                  {route.travelDate}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                                  {route.arrivalTime}
                                </div>
                                <div className="text-xs text-slate-600 dark:text-slate-300">{route.destination}</div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {route.amenities.slice(0, 3).map((a) => (
                                <span
                                  key={a}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-[10px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5"
                                >
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
                            <div>
                              <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                                ₹{route.basePrice.toLocaleString('en-IN')}
                              </div>
                              <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                {route.availableSeats} / {route.totalSeats} seats open
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => void openSeatStudio(route)}
                              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-700 dark:text-cyan-200 hover:text-slate-950 border border-cyan-500/40 text-xs font-bold transition cursor-pointer"
                            >
                              Select 3D Seats
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </>
        ) : (
          /* My Bookings View */
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  My Bookings & 3D Boarding Passes
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Every ticket is signed with HMAC-SHA256 and backed by atomic SQLite seat locks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-900 dark:text-white hover:border-cyan-500 cursor-pointer"
              >
                Back to Dashboard
              </button>
            </div>

            {!user ? (
              <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  Sign in to view your protected bookings
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your tickets, PNR signatures, and audit history are encrypted behind your HttpOnly authenticated session.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Sign In / Register
                </button>
              </div>
            ) : bookings.length === 0 ? (
              <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
                <div className="text-base font-bold text-slate-900 dark:text-white">No bookings yet</div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select Bus, Train, or Flight on the dashboard to book in 3D, or ask Voya AI to book for you!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookings.map((b) => (
                  <div key={b.id} className="glass-panel rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-sm font-bold text-cyan-600 dark:text-cyan-300">{b.pnr}</span>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {b.carrier} ({b.code}) • {b.bookedVia === 'AI_CONCIERGE' ? 'AI Concierge' : '3D Web'}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          b.status === 'CONFIRMED'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white bg-slate-100/80 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-white/5">
                      <div>
                        {b.origin}{' '}
                        <span className="text-xs font-mono text-cyan-600 dark:text-cyan-300">{b.departureTime}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      <div>
                        {b.destination}{' '}
                        <span className="text-xs font-mono text-cyan-600 dark:text-cyan-300">{b.arrivalTime}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span>Date: {b.travelDate}</span>
                      <span>Seats: {b.seats.join(', ')}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        ₹{b.totalAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setTicketModalBooking(b)}
                        className="flex-1 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-700 dark:text-cyan-200 text-xs font-semibold cursor-pointer"
                      >
                        Open 3D Ticket
                      </button>
                      {b.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => void handleCancelBooking(b.pnr)}
                          className="py-2 px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* 3D Seat Studio Modal */}
      {activeRoute && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="glass-panel w-full max-w-5xl rounded-3xl p-5 sm:p-6 relative my-auto max-h-[94vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveRoute(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4 pr-10">
              <div className="text-xs uppercase tracking-wider text-cyan-600 dark:text-cyan-300 font-semibold">
                Interactive 3D Cabin Seat Studio
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {activeRoute.carrier} ({activeRoute.code}) — {activeRoute.origin} → {activeRoute.destination}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeRoute.travelDate} • {activeRoute.departureTime} – {activeRoute.arrivalTime} •{' '}
                {activeRoute.cabinClass}
              </p>
            </div>

            {loadingSeats ? (
              <div className="h-80 flex items-center justify-center text-sm text-cyan-600 dark:text-cyan-300">
                Building 3D cabin geometry...
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <SeatMap3D
                    mode={activeRoute.mode}
                    seats={routeSeats}
                    selectedSeats={selectedSeats}
                    onToggleSeat={handleToggleSeat}
                  />
                </div>

                <form onSubmit={handleConfirmBooking} className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-100/90 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Selected Seats</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">
                        {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None yet'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 dark:text-slate-300">Total Fare (server-verified)</span>
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        ₹{selectedTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {selectedSeats.length > 0 && (
                    <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                      {selectedSeats.map((seatLabel, idx) => (
                        <div key={seatLabel}>
                          <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1">
                            Passenger Name for Seat{' '}
                            <span className="font-mono text-cyan-600 dark:text-cyan-300">{seatLabel}</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={passengerNames[idx] ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPassengerNames((prev) => {
                                const next = [...prev];
                                next[idx] = val;
                                return next;
                              });
                            }}
                            placeholder="Full Name"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1">
                        Ticket Email
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1">
                        Mobile Alert
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+91 9876543210"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {bookingError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-700 dark:text-rose-200">
                      {bookingError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={bookingBusy || selectedSeats.length === 0}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-sm hover:brightness-110 transition cursor-pointer disabled:opacity-40"
                  >
                    {!user
                      ? 'Sign In to Confirm Ticket'
                      : bookingBusy
                        ? 'Locking Seats Atomically...'
                        : `Confirm & Issue 3D Ticket (₹${selectedTotal.toLocaleString('en-IN')})`}
                  </button>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                    Protected by SQLite BEGIN IMMEDIATE seat locking & HMAC PNR signature.
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals & AI Drawer */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          setUser(u);
          setContactEmail(u.email);
          setContactPhone(u.phone || '');
          void loadBookings();
          showToast(`Welcome, ${u.name}! Secure session active.`);
        }}
      />

      <Ticket3DModal booking={ticketModalBooking} onClose={() => setTicketModalBooking(null)} />

      <SecurityModal
        open={securityOpen}
        user={user}
        health={health}
        onClose={() => setSecurityOpen(false)}
      />

      <AiConciergeDrawer
        open={aiOpen}
        onToggle={() => setAiOpen((v) => !v)}
        user={user}
        aiEngine={health?.aiEngine ?? 'local-concierge-fallback'}
        onSelectRouteFromAi={(route) => {
          setAiOpen(false);
          void openSeatStudio(route);
        }}
        onBookingChanged={(booking) => {
          void loadBookings();
          if (selectedMode && hasSearched) {
            void executeRouteSearch({ mode: selectedMode, from: origin, to: destination, date: travelDate });
          }
          if (booking) {
            showToast(`AI booked ticket ${booking.pnr}!`);
          }
        }}
        onOpenTicket={(b) => setTicketModalBooking(b)}
      />
    </div>
  );
}

export default App;
