import { GoogleGenAI } from '@google/genai';
import type { DatabaseSync } from 'node:sqlite';
import { config } from './config.ts';
import {
  BookingError,
  cancelUserBooking,
  createBooking,
  getRouteSeats,
  getUserBookings,
  searchRoutes,
  type BookingDto,
  type RouteDto,
} from './bookingService.ts';
import type { TransportMode } from './db.ts';

export interface AiActionResult {
  type: 'ROUTES_FOUND' | 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'BOOKINGS_LIST';
  routes?: RouteDto[];
  booking?: BookingDto;
  bookings?: BookingDto[];
}

export interface AiChatResponse {
  reply: string;
  interactionId: string | null;
  engine: 'gemini-4-hydrogen' | 'local-concierge-fallback';
  actions: AiActionResult[];
  toolsUsed: string[];
}

const AI_SYSTEM_INSTRUCTION = `You are Voya AI, the intelligent 3D Travel Concierge for Voya3D — a next-generation 3D Bus, Train, and Flight booking platform.

Capabilities & Personality:
1. You speak warmly and clearly in the user's language (English, Hindi, or Hinglish).
2. You answer ALL user doubts accurately:
   - Booking doubts: routes, prices, seat availability, baggage, cancellations, PNR status, boarding rules.
   - Website doubts: how to interact with the 3D Travel Hub, how to orbit/click seats in the 3D Seat Map (Flight Business/Economy, Train Chair/Executive, Bus Upper/Lower decks), and how Voya3D protects security (scrypt password hashing, HttpOnly signed session cookies, server-side SQLite ACID transactions preventing double-booking, HMAC-SHA256 tamper-evident tickets, rate limiting).
   - General / random doubts: anything else the user asks (travel tips, packing advice, weather, science, coding, math, daily life) — give a helpful, accurate, well-structured answer!
3. Ticket Booking via Tools:
   - Always use 'search_routes' before quoting live availability or prices.
   - If the user asks you to book a ticket:
     * If they are NOT signed in (indicated in the context), politely ask them to click "Sign In / Register" in the top bar first so their ticket is securely tied to their account.
     * If they are signed in, inspect routes with 'search_routes' and available seats with 'get_route_seats' if they didn't specify an exact seat label.
     * If the user clearly specifies the route/trip and confirms booking (or says "book it for me" with clear route/seat or asks you to pick a window/available seat for a specific route), call 'book_ticket' right away!
     * If the request is ambiguous (multiple dates or routes), show the top options concisely and ask which one + seat preference they want before calling 'book_ticket'.
   - Always report the exact PNR, route, seats, and total fare returned by 'book_ticket' — never invent a PNR or price.
   - Today's date is ${new Date().toISOString().slice(0, 10)}.`;

const CONCIERGE_TOOLS = [
  {
    type: 'function' as const,
    name: 'search_routes',
    description: 'Search live available buses, trains, and flights in the Voya3D database.',
    parameters: {
      type: 'object',
      properties: {
        mode: {
          type: 'string',
          enum: ['flight', 'train', 'bus'],
          description: 'Optional transport mode filter.',
        },
        origin: {
          type: 'string',
          description: 'Origin city or station/airport code (e.g., Delhi, DEL, Mumbai, Bengaluru).',
        },
        destination: {
          type: 'string',
          description: 'Destination city or station/airport code (e.g., Mumbai, BOM, Goa, Jaipur).',
        },
        date: {
          type: 'string',
          description: 'Travel date in YYYY-MM-DD format.',
        },
        max_price: {
          type: 'number',
          description: 'Maximum base fare in INR.',
        },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'get_route_seats',
    description: 'Fetch real-time available and booked seats for a specific route_id.',
    parameters: {
      type: 'object',
      properties: {
        route_id: {
          type: 'string',
          description: 'Exact route ID from search_routes.',
        },
      },
      required: ['route_id'],
    },
  },
  {
    type: 'function' as const,
    name: 'book_ticket',
    description:
      'Create a confirmed, ACID-protected ticket booking for the currently authenticated user.',
    parameters: {
      type: 'object',
      properties: {
        route_id: {
          type: 'string',
          description: 'Exact route ID from search_routes.',
        },
        seats: {
          type: 'array',
          items: { type: 'string' },
          description: 'Exact available seat labels (e.g., ["3A"] or ["L1", "L2"]).',
        },
        passenger_names: {
          type: 'array',
          items: { type: 'string' },
          description: 'Passenger full names matching the number of seats.',
        },
        contact_phone: {
          type: 'string',
          description: 'Contact phone number for ticket alerts.',
        },
      },
      required: ['route_id', 'seats', 'passenger_names'],
    },
  },
  {
    type: 'function' as const,
    name: 'get_my_bookings',
    description: 'List all bookings and PNR statuses for the currently authenticated user.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function' as const,
    name: 'cancel_booking',
    description: 'Cancel an existing confirmed booking by PNR for the currently authenticated user.',
    parameters: {
      type: 'object',
      properties: {
        pnr: {
          type: 'string',
          description: 'Booking PNR code (e.g., VYF-ABC123).',
        },
      },
      required: ['pnr'],
    },
  },
];

interface UserContext {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

function executeTool(
  db: DatabaseSync,
  name: string,
  args: Record<string, unknown>,
  user: UserContext | null,
  ipAddress: string,
  actions: AiActionResult[]
): unknown {
  try {
    if (name === 'search_routes') {
      const routes = searchRoutes(db, {
        mode: args.mode as TransportMode | undefined,
        origin: typeof args.origin === 'string' ? args.origin : undefined,
        destination: typeof args.destination === 'string' ? args.destination : undefined,
        date: typeof args.date === 'string' ? args.date : undefined,
        maxPrice: typeof args.max_price === 'number' ? args.max_price : undefined,
      });
      if (routes.length > 0) {
        actions.push({ type: 'ROUTES_FOUND', routes: routes.slice(0, 6) });
      }
      return {
        count: routes.length,
        routes: routes.slice(0, 8),
      };
    }

    if (name === 'get_route_seats') {
      const routeId = String(args.route_id ?? '');
      const data = getRouteSeats(db, routeId);
      const available = data.seats.filter((s) => s.status === 'available');
      return {
        route: data.route,
        availableCount: available.length,
        sampleAvailableSeats: available.slice(0, 16).map((s) => ({
          label: s.label,
          tier: s.tier,
          deck: s.deck,
          window: s.window,
          price: s.price,
        })),
      };
    }

    if (name === 'book_ticket') {
      if (!user) {
        return {
          error: 'USER_NOT_AUTHENTICATED',
          message: 'User must sign in or register before booking a ticket.',
        };
      }
      const routeId = String(args.route_id ?? '');
      const seats = Array.isArray(args.seats) ? args.seats.map(String) : [];
      const passengerNames = Array.isArray(args.passenger_names)
        ? args.passenger_names.map(String)
        : [user.name];
      const contactPhone =
        typeof args.contact_phone === 'string' && args.contact_phone.trim().length >= 6
          ? args.contact_phone.trim()
          : user.phone && user.phone.trim().length >= 6
            ? user.phone
            : '+91-9000000000';

      const booking = createBooking(db, {
        userId: user.id,
        routeId,
        seats,
        passengerNames,
        contactEmail: user.email,
        contactPhone,
        bookedVia: 'AI_CONCIERGE',
        ipAddress,
      });
      actions.push({ type: 'BOOKING_CONFIRMED', booking });
      return { success: true, booking };
    }

    if (name === 'get_my_bookings') {
      if (!user) {
        return {
          error: 'USER_NOT_AUTHENTICATED',
          message: 'User must sign in to view personal bookings.',
        };
      }
      const bookings = getUserBookings(db, user.id);
      actions.push({ type: 'BOOKINGS_LIST', bookings });
      return { count: bookings.length, bookings };
    }

    if (name === 'cancel_booking') {
      if (!user) {
        return {
          error: 'USER_NOT_AUTHENTICATED',
          message: 'User must sign in to cancel a booking.',
        };
      }
      const booking = cancelUserBooking(db, user.id, String(args.pnr ?? ''), ipAddress);
      actions.push({ type: 'BOOKING_CANCELLED', booking });
      return { success: true, booking };
    }

    return { error: `Unknown tool: ${name}` };
  } catch (err) {
    if (err instanceof BookingError) {
      return { error: err.code, message: err.message };
    }
    return { error: 'TOOL_EXECUTION_ERROR', message: 'Failed to execute booking operation.' };
  }
}

function runLocalFallback(
  db: DatabaseSync,
  message: string,
  user: UserContext | null,
  ipAddress: string
): AiChatResponse {
  const lower = message.toLowerCase();
  const actions: AiActionResult[] = [];
  const toolsUsed: string[] = [];

  // 1. Cancellation intent
  const pnrMatch = message.match(/\b(VY[FTB]-[A-Z0-9]{6})\b/i);
  if ((lower.includes('cancel') || lower.includes('radd')) && pnrMatch) {
    toolsUsed.push('cancel_booking');
    if (!user) {
      return {
        reply: `Ticket ${pnrMatch[1].toUpperCase()} cancel karne ke liye pehle top-right se **Sign In** karein.`,
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }
    const res = executeTool(db, 'cancel_booking', { pnr: pnrMatch[1] }, user, ipAddress, actions) as {
      success?: boolean;
      booking?: BookingDto;
      message?: string;
    };
    if (res.success && res.booking) {
      return {
        reply: `Done! PNR **${res.booking.pnr}** (${res.booking.origin} → ${res.booking.destination}) cancel ho gaya hai aur seats turant release kar di gayi hain.`,
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }
    return {
      reply: res.message || 'Could not cancel that PNR.',
      interactionId: null,
      engine: 'local-concierge-fallback',
      actions,
      toolsUsed,
    };
  }

  // 2. My bookings intent
  if (lower.includes('my booking') || lower.includes('meri ticket') || lower.includes('my ticket')) {
    toolsUsed.push('get_my_bookings');
    if (!user) {
      return {
        reply: 'Apni bookings dekhne ke liye please pehle **Sign In** karein.',
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }
    const bookings = getUserBookings(db, user.id);
    actions.push({ type: 'BOOKINGS_LIST', bookings });
    return {
      reply:
        bookings.length > 0
          ? `Aapke account par **${bookings.length}** booking(s) hain. Latest PNR: **${bookings[0].pnr}** (${bookings[0].origin} → ${bookings[0].destination}, Status: ${bookings[0].status}).`
          : 'Abhi aapke account par koi booking nahi hai. Aap mujhe route bata kar ticket book kar sakte hain!',
      interactionId: null,
      engine: 'local-concierge-fallback',
      actions,
      toolsUsed,
    };
  }

  // 3. Detect cities and mode for search / book
  const cities = ['delhi', 'mumbai', 'bengaluru', 'bangalore', 'hyderabad', 'chennai', 'pune', 'jaipur', 'goa'];
  const mentionedCities = cities.filter((c) => lower.includes(c)).map((c) => (c === 'bangalore' ? 'bengaluru' : c));
  const mode: TransportMode | undefined = lower.includes('flight') || lower.includes('plane')
    ? 'flight'
    : lower.includes('train') || lower.includes('rail')
      ? 'train'
      : lower.includes('bus') || lower.includes('volvo')
        ? 'bus'
        : undefined;

  const wantsBook = lower.includes('book') || lower.includes('karo') || lower.includes('ticket');

  if (wantsBook && (mode || mentionedCities.length > 0)) {
    toolsUsed.push('search_routes');
    const routes = searchRoutes(db, {
      mode,
      origin: mentionedCities[0],
      destination: mentionedCities[1],
    });
    if (routes.length === 0) {
      return {
        reply:
          'Is route par koi trip nahi mili. Available hubs: Delhi, Mumbai, Bengaluru, Hyderabad, Chennai, Pune, Jaipur, Goa.',
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }

    const chosen = routes[0];
    if (!user) {
      actions.push({ type: 'ROUTES_FOUND', routes: routes.slice(0, 4) });
      return {
        reply: `Maine **${chosen.carrier} (${chosen.code})** ${chosen.origin} → ${chosen.destination} (₹${chosen.basePrice}) dhoond liya hai! Ticket confirm karne ke liye please pehle **Sign In** karein.`,
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }

    toolsUsed.push('get_route_seats', 'book_ticket');
    const seatInfo = getRouteSeats(db, chosen.id);
    const firstAvail = seatInfo.seats.find((s) => s.status === 'available');
    if (!firstAvail) {
      return {
        reply: `Sorry, ${chosen.carrier} (${chosen.code}) full hai. Kisi aur date ya route ke liye try karein.`,
        interactionId: null,
        engine: 'local-concierge-fallback',
        actions,
        toolsUsed,
      };
    }

    const booking = createBooking(db, {
      userId: user.id,
      routeId: chosen.id,
      seats: [firstAvail.label],
      passengerNames: [user.name],
      contactEmail: user.email,
      contactPhone: user.phone || '+91-9000000000',
      bookedVia: 'AI_CONCIERGE',
      ipAddress,
    });
    actions.push({ type: 'BOOKING_CONFIRMED', booking });
    return {
      reply: `Ticket book ho gaya! **PNR: ${booking.pnr}**\n• ${booking.carrier} (${booking.code})\n• ${booking.origin} → ${booking.destination} (${booking.travelDate}, ${booking.departureTime})\n• Seat: **${booking.seats.join(', ')}** | Total: **₹${booking.totalAmount}**\n\n*(Note: Full general-knowledge AI chat ke liye \`backend/.env\` mein \`GEMINI_API_KEY\` add karein.)*`,
      interactionId: null,
      engine: 'local-concierge-fallback',
      actions,
      toolsUsed,
    };
  }

  if (mode || mentionedCities.length > 0 || lower.includes('search') || lower.includes('route')) {
    toolsUsed.push('search_routes');
    const routes = searchRoutes(db, {
      mode,
      origin: mentionedCities[0],
      destination: mentionedCities[1],
    });
    actions.push({ type: 'ROUTES_FOUND', routes: routes.slice(0, 6) });
    return {
      reply:
        routes.length > 0
          ? `Mujhe **${routes.length}** options mile hain! Sabse pehla: **${routes[0].carrier} (${routes[0].code})** — ${routes[0].origin} → ${routes[0].destination}, ₹${routes[0].basePrice}. Aap 3D seat map khol sakte hain ya mujhe bol sakte hain: *"Book ${routes[0].mode} ${routes[0].origin} to ${routes[0].destination}"*.`
          : 'Koi exact match nahi mila. Delhi, Mumbai, Bengaluru, Goa, Jaipur, Pune, Chennai, Hyderabad try karein.',
      interactionId: null,
      engine: 'local-concierge-fallback',
      actions,
      toolsUsed,
    };
  }

  if (lower.includes('secur') || lower.includes('safe') || lower.includes('privacy') || lower.includes('hack')) {
    return {
      reply:
        'Voya3D multi-layer security use karta hai:\n1. **scrypt + per-user random salt** password hashing\n2. **HttpOnly + SameSite=Lax HMAC-SHA256** signed sessions with server-side revocation\n3. **SQLite WAL + `BEGIN IMMEDIATE` ACID transactions** taaki ek seat kabhi double-book na ho\n4. **Server-side fare calculation & HMAC ticket signature** + Rate Limiting & Helmet CSP headers.',
      interactionId: null,
      engine: 'local-concierge-fallback',
      actions,
      toolsUsed,
    };
  }

  return {
    reply:
      'Namaste! Main **Voya AI** hoon. Abhi server **Local Concierge Mode** mein chal raha hai (kyunki `GEMINI_API_KEY` abhi `backend/.env` mein set nahi hai). Main abhi bhi live Bus/Train/Flight search, ticket booking, cancellation, aur Voya3D/security doubts handle kar sakta hoon!\n\nRandom general doubts ke full **Gemini 4 Hydrogen** answers ke liye `backend/.env` mein apna `GEMINI_API_KEY` add karein.',
    interactionId: null,
    engine: 'local-concierge-fallback',
    actions,
    toolsUsed,
  };
}

export async function handleAiChat(
  db: DatabaseSync,
  params: {
    message: string;
    previousInteractionId?: string;
    user: UserContext | null;
    ipAddress: string;
  }
): Promise<AiChatResponse> {
  if (!config.geminiApiKey) {
    return runLocalFallback(db, params.message, params.user, params.ipAddress);
  }

  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
  const actions: AiActionResult[] = [];
  const toolsUsed: string[] = [];

  const userContextPrefix = params.user
    ? `[Authenticated User: name="${params.user.name}", email="${params.user.email}", phone="${params.user.phone || 'not set'}"]\n`
    : `[Guest User: NOT signed in. Cannot finalize bookings until signed in.]\n`;

  let interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction: AI_SYSTEM_INSTRUCTION,
    tools: CONCIERGE_TOOLS,
    input: `${userContextPrefix}${params.message}`,
    ...(params.previousInteractionId ? { previous_interaction_id: params.previousInteractionId } : {}),
  });

  // Loop up to 5 tool-call rounds
  for (let round = 0; round < 5; round++) {
    const functionCalls = (interaction.steps ?? []).filter((s) => s.type === 'function_call');
    if (functionCalls.length === 0) break;

    const toolResults = functionCalls.map((call) => {
      toolsUsed.push(call.name);
      const result = executeTool(
        db,
        call.name,
        (call.arguments ?? {}) as Record<string, unknown>,
        params.user,
        params.ipAddress,
        actions
      );
      return {
        type: 'function_result' as const,
        name: call.name,
        call_id: call.id,
        result: JSON.stringify(result),
      };
    });

    interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: AI_SYSTEM_INSTRUCTION,
      tools: CONCIERGE_TOOLS,
      previous_interaction_id: interaction.id,
      input: toolResults,
    });
  }

  return {
    reply: interaction.output_text || 'I processed your request. Let me know if you need anything else!',
    interactionId: interaction.id ?? null,
    engine: 'gemini-4-hydrogen',
    actions,
    toolsUsed,
  };
}
