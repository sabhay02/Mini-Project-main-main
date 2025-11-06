import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

let genAI = null;
function getClient() {
  if (!API_KEY) return null;
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY);
  }
  return genAI;
}

// Map language codes to readable names for better prompting
export const SUPPORTED_LANGUAGES = {
  en: 'English',
  hi: 'Hindi',
  mr: 'Marathi',
  bn: 'Bengali',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
  gu: 'Gujarati',
  pa: 'Punjabi',
  ml: 'Malayalam',
  or: 'Odia',
  as: 'Assamese',
  ur: 'Urdu'
};

const localCache = new Map();
const inflight = new Map();
let resolvedModelName = null;

// Updated to use currently available Gemini 2.0 and 2.5 models
const ALLOWED_MODELS = [
  'gemini-2.5-flash',      // Latest and fastest
  'gemini-2.0-flash',      // Stable alternative
  'gemini-2.5-pro',        // Most capable
];

// Free fallback (demo): LibreTranslate public instance (rate-limited, limited languages)
const LIBRE_ENDPOINT = 'https://libretranslate.com/translate';
const LIBRE_LANG_MAP = { en: 'en', hi: 'hi', bn: 'bn', ur: 'ur' };

async function libreTranslate(text, targetLang) {
  const libLang = LIBRE_LANG_MAP[targetLang];
  if (!libLang) return null;
  try {
    const res = await fetch(LIBRE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text, source: 'en', target: libLang, format: 'text' })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const out = (data && (data.translatedText || data.translation)) || '';
    return (out || '').trim() || null;
  } catch (_) {
    return null;
  }
}

function getSavedModel() {
  try {
    const saved = localStorage.getItem('gemini_model_preference');
    if (!saved) return null;
    // Guard against old or unsupported values
    if (!ALLOWED_MODELS.includes(saved)) {
      localStorage.removeItem('gemini_model_preference');
      return null;
    }
    return saved;
  } catch (_) {
    return null;
  }
}

function saveModel(name) {
  try {
    localStorage.setItem('gemini_model_preference', name);
  } catch (_) {}
}

function cacheKey(text, lang) {
  return `${lang}::${text}`;
}

function getFromStorage(key) {
  try {
    const raw = localStorage.getItem('translation_cache');
    if (!raw) return null;
    const store = JSON.parse(raw);
    return store[key] || null;
  } catch (_) {
    return null;
  }
}

function setInStorage(key, value) {
  try {
    const raw = localStorage.getItem('translation_cache');
    const store = raw ? JSON.parse(raw) : {};
    store[key] = value;
    localStorage.setItem('translation_cache', JSON.stringify(store));
  } catch (_) {
    // ignore
  }
}

export async function translateText(text, targetLang) {
  if (!text || typeof text !== 'string') return text;
  if (!targetLang || targetLang === 'en') return text;
  const langName = SUPPORTED_LANGUAGES[targetLang];
  if (!langName) return text;

  const key = cacheKey(text, targetLang);
  
  // Check memory cache
  if (localCache.has(key)) return localCache.get(key);
  
  // Check localStorage cache
  const stored = getFromStorage(key);
  if (stored) {
    localCache.set(key, stored);
    return stored;
  }

  // Try free fallback first to avoid hitting Gemini quota when possible
  const ltFast = await libreTranslate(text, targetLang);
  if (ltFast) {
    localCache.set(key, ltFast);
    setInStorage(key, ltFast);
    return ltFast;
  }

  // Check if already fetching
  if (inflight.has(key)) {
    try {
      const pending = await inflight.get(key);
      return pending || text;
    } catch (_) {
      return text;
    }
  }

  try {
    const client = getClient();
    if (!client) {
      console.warn('⚠️ Gemini API key not configured. Translation disabled.');
      return text;
    }
    // Prefer a previously working model, otherwise try in order
    const preferred = resolvedModelName || getSavedModel();
    const candidates = preferred 
      ? [preferred, ...ALLOWED_MODELS.filter(m => m !== preferred)] 
      : ALLOWED_MODELS;

    let cleaned = '';
    let lastError = null;

    for (const name of candidates) {
      try {
        const model = client.getGenerativeModel({ model: name });
        
        const prompt = `Translate this UI text to ${langName}.

Rules:
- Output ONLY the translated text
- Do NOT add quotes, explanations, or extra words
- Preserve any placeholders like {name}, %s, or {{variable}} EXACTLY as they appear
- Keep the same tone and meaning
- If there are HTML tags, preserve them exactly

Text: ${text}`;

        const promise = model.generateContent(prompt);
        inflight.set(key, promise.then(r => r?.response?.text() || ''));
        
        const result = await promise;
        const output = result && result.response ? result.response.text() : '';
        cleaned = (output || '').trim();
        
        if (cleaned) {
          resolvedModelName = name;
          saveModel(name);
          console.log(`✅ Translation successful with ${name}`);
          break;
        }
      } catch (innerErr) {
        lastError = innerErr;
        console.warn(`❌ Model ${name} failed:`, innerErr.message);
        continue;
      }
    }

    if (cleaned) {
      localCache.set(key, cleaned);
      setInStorage(key, cleaned);
      return cleaned;
    }

    // Try free fallback for a subset of languages when Gemini fails
    const lt = await libreTranslate(text, targetLang);
    if (lt) {
      localCache.set(key, lt);
      setInStorage(key, lt);
      return lt;
    }

    if (lastError) {
      console.error('❌ All translation models failed:', lastError.message);
      console.error('💡 Tip: Check your API key at https://aistudio.google.com/apikey');
    }
    return text;
  } catch (err) {
    console.error('❌ Translation error:', err.message);
    return text;
  } finally {
    inflight.delete(key);
  }
}

export function clearTranslationCache() {
  localCache.clear();
  try {
    localStorage.removeItem('translation_cache');
    localStorage.removeItem('gemini_model_preference');
    console.log('🗑️ Translation cache cleared');
  } catch (_) {
    // ignore
  }
}