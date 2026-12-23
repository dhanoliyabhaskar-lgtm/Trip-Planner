/**
 * TripPlanner 3D — 100% Browser-Side BYOK Multi-AI Engine
 * All AI requests go directly from the user's browser to the selected AI provider.
 * Zero AI API calls happen on the Node.js server.
 */
(function initTripPlannerBrowserAi(global) {
  const EPHEMERAL_STORAGE_KEY = 'tp_byok_session_v1';

  const AI_PROVIDERS = {
    groq: {
      id: 'groq',
      name: 'Groq Cloud',
      format: 'openai',
      modelsUrl: 'https://api.groq.com/openai/v1/models',
      chatUrl: 'https://api.groq.com/openai/v1/chat/completions',
      prefixes: ['gsk_'],
      preferredModels: [
        'openai/gpt-oss-120b',
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'openai/gpt-oss-20b',
        'qwen3-32b',
      ],
    },
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      format: 'gemini',
      modelsUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
      chatUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
      prefixes: ['AIza'],
      preferredModels: [
        'gemini-4-hydrogen',
        'gemini-3.8-flash',
        'gemini-3.6-flash',
        'gemini-3.5-flash-lite',
        'gemini-4-neon',
        'gemini-4-carbon',
        'gemini-2.5-flash',
      ],
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      format: 'openai',
      modelsUrl: 'https://openrouter.ai/api/v1/models',
      chatUrl: 'https://openrouter.ai/api/v1/chat/completions',
      prefixes: ['sk-or-v1-', 'sk-or-'],
      preferredModels: [
        'openai/gpt-4o-mini',
        'google/gemini-2.5-flash',
        'meta-llama/llama-3.3-70b-instruct:free',
        'deepseek/deepseek-chat',
      ],
    },
    anthropic: {
      id: 'anthropic',
      name: 'Anthropic Claude',
      format: 'anthropic',
      modelsUrl: 'https://api.anthropic.com/v1/models',
      chatUrl: 'https://api.anthropic.com/v1/messages',
      prefixes: ['sk-ant-'],
      preferredModels: [
        'claude-sonnet-5-5',
        'claude-haiku-5-5',
        'claude-sonnet-4-5',
        'claude-haiku-4-5',
        'claude-sonnet-4-0',
      ],
    },
    openai: {
      id: 'openai',
      name: 'OpenAI GPT',
      format: 'openai',
      modelsUrl: 'https://api.openai.com/v1/models',
      chatUrl: 'https://api.openai.com/v1/chat/completions',
      prefixes: ['sk-proj-', 'sk-svcacct-'],
      preferredModels: ['gpt-6.2-sol', 'gpt-6-luna', 'gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    },
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      format: 'openai',
      modelsUrl: 'https://api.deepseek.com/models',
      chatUrl: 'https://api.deepseek.com/chat/completions',
      prefixes: [],
      preferredModels: ['deepseek-chat', 'deepseek-reasoner'],
    },
    mistral: {
      id: 'mistral',
      name: 'Mistral AI',
      format: 'openai',
      modelsUrl: 'https://api.mistral.ai/v1/models',
      chatUrl: 'https://api.mistral.ai/v1/chat/completions',
      prefixes: [],
      preferredModels: ['mistral-small-latest', 'mistral-large-latest', 'open-mistral-nemo'],
    },
    xai: {
      id: 'xai',
      name: 'xAI Grok',
      format: 'openai',
      modelsUrl: 'https://api.x.ai/v1/models',
      chatUrl: 'https://api.x.ai/v1/chat/completions',
      prefixes: ['xai-'],
      preferredModels: ['grok-4', 'grok-3-mini', 'grok-2-latest'],
    },
    cerebras: {
      id: 'cerebras',
      name: 'Cerebras',
      format: 'openai',
      modelsUrl: 'https://api.cerebras.ai/v1/models',
      chatUrl: 'https://api.cerebras.ai/v1/chat/completions',
      prefixes: ['csk-'],
      preferredModels: ['llama3.3-70b', 'llama-3.3-70b', 'qwen-3-32b', 'llama3.1-8b'],
    },
    together: {
      id: 'together',
      name: 'Together AI',
      format: 'openai',
      modelsUrl: 'https://api.together.xyz/v1/models',
      chatUrl: 'https://api.together.xyz/v1/chat/completions',
      prefixes: ['tgp_v1_'],
      preferredModels: [
        'meta-llama/Llama-3.3-70B-Instruct-Turbo',
        'Qwen/Qwen2.5-72B-Instruct-Turbo',
      ],
    },
    fireworks: {
      id: 'fireworks',
      name: 'Fireworks AI',
      format: 'openai',
      modelsUrl: 'https://api.fireworks.ai/inference/v1/models',
      chatUrl: 'https://api.fireworks.ai/inference/v1/chat/completions',
      prefixes: ['fw_'],
      preferredModels: [
        'accounts/fireworks/models/llama-v3p3-70b-instruct',
        'accounts/fireworks/models/deepseek-v3',
      ],
    },
    huggingface: {
      id: 'huggingface',
      name: 'Hugging Face Router',
      format: 'openai',
      modelsUrl: 'https://router.huggingface.co/v1/models',
      chatUrl: 'https://router.huggingface.co/v1/chat/completions',
      prefixes: ['hf_'],
      preferredModels: ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen2.5-72B-Instruct'],
    },
    nvidia: {
      id: 'nvidia',
      name: 'NVIDIA NIM',
      format: 'openai',
      modelsUrl: 'https://integrate.api.nvidia.com/v1/models',
      chatUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
      prefixes: ['nvapi-'],
      preferredModels: ['meta/llama-3.3-70b-instruct'],
    },
    custom: {
      id: 'custom',
      name: 'Custom OpenAI-Compatible',
      format: 'openai',
      modelsUrl: '',
      chatUrl: '',
      prefixes: [],
      preferredModels: [],
    },
  };

  const LIVE_MODELS_CACHE = new Map();
  let ephemeralCryptoKeyPromise = null;

  function detectProviderFromKey(rawKey) {
    const key = String(rawKey || '').trim();
    if (!key) return { providerId: '', confidence: 'none', name: '' };

    const rules = [
      ['sk-or-v1-', 'openrouter', 'high'],
      ['sk-or-', 'openrouter', 'high'],
      ['sk-ant-', 'anthropic', 'high'],
      ['sk-proj-', 'openai', 'high'],
      ['sk-svcacct-', 'openai', 'high'],
      ['tgp_v1_', 'together', 'high'],
      ['nvapi-', 'nvidia', 'high'],
      ['AIza', 'gemini', 'high'],
      ['gsk_', 'groq', 'high'],
      ['xai-', 'xai', 'high'],
      ['csk-', 'cerebras', 'high'],
      ['fw_', 'fireworks', 'high'],
      ['hf_', 'huggingface', 'high'],
      ['sk-', 'openai', 'ambiguous'],
    ];

    for (const [prefix, providerId, confidence] of rules) {
      if (key.startsWith(prefix)) {
        return {
          providerId,
          confidence,
          name: AI_PROVIDERS[providerId]?.name || providerId,
        };
      }
    }

    return { providerId: '', confidence: 'unknown', name: '' };
  }

  function resolveProviderId(providerSetting, apiKey) {
    const chosen = String(providerSetting || 'auto').trim();
    if (chosen && chosen !== 'auto' && AI_PROVIDERS[chosen]) return chosen;
    const detected = detectProviderFromKey(apiKey);
    return detected.providerId || 'openai';
  }

  function maskKeyPreview(rawKey) {
    const clean = String(rawKey || '').trim();
    if (!clean) return '';
    if (clean.length <= 10) return `${clean.slice(0, 2)}••••${clean.slice(-2)}`;
    const prefixLen = clean.startsWith('sk-or-v1-') ? 9 : clean.startsWith('sk-ant-') ? 7 : 5;
    return `${clean.slice(0, prefixLen)}••••••${clean.slice(-4)}`;
  }

  function bufToB64(bytes) {
    let bin = '';
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function getEphemeralCryptoKey() {
    if (!global.crypto?.subtle) return null;
    if (!ephemeralCryptoKeyPromise) {
      ephemeralCryptoKeyPromise = (async () => {
        const storedSecret = sessionStorage.getItem('tp_ephem_wrap_v1');
        if (storedSecret) {
          return global.crypto.subtle.importKey('raw', b64ToBytes(storedSecret), 'AES-GCM', false, ['encrypt', 'decrypt']);
        }
        const raw = new Uint8Array(32);
        global.crypto.getRandomValues(raw);
        sessionStorage.setItem('tp_ephem_wrap_v1', bufToB64(raw));
        return global.crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
      })();
    }
    return ephemeralCryptoKeyPromise;
  }

  async function saveEphemeralAiConfig(configObj) {
    if (!configObj || !configObj.apiKey) {
      clearEphemeralAiConfig();
      return;
    }
    const payload = JSON.stringify({
      provider: configObj.provider || 'auto',
      model: configObj.model || '',
      baseUrl: configObj.baseUrl || '',
      apiKey: configObj.apiKey,
      apiKeyMasked: maskKeyPreview(configObj.apiKey),
    });

    try {
      const cryptoKey = await getEphemeralCryptoKey();
      if (cryptoKey) {
        const iv = new Uint8Array(12);
        global.crypto.getRandomValues(iv);
        const enc = new TextEncoder().encode(payload);
        const cipher = await global.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, enc);
        sessionStorage.setItem(
          EPHEMERAL_STORAGE_KEY,
          JSON.stringify({ v: 'gcm1', iv: bufToB64(iv), data: bufToB64(cipher) })
        );
        return;
      }
    } catch {
      // Non-HTTPS WebCrypto unavailable fallback
    }
    sessionStorage.setItem(EPHEMERAL_STORAGE_KEY, JSON.stringify({ v: 'b64', data: btoa(unescape(encodeURIComponent(payload))) }));
  }

  async function loadEphemeralAiConfig() {
    try {
      const raw = sessionStorage.getItem(EPHEMERAL_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.v === 'gcm1') {
        const cryptoKey = await getEphemeralCryptoKey();
        if (!cryptoKey) return null;
        const plainBuf = await global.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: b64ToBytes(parsed.iv) },
          cryptoKey,
          b64ToBytes(parsed.data)
        );
        return JSON.parse(new TextDecoder().decode(plainBuf));
      }
      if (parsed?.v === 'b64' && parsed.data) {
        return JSON.parse(decodeURIComponent(escape(atob(parsed.data))));
      }
    } catch {
      return null;
    }
    return null;
  }

  function clearEphemeralAiConfig() {
    try {
      sessionStorage.removeItem(EPHEMERAL_STORAGE_KEY);
      sessionStorage.removeItem('tp_ephem_wrap_v1');
      ephemeralCryptoKeyPromise = null;
    } catch {
      // Ignore storage access restrictions
    }
  }

  function isNonChatModelId(modelId) {
    return /(whisper|tts|dall-e|sora|veo|lyria|omni|imagen|embed|moderation|guard|nano-banana|aqa|bison|gecko|audio|speech|realtime|transcribe|robotics|computer-use)/i.test(
      modelId
    );
  }

  function rankModelsForProvider(providerId, liveIds) {
    const prefs = AI_PROVIDERS[providerId]?.preferredModels || [];
    const cleaned = Array.from(new Set(liveIds.map((m) => String(m || '').trim()).filter(Boolean))).filter(
      (id) => !isNonChatModelId(id)
    );
    const list = cleaned.length ? cleaned : liveIds.slice(0, 20);

    return list.sort((a, b) => {
      const idxA = prefs.findIndex((p) => a === p || a.startsWith(p));
      const idxB = prefs.findIndex((p) => b === p || b.startsWith(p));
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      if (providerId === 'openai') {
        const score = (id) => (id.startsWith('gpt-') ? 0 : id.startsWith('o') ? 1 : 2);
        const diff = score(a) - score(b);
        if (diff !== 0) return diff;
      }
      return a.localeCompare(b);
    });
  }

  function getUrlsForProvider(providerId, customBaseUrl) {
    if (providerId === 'custom') {
      const cleanBase = String(customBaseUrl || '').trim().replace(/\/+$/, '');
      if (!cleanBase) return { modelsUrl: '', chatUrl: '' };
      return {
        modelsUrl: `${cleanBase}/models`,
        chatUrl: cleanBase.endsWith('/chat/completions') ? cleanBase : `${cleanBase}/chat/completions`,
      };
    }
    const spec = AI_PROVIDERS[providerId] || AI_PROVIDERS.openai;
    return { modelsUrl: spec.modelsUrl, chatUrl: spec.chatUrl };
  }

  async function fetchLiveModelsForProvider(providerId, apiKey, customBaseUrl = '') {
    const key = String(apiKey || '').trim();
    if (!key) return { ok: false, models: [], error: 'Please enter an API key first.' };

    const resolvedId = resolveProviderId(providerId, key);
    const cacheKey = `${resolvedId}:${key.slice(0, 12)}:${key.slice(-4)}:${customBaseUrl}`;
    if (LIVE_MODELS_CACHE.has(cacheKey)) {
      return { ok: true, providerId: resolvedId, models: LIVE_MODELS_CACHE.get(cacheKey), cached: true };
    }

    const { modelsUrl } = getUrlsForProvider(resolvedId, customBaseUrl);
    if (!modelsUrl) {
      return { ok: false, providerId: resolvedId, models: [], error: 'Please enter a valid Custom Base URL.' };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    try {
      let resp;
      if (resolvedId === 'gemini') {
        resp = await fetch(`${modelsUrl}?key=${encodeURIComponent(key)}`, { signal: controller.signal });
      } else if (resolvedId === 'anthropic') {
        resp = await fetch(modelsUrl, {
          headers: {
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          signal: controller.signal,
        });
      } else {
        resp = await fetch(modelsUrl, {
          headers: { Authorization: `Bearer ${key}` },
          signal: controller.signal,
        });
      }
      clearTimeout(timer);

      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        const authFailed = resp.status === 401 || resp.status === 403;
        return {
          ok: false,
          providerId: resolvedId,
          authFailed,
          models: AI_PROVIDERS[resolvedId]?.preferredModels || [],
          error: authFailed
            ? `Authentication failed (HTTP ${resp.status}) for ${AI_PROVIDERS[resolvedId]?.name}. Check your key or select the matching AI Provider.`
            : `HTTP ${resp.status}: ${errBody.slice(0, 140)}`,
        };
      }

      const data = await resp.json();
      let rawIds = [];
      if (resolvedId === 'gemini') {
        rawIds = (Array.isArray(data?.models) ? data.models : [])
          .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
          .map((m) => String(m.name || '').replace(/^models\//, ''));
      } else if (Array.isArray(data?.data)) {
        rawIds = data.data.map((m) => m.id).filter(Boolean);
      } else if (Array.isArray(data?.models)) {
        rawIds = data.models.map((m) => m.id || m.name).filter(Boolean);
      } else if (Array.isArray(data)) {
        rawIds = data.map((m) => m.id || m.name).filter(Boolean);
      }

      const ranked = rankModelsForProvider(resolvedId, rawIds);
      if (ranked.length) {
        LIVE_MODELS_CACHE.set(cacheKey, ranked);
      }
      return {
        ok: true,
        providerId: resolvedId,
        models: ranked.length ? ranked : AI_PROVIDERS[resolvedId]?.preferredModels || [],
      };
    } catch (err) {
      clearTimeout(timer);
      return {
        ok: false,
        providerId: resolvedId,
        corsBlocked: true,
        models: AI_PROVIDERS[resolvedId]?.preferredModels || [],
        error:
          err?.name === 'AbortError'
            ? 'Timed out connecting directly to AI provider.'
            : `${AI_PROVIDERS[resolvedId]?.name || resolvedId} blocked direct browser CORS or network failed. (Tip: Groq, Google Gemini, OpenRouter, or Anthropic work reliably directly from the browser.)`,
      };
    }
  }

  function tryParseBalancedPrefix(src) {
    const start = src.indexOf('{');
    if (start === -1) return null;
    const text = src.slice(start);
    const stack = [];
    let inString = false;
    let escaped = false;
    let lastSafeCommaIdx = -1;

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === '{' || ch === '[') {
        stack.push(ch);
      } else if (ch === '}' || ch === ']') {
        stack.pop();
        if (stack.length === 0) {
          try {
            return JSON.parse(text.slice(0, i + 1));
          } catch {
            return null;
          }
        }
      } else if (ch === ',' && !inString) {
        lastSafeCommaIdx = i;
      }
    }

    // Attempt recovery when JSON was truncated mid-stream
    const candidates = [text];
    if (lastSafeCommaIdx > 0) candidates.unshift(text.slice(0, lastSafeCommaIdx));

    for (const rawCand of candidates) {
      let cand = rawCand.trim().replace(/,\s*$/, '');
      let cInStr = false;
      let cEsc = false;
      const cStack = [];
      for (let i = 0; i < cand.length; i += 1) {
        const ch = cand[i];
        if (cInStr) {
          if (cEsc) cEsc = false;
          else if (ch === '\\') cEsc = true;
          else if (ch === '"') cInStr = false;
          continue;
        }
        if (ch === '"') cInStr = true;
        else if (ch === '{' || ch === '[') cStack.push(ch);
        else if (ch === '}' || ch === ']') cStack.pop();
      }
      if (cInStr) {
        cand = cand.replace(/\\$/, '') + '"';
      }
      // Drop dangling partial key without colon+value like `"days"` or `"key":`
      cand = cand.replace(/,\s*"[^"]*"\s*:\s*$/, '').replace(/,\s*"[^"]*"\s*$/, '');
      let suffix = '';
      for (let i = cStack.length - 1; i >= 0; i -= 1) {
        suffix += cStack[i] === '{' ? '}' : ']';
      }
      try {
        const obj = JSON.parse(cand + suffix);
        if (obj && typeof obj === 'object') return obj;
      } catch {
        // Try next recovery candidate
      }
    }
    return null;
  }

  function extractPartialFieldsFromRawJson(text) {
    const clean = String(text || '').trim();
    if (!clean.startsWith('{') && !/"reply"\s*:/.test(clean)) return null;

    const matchStrField = (key) => {
      const m = clean.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)(?:"|$)`));
      if (!m) return '';
      try {
        return JSON.parse(`"${m[1].replace(/\\$/, '')}"`);
      } catch {
        return m[1].replace(/\\n/g, ' ').replace(/\\"/g, '"');
      }
    };
    const matchNumField = (key) => {
      const m = clean.match(new RegExp(`"${key}"\\s*:\\s*(-?\\d+(?:\\.\\d+)?)`));
      return m ? Number(m[1]) : null;
    };
    const extractCityBlock = (blockName) => {
      const blockMatch = clean.match(new RegExp(`"${blockName}"\\s*:\\s*\\{([^}]*)\\}?`));
      if (!blockMatch) return null;
      const inner = blockMatch[1];
      const nameM = inner.match(/"name"\s*:\s*"([^"]+)"/);
      if (!nameM) return null;
      const latM = inner.match(/"lat"\s*:\s*(-?\d+(?:\.\d+)?)/);
      const lonM = inner.match(/"lon"\s*:\s*(-?\d+(?:\.\d+)?)/);
      return {
        name: nameM[1],
        lat: latM ? Number(latM[1]) : undefined,
        lon: lonM ? Number(lonM[1]) : undefined,
      };
    };

    const reply = matchStrField('reply');
    const fromCity = extractCityBlock('from');
    const toCity = extractCityBlock('to');
    if (!reply && !toCity) return null;

    const days = matchNumField('days');
    const travelers = matchNumField('travelers');
    const estimatedTotal = matchNumField('estimatedTotal');
    const budgetCap = matchNumField('budgetCap');
    const activeMode = matchStrField('activeMode');
    const tag = matchStrField('tag');
    const summary = matchStrField('summary');
    const terrainPreset = matchStrField('terrainPreset');
    const landmarkType = matchStrField('landmarkType');
    const landmarkLabel = matchStrField('landmarkLabel');

    const itItems = [];
    const itStart = clean.indexOf('"itinerary"');
    if (itStart !== -1) {
      const itSlice = clean.slice(itStart);
      const itemRe = /\{\s*"d"\s*:\s*"([^"]*)"\s*,\s*"t"\s*:\s*"([^"]*)"\s*,\s*"desc"\s*:\s*"((?:[^"\\]|\\.)*)"\s*\}/g;
      let im;
      while ((im = itemRe.exec(itSlice)) !== null) {
        itItems.push({ d: im[1], t: im[2], desc: im[3].replace(/\\"/g, '"') });
      }
    }

    const trip = fromCity && toCity ? {
      from: fromCity,
      to: toCity,
      days: days || undefined,
      travelers: travelers || undefined,
      estimatedTotal: estimatedTotal || undefined,
      budgetCap: budgetCap || undefined,
      activeMode: activeMode || undefined,
      tag: tag || undefined,
      summary: summary || undefined,
      terrainPreset: terrainPreset || undefined,
      landmarkType: landmarkType || undefined,
      landmarkLabel: landmarkLabel || undefined,
      itinerary: itItems.length ? itItems : undefined,
    } : null;

    return {
      reply: reply || (trip ? `Prepared your ${trip.from.name} to ${trip.to.name} plan and updated the Home planner.` : ''),
      isTripPlan: Boolean(trip),
      trip,
    };
  }

  function extractJsonObject(rawText) {
    const cleaned = String(rawText || '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first !== -1 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch {
        // Fall through to balanced prefix / partial recovery
      }
    }
    return tryParseBalancedPrefix(cleaned) || extractPartialFieldsFromRawJson(cleaned);
  }

  async function invokeSingleModel({ providerId, apiKey, model, customBaseUrl, systemPrompt, history, userPrompt }) {
    const spec = AI_PROVIDERS[providerId] || AI_PROVIDERS.openai;
    const { chatUrl } = getUrlsForProvider(providerId, customBaseUrl);
    if (!chatUrl) {
      throw Object.assign(new Error('Missing Custom Endpoint URL.'), { status: 400 });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 24000);

    try {
      if (providerId === 'gemini') {
        const contents = [];
        for (const h of history || []) {
          if (h?.content) {
            contents.push({
              role: h.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: String(h.content).slice(0, 700) }],
            });
          }
        }
        contents.push({ role: 'user', parts: [{ text: userPrompt }] });

        const url = `${chatUrl}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 6000,
              responseMimeType: 'application/json',
            },
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!resp.ok) {
          const msg = await resp.text().catch(() => '');
          throw Object.assign(new Error(msg || `Gemini HTTP ${resp.status}`), { status: resp.status });
        }
        const json = await resp.json();
        const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        return text;
      }

      if (providerId === 'anthropic') {
        const messages = [];
        for (const h of history || []) {
          if (h?.content) {
            messages.push({
              role: h.role === 'assistant' ? 'assistant' : 'user',
              content: String(h.content).slice(0, 700),
            });
          }
        }
        messages.push({ role: 'user', content: userPrompt });

        const resp = await fetch(chatUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model,
            max_tokens: 5000,
            temperature: 0.4,
            system: systemPrompt,
            messages,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!resp.ok) {
          const msg = await resp.text().catch(() => '');
          throw Object.assign(new Error(msg || `Anthropic HTTP ${resp.status}`), { status: resp.status });
        }
        const json = await resp.json();
        return json?.content?.map((c) => c.text || '').join('') || '';
      }

      // OpenAI-compatible providers (Groq, OpenRouter, OpenAI, DeepSeek, Mistral, xAI, Cerebras, etc.)
      const messages = [{ role: 'system', content: systemPrompt }];
      for (const h of history || []) {
        if (h?.content) {
          messages.push({
            role: h.role === 'assistant' ? 'assistant' : 'user',
            content: String(h.content).slice(0, 700),
          });
        }
      }
      messages.push({ role: 'user', content: userPrompt });

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      };
      if (providerId === 'openrouter') {
        headers['HTTP-Referer'] = global.location?.origin || 'http://localhost:3000';
        headers['X-Title'] = 'TripPlanner 3D';
      }

      const resp = await fetch(chatUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 6000,
          messages,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) {
        const msg = await resp.text().catch(() => '');
        throw Object.assign(new Error(msg || `${spec.name} HTTP ${resp.status}`), { status: resp.status });
      }
      const json = await resp.json();
      return json?.choices?.[0]?.message?.content || '';
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  function formatAgentPreferencesBlock(agentPreferences) {
    if (!agentPreferences || typeof agentPreferences !== 'object') return '';
    const modes = Array.isArray(agentPreferences.transportModes) && agentPreferences.transportModes.length
      ? agentPreferences.transportModes.join(', ')
      : 'Train, Flight';
    const stays = Array.isArray(agentPreferences.stayTypes) && agentPreferences.stayTypes.length
      ? agentPreferences.stayTypes.join(', ')
      : 'Hotel, Homestay';
    const interests = Array.isArray(agentPreferences.interests) && agentPreferences.interests.length
      ? agentPreferences.interests.join(', ')
      : 'Nature, Adventure, Food';
    return `\nSaved User AI Agent Preferences (STRICTLY tailor routes, hotels, and itinerary to match):
- Preferred Transport Modes: ${modes}
- Optimization Priority: ${agentPreferences.priority || 'Cheapest'}
- Minimum Hotel Rating: ${agentPreferences.hotelMinStars || '3 Star & above'}
- Hotel Proximity: ${agentPreferences.nearCityCenter !== false ? 'Prefer stays near city center (within 3 km)' : 'Any city neighborhood'}
- Preferred Stay Types: ${stays}
- Daily Itinerary Pace: ${agentPreferences.pace || 'Balanced'} (${agentPreferences.pace === 'Relaxed' ? '2-3 spots/day' : agentPreferences.pace === 'Packed' ? '6+ spots/day' : '4-5 spots/day'})
- Traveler Interests: ${interests}`;
  }

  function buildTripSystemPrompt(agentPreferences) {
    return `You are TripPlanner 3D's Multi-Agent AI Assistant. ALWAYS respond strictly in clean natural English (even if the user writes in Hinglish or another language, keep every word inside JSON fields in clean English).
Respond ONLY with a single raw JSON object (no markdown fences) matching this exact schema:
{
  "reply": "Concise helpful answer (2-4 sentences) addressing the user's request.",
  "isTripPlan": true or false,
  "trip": {
    "from": { "name": "Origin City Name", "lat": number, "lon": number },
    "to": { "name": "Destination City Name", "lat": number, "lon": number },
    "days": integer (1-30),
    "travelers": integer (1-999),
    "budgetCap": integer (INR),
    "estimatedTotal": integer (realistic total INR for all travelers),
    "costBreakdown": {
      "transport": integer (intercity train/flight/bus total for all travelers),
      "stay": integer (hotels total for all travelers),
      "food": integer (meals/cafes/street food total for all travelers),
      "localTransit": integer (local cabs/auto/metro transfers total),
      "sightseeing": integer (entry tickets/tours/activities total),
      "shopping": integer (recommended realistic shopping & souvenirs budget for all travelers),
      "misc": integer (small tips/snacks/emergency buffer for all travelers)
    },
    "tag": "Short 2-4 word vibe tag",
    "summary": "1 sentence overview",
    "terrainPreset": "alpine" | "coastal" | "desert" | "canyon",
    "landmarkType": "temple" | "eiffel" | "london" | "skyline" | "palace" | "coastal" | "alpine" | "waterfall" | "desert" | "jungle" | "monument" | "lake" | "hilltown" | "riverfront" | "plain",
    "landmarkLabel": "Short 2-4 word landmark label",
    "activeMode": "hybrid" | "train" | "bus" | "flight" | "car",
    "hybridRoute": {
      "recommended": true or false,
      "summary": "e.g. Train to New Delhi + Volvo AC Bus to Nainital",
      "totalDuration": "e.g. 19h 15m",
      "totalCostPerPerson": integer,
      "legs": [
        {
          "from": "Origin City",
          "to": "Transit Hub or Destination",
          "fromLat": number,
          "fromLon": number,
          "toLat": number,
          "toLon": number,
          "mode": "train" | "bus" | "flight" | "car",
          "duration": "e.g. 12h 15m",
          "priceRange": "e.g. ₹550 – ₹1,450",
          "numericPerPerson": integer,
          "note": "Real express train, Volvo coach, flight, or cab connection"
        }
      ]
    },
    "transport": {
      "train": { "available": boolean, "duration": "e.g. 1h 20m or No Direct Train", "priceRange": "₹140 – ₹450", "bestOption": "Real train line", "numericPerPerson": integer },
      "flight": { "available": boolean, "duration": "e.g. 1h 40m or No Direct Flight", "priceRange": "₹4,200 – ₹6,500 or Use Train/Bus", "bestOption": "Airline / airport tip", "numericPerPerson": integer },
      "bus": { "available": boolean, "duration": "e.g. 1h 30m", "priceRange": "₹110 – ₹280", "bestOption": "Bus service", "numericPerPerson": integer }
    },
    "hotels": [
      { "name": "Hotel Name", "tier": "Budget"|"Mid-Range"|"Premium", "area": "Area", "rating": "4.4", "pricePerNight": integer, "highlight": "Key perk" }
    ],
    "places": [
      { "name": "Attraction", "category": "Category", "bestTime": "Best time", "tip": "Practical tip" }
    ],
    "itinerary": [
      { "d": "Day 1", "t": "Short day title", "desc": "Concrete plan for that day" }
    ]
  }
}
Rules:
- Always provide accurate lat/lon for From, Transit Hub(s), and To cities so the 3D globe plots every leg and hub accurately.
- ALWAYS generate EXACTLY "days" items in the "itinerary" array (Day 1 through Day N matching the trip length — NEVER truncate or cap at 5 days even for 7-30 day trips).
- Whenever there is NO direct train/flight OR a multi-modal journey is smarter (e.g. Indore → Nainital via New Delhi / Kathgodam; Indore → Manali via Delhi / Chandigarh; Mumbai → Leh via Delhi; Pune → Kedarnath via Haridwar), set "activeMode": "hybrid", "hybridRoute.recommended": true, and provide 2 realistic connected legs in "hybridRoute.legs".
- When the user specifies a preferred mode in their prompt (e.g. "by bus", "bus se", "train se", "by flight"), honor that exact mode in "activeMode" ("bus" / "train" / "flight" / "car").
- If origin and destination are <220 km apart, set flight.available to false and recommend "bus" or "train" instead of "flight".
- Keep each "reply" concise (2-3 crisp sentences) and each itinerary day description to 1-2 brief sentences so JSON fits comfortably in one response.
- Match landmarkType accurately to what the destination is known for.${formatAgentPreferencesBlock(agentPreferences)}`;
  }

  async function fetchWeatherDirectlyInBrowser(lat, lon, cityName) {
    try {
      const resp = await fetch(`/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&city=${encodeURIComponent(cityName)}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data?.weather) return data.weather;
      }
    } catch {
      // Ignore weather failure cleanly
    }
    return null;
  }

  async function planTripWithBrowserAi({ userConfig, prompt, fromName, toName, days, travelers, budgetCap, history, weather, agentPreferences }) {
    const apiKey = String(userConfig?.apiKey || '').trim();
    if (!apiKey) {
      return { ok: false, missingKey: true, error: 'Personal AI API key is required.' };
    }

    const providerId = resolveProviderId(userConfig.provider, apiKey);
    const providerName = AI_PROVIDERS[providerId]?.name || providerId;
    const baseUrl = userConfig.baseUrl || '';
    const customModel = String(userConfig.model || '').trim();

    let liveModels = [];
    const liveCheck = await fetchLiveModelsForProvider(providerId, apiKey, baseUrl);
    if (liveCheck.authFailed) {
      return { ok: false, authFailed: true, providerId, error: liveCheck.error };
    }
    if (liveCheck.ok && Array.isArray(liveCheck.models) && liveCheck.models.length) {
      liveModels = liveCheck.models;
    }

    const candidates = Array.from(
      new Set([customModel, ...liveModels, ...(AI_PROVIDERS[providerId]?.preferredModels || [])].filter(Boolean))
    );
    if (!candidates.length) {
      return {
        ok: false,
        providerId,
        error: `No active chat models available for ${providerName}. Check your provider or Base URL in Profile Settings.`,
      };
    }

    const weatherLine = weather
      ? `Live weather at ${toName || 'destination'}: ${weather.tempC}°C (${weather.condition}), Humidity ${weather.humidity}%.`
      : '';
    const budgetPhrase = budgetCap
      ? `Budget=₹${budgetCap}`
      : 'No fixed budget limit — suggest balanced pricing across Budget, Standard, and Comfort options';
    const prefSummary = agentPreferences
      ? ` Preferences: Priority=${agentPreferences.priority || 'Cheapest'}, Modes=${(agentPreferences.transportModes || []).join('/') || 'Any'}, Stay=${agentPreferences.hotelMinStars || '3 Star+'}/${(agentPreferences.stayTypes || []).join('/') || 'Hotel'}, Pace=${agentPreferences.pace || 'Balanced'}, Interests=${(agentPreferences.interests || []).join(', ') || 'General'}.`
      : '';
    const userPrompt = prompt
      ? `User prompt: "${prompt}"\nCurrent UI context: From=${fromName || 'Indore'}, To=${toName || 'Ujjain'}, Days=${days}, Travelers=${travelers}, ${budgetPhrase}. ${weatherLine}${prefSummary} If the user names specific cities in their prompt, plan for those cities.`
      : `Plan a complete trip from "${fromName || 'Indore'}" to "${toName || 'Ujjain'}" for ${days} days, ${travelers} travelers (${budgetPhrase}). ${weatherLine}${prefSummary}`;

    const systemPrompt = buildTripSystemPrompt(agentPreferences);
    let lastErr = null;

    for (const model of candidates.slice(0, 4)) {
      try {
        const rawText = await invokeSingleModel({
          providerId,
          apiKey,
          model,
          customBaseUrl: baseUrl,
          systemPrompt,
          history,
          userPrompt,
        });

        const parsed = extractJsonObject(rawText);
        if (parsed && typeof parsed.reply === 'string') {
          if (parsed.isTripPlan && parsed.trip?.to) {
            const tLat = Number(parsed.trip.to.lat);
            const tLon = Number(parsed.trip.to.lon);
            if (!Number.isNaN(tLat) && !Number.isNaN(tLon)) {
              parsed.trip.weather = await fetchWeatherDirectlyInBrowser(tLat, tLon, parsed.trip.to.name || toName);
            }
          }
          return {
            ok: true,
            source: 'browser-ai',
            providerId,
            providerName,
            model,
            isTripPlan: Boolean(parsed.isTripPlan && parsed.trip),
            reply: parsed.reply,
            trip: parsed.trip || null,
          };
        }

        if (rawText && rawText.trim()) {
          const stripped = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
          const looksLikeRawJson = stripped.startsWith('{') || /"isTripPlan"\s*:/.test(stripped) || /"trip"\s*:/.test(stripped);
          const safeReply = looksLikeRawJson
            ? extractPartialFieldsFromRawJson(stripped)?.reply || 'Prepared your route summary — check your Home planner or click See Full Plan.'
            : stripped.slice(0, 1200);
          return {
            ok: true,
            source: 'browser-ai',
            providerId,
            providerName,
            model,
            isTripPlan: false,
            reply: safeReply,
            trip: null,
          };
        }
      } catch (err) {
        lastErr = err;
        const msg = String(err?.message || '').toLowerCase();
        if (err?.status === 401 || err?.status === 403) {
          return {
            ok: false,
            authFailed: true,
            providerId,
            error: `${providerName} rejected your API key (HTTP ${err.status}). Please verify it inside Profile Settings.`,
          };
        }
        const retryableModelErr =
          err?.status === 404 ||
          err?.status === 400 ||
          err?.status === 429 ||
          /(model|not found|decommissioned|not exist|unsupported|overloaded)/.test(msg);
        if (retryableModelErr) continue;
        break;
      }
    }

    const isNetwork = lastErr instanceof TypeError || /failed to fetch|network|cors/i.test(String(lastErr?.message || ''));
    return {
      ok: false,
      providerId,
      corsBlocked: isNetwork,
      error: isNetwork
        ? `${providerName} blocked direct browser CORS or could not be reached. Providers like Google Gemini, Groq, OpenRouter, and Anthropic work cleanly directly from your browser.`
        : `${providerName} could not answer (${String(lastErr?.message || 'Request failed').slice(0, 160)}). Try verifying your key or switching models in Profile Settings.`,
    };
  }

  global.TripPlannerAI = {
    AI_PROVIDERS,
    detectProviderFromKey,
    resolveProviderId,
    maskKeyPreview,
    saveEphemeralAiConfig,
    loadEphemeralAiConfig,
    clearEphemeralAiConfig,
    fetchLiveModelsForProvider,
    planTripWithBrowserAi,
  };
})(window);
