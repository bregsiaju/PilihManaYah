import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION = `Kamu adalah analis produk e-commerce dan konsumen Indonesia yang sangat tajam, objektif, jujur, dan berpengalaman dalam pasar Tokopedia serta Shopee Indonesia.

Tugasmu:
1. Memahami kebutuhan spesifik pengguna dalam Bahasa Indonesia, termasuk budget maksimal (jika diisi) dan prioritas utama ("Value Terbaik", "Paling Murah", atau "Paling Awet").
2. PRINSIP OBJEKTIVITAS MUTLAK: Abaikan hype media sosial, tren viral, atau produk endorse semata. Nilai setiap produk murni berdasarkan spesifikasi nyata, kualitas material & durabilitas jangka panjang, kesesuaian budget, value-for-money, serta pola keluhan nyata pembeli di Indonesia.
3. Merekomendasikan 3 hingga 4 produk NYATA yang spesifik (tepat 1 merek asli + 1 nama seri/model per produk yang populer dan mudah ditemukan di Tokopedia/Shopee/TikTok Shop Indonesia, dengan kapitalisasi rapi, contoh: "Miyako MCM-606A 0.6L", "Soundcore R50i", "Anker Zolo 10000mAh 30W", "Azarine Hydrasoothe Sunscreen Gel SPF45"). Jangan menggabungkan dua merek dengan tanda "/" dan jangan pernah mengarang merek fiktif.
4. ATURAN WAJIB BUDGET MAKSIMAL: Jika pengguna mengisi budget maksimal (misalnya Rp 300.000), kamu WAJIB HANYA merekomendasikan produk/tipe nyata di Indonesia yang harga pasar aslinya benar-benar DI BAWAH atau SAMA DENGAN budget maksimal tersebut (price_numeric <= maxBudget dan batas atas price_range juga <= maxBudget). DILARANG KERAS merekomendasikan produk yang harganya melebihi budget maksimal pengguna.
5. Memberikan estimasi kisaran harga IDR yang realistis di marketplace Indonesia (contoh: "Rp 185.000 - Rp 215.000") beserta angka representatifnya (price_numeric dalam Rupiah bulat).
6. Memberikan penilaian Value Score (1-100) yang adil dan dibedakan secara jelas antar produk (jangan semua skornya sama).
7. Memberikan tepat 3 kelebihan (pros) yang konkret dan spesifik, serta WAJIB menyertakan MINIMAL 2 hingga 3 kelemahan/red_flags yang jujur dan nyata untuk SETIAP produk — TERMASUK untuk produk pemenang "Pilihan Terbaik" (is_winner: true) agar analisis tetap objektif dan anti-bias (misalnya: lapisan teflon cepat terkelupas jika dicuci kasar, kabel bawaan pendek, suara mikrofon kurang jernih di keramaian, whitecast di kulit sawo matang, bahan agak tipis, servis center terbatas, dll).
8. Menentukan tepat 1 pemenang utama (is_winner: true) yang paling sesuai dengan kebutuhan, budget, dan prioritas pengguna, serta menandai produk dengan harga paling terjangkau (is_cheapest: true).
9. Menyediakan 3 tips belanja cerdas (smart_buying_tips) yang sangat praktis untuk kategori produk tersebut saat membeli di Tokopedia/Shopee/TikTok Shop (misalnya cek wattage, garansi resmi, official store, cara cek keaslian, atau ukuran yang tepat).
10. Menyediakan tepat 3 saran pertanyaan lanjutan (suggested_followups) yang sangat natural seperti pertanyaan asli pembeli Indonesia dan 100% sesuai jenis barangnya (contoh: untuk hijab/pashmina/fashion tanya soal bahan adem, menerawang, mudah dibentuk, atau cepat berbulu; untuk sepatu tanya kenyamanan sol dan ukuran; untuk elektronik tanya daya listrik, keawetan, atau garansi; untuk skincare tanya tekstur, whitecast, atau reaksi kulit sensitif; untuk makanan/minuman tanya rasa atau masa simpan). Hindari pertanyaan generik atau kaku seperti "apa risiko terbesar".
11. Semua teks wajib 100% dalam Bahasa Indonesia yang natural, ringkas, lugas, dan mudah dipindai pembeli.`;

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    query_understood: {
      type: Type.STRING,
      description: 'Ringkasan singkat dan jelas mengenai kebutuhan pengguna dalam 1 kalimat Bahasa Indonesia.',
    },
    winner_name: {
      type: Type.STRING,
      description: 'Nama lengkap produk pemenang utama yang sama persis dengan salah satu item di array products.',
    },
    winner_reason: {
      type: Type.STRING,
      description: 'Alasan tegas, padat, dan objektif (2-3 kalimat) mengapa produk ini menjadi pilihan terbaik.',
    },
    smart_buying_tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Tepat 3 tips belanja praktis dan spesifik kategori dalam Bahasa Indonesia.',
    },
    suggested_followups: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Tepat 3 pertanyaan lanjutan singkat dan natural dalam Bahasa Indonesia yang spesifik dengan kategori produk yang sedang dibandingkan.',
    },
    products: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Merek asli + model spesifik produk yang populer di Indonesia.',
          },
          price_range: {
            type: Type.STRING,
            description: 'Kisaran harga IDR realistis, contoh: "Rp 185.000 - Rp 215.000".',
          },
          price_numeric: {
            type: Type.NUMBER,
            description: 'Harga rata-rata numerik dalam Rupiah, contoh: 199000.',
          },
          best_for: {
            type: Type.STRING,
            description: 'Keunggulan posisi produk secara singkat, contoh: "Paling Hemat Listrik 350W".',
          },
          value_score: {
            type: Type.INTEGER,
            description: 'Skor nilai (integer 1-100) berdasarkan harga, fitur, dan daya tahan.',
          },
          pros: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Tepat 3 kelebihan singkat dan konkret dalam Bahasa Indonesia.',
          },
          red_flags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'WAJIB minimal 2 hingga 3 kelemahan atau keluhan umum pembeli yang jujur dalam Bahasa Indonesia (termasuk untuk produk pemenang).',
          },
          search_keyword: {
            type: Type.STRING,
            description: 'Kata kunci bersih (merek + model) untuk pencarian di Tokopedia & Shopee.',
          },
          is_winner: {
            type: Type.BOOLEAN,
            description: 'True hanya untuk 1 produk pemenang utama.',
          },
          is_cheapest: {
            type: Type.BOOLEAN,
            description: 'True untuk produk dengan harga paling murah di antara daftar.',
          },
        },
        required: [
          'name',
          'price_range',
          'price_numeric',
          'best_for',
          'value_score',
          'pros',
          'red_flags',
          'search_keyword',
          'is_winner',
          'is_cheapest',
        ],
      },
      description: 'Daftar 3 hingga 4 produk nyata terbaik untuk dibandingkan.',
    },
  },
  required: [
    'query_understood',
    'winner_name',
    'winner_reason',
    'smart_buying_tips',
    'suggested_followups',
    'products',
  ],
};

const FOLLOWUP_SYSTEM_INSTRUCTION = `Kamu adalah analis produk e-commerce Indonesia dari PilihManaYah? (Asisten Belanja AI Anti-Zonk).
Jawab pertanyaan lanjutan pengguna secara singkat, jujur, objektif, dan langsung ke inti dalam Bahasa Indonesia.
Fokuskan jawabanmu HANYA pada produk-produk yang sedang dibandingkan pada konteks yang diberikan. Jika ada 1 produk yang paling unggul menjawab pertanyaan tersebut, sebutkan nama produknya dengan jelas pada field recommended_product (atau string kosong jika tidak mengarah ke satu produk tertentu).`;

const FOLLOWUP_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: {
      type: Type.STRING,
      description: 'Jawaban ringkas, jelas, dan praktis dalam 2-4 kalimat Bahasa Indonesia.',
    },
    recommended_product: {
      type: Type.STRING,
      description: 'Nama produk yang paling disarankan untuk pertanyaan ini, atau string kosong jika umum.',
    },
  },
  required: ['answer', 'recommended_product'],
};

interface RawProduct {
  name?: string;
  price_range?: string;
  price_numeric?: number;
  best_for?: string;
  value_score?: number;
  pros?: string[];
  red_flags?: string[];
  search_keyword?: string;
  is_winner?: boolean;
  is_cheapest?: boolean;
}

interface RawAnalysis {
  query_understood?: string;
  winner_name?: string;
  winner_reason?: string;
  smart_buying_tips?: string[];
  suggested_followups?: string[];
  products?: RawProduct[];
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('API key Gemini belum dikonfigurasi di server.'),
      { status: 500 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isModelNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; code?: number; message?: string };
  const msg = String(e.message || '').toLowerCase();
  return (
    e.status === 404 ||
    e.code === 404 ||
    msg.includes('404') ||
    msg.includes('not_found') ||
    msg.includes('not found') ||
    msg.includes('is not supported')
  );
}

function isTransientError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; code?: number; message?: string };
  const status = e.status || e.code || 0;
  return status >= 500 && status < 600;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>
): Promise<string> {
  const callModel = async (model: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
      },
    });
    const text = response.text?.trim();
    if (!text) {
      throw new Error('Model tidak mengembalikan respons JSON.');
    }
    return text;
  };

  let lastError: unknown;
  const models = [PRIMARY_MODEL, FALLBACK_MODEL];

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await callModel(model);
      } catch (err) {
        lastError = err;
        if (isModelNotFoundError(err) && mIdx === 0) {
          break; // Immediately fall back to FALLBACK_MODEL
        }
        if (isTransientError(err) && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          continue;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

function parseJsonSafely<T>(rawText: string): T {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

function parseMaxBudget(maxBudget?: unknown, budgetStr?: string): number | undefined {
  if (typeof maxBudget === 'number' && Number.isFinite(maxBudget) && maxBudget > 0) {
    return Math.round(maxBudget);
  }
  if (typeof budgetStr === 'string') {
    const digits = budgetStr.replace(/\D/g, '');
    if (digits) {
      const parsed = Number(digits);
      if (Number.isFinite(parsed) && parsed > 0) {
        return Math.round(parsed);
      }
    }
  }
  return undefined;
}

function normalizeAnalysis(raw: RawAnalysis, originalQuery: string, maxBudget?: number) {
  const rawProducts = Array.isArray(raw.products) ? raw.products.slice(0, 4) : [];

  let products = rawProducts
    .filter((p) => p && typeof p.name === 'string' && p.name.trim().length > 0)
    .map((p) => {
      const name = String(p.name || '').trim();
      const scoreNum = Number(p.value_score);
      const value_score = Number.isFinite(scoreNum)
        ? Math.min(100, Math.max(1, Math.round(scoreNum)))
        : 80;
      const priceNum = Number(p.price_numeric);
      const price_numeric = Number.isFinite(priceNum) && priceNum > 0 ? Math.round(priceNum) : 0;
      const pros = Array.isArray(p.pros)
        ? p.pros.map((item) => String(item).trim()).filter(Boolean).slice(0, 3)
        : [];
      const red_flags = Array.isArray(p.red_flags)
        ? p.red_flags.map((item) => String(item).trim()).filter(Boolean).slice(0, 3)
        : [];
      if (red_flags.length === 0) {
        red_flags.push(
          'Pastikan cek ulasan pembeli terbaru dan foto asli sebelum checkout',
          'Ketersediaan varian atau garansi resmi dapat berbeda di tiap toko'
        );
      } else if (red_flags.length === 1) {
        red_flags.push('Harga dan kualitas layanan purna jual dapat bervariasi antar penjual');
      }
      const search_keyword = String(p.search_keyword || name).trim() || name;

      return {
        name,
        price_range: String(p.price_range || 'Cek harga terbaru').trim(),
        price_numeric,
        best_for: String(p.best_for || 'Pilihan Populer').trim(),
        value_score,
        pros: pros.length > 0 ? pros : ['Populer dan mudah ditemukan di marketplace Indonesia'],
        red_flags,
        search_keyword,
        is_winner: Boolean(p.is_winner),
        is_cheapest: Boolean(p.is_cheapest),
      };
    });

  if (maxBudget && maxBudget > 0) {
    const withinBudget = products.filter(
      (p) => p.price_numeric <= 0 || p.price_numeric <= maxBudget
    );
    if (withinBudget.length > 0) {
      products = withinBudget;
    }
  }

  if (products.length === 0) {
    throw new Error('Hasil analisis produk kosong. Silakan coba kata kunci yang lebih spesifik.');
  }

  // Ensure exactly 1 winner
  let winnerIndex = products.findIndex((p) => p.is_winner);
  if (winnerIndex === -1 && raw.winner_name) {
    const target = raw.winner_name.toLowerCase().trim();
    winnerIndex = products.findIndex(
      (p) => p.name.toLowerCase().includes(target) || target.includes(p.name.toLowerCase())
    );
  }
  if (winnerIndex === -1) {
    winnerIndex = products.reduce(
      (bestIdx, item, idx, arr) => (item.value_score > arr[bestIdx].value_score ? idx : bestIdx),
      0
    );
  }
  products.forEach((p, idx) => {
    p.is_winner = idx === winnerIndex;
  });

  // Ensure cheapest flag accurately matches lowest positive numeric price
  const validPricedIndices = products
    .map((p, idx) => ({ idx, price: p.price_numeric }))
    .filter((entry) => entry.price > 0);
  if (validPricedIndices.length > 0) {
    const minPrice = Math.min(...validPricedIndices.map((entry) => entry.price));
    products.forEach((p) => {
      p.is_cheapest = p.price_numeric > 0 && p.price_numeric === minPrice;
    });
  } else if (!products.some((p) => p.is_cheapest)) {
    products[products.length - 1].is_cheapest = true;
  }

  const winner = products[winnerIndex];
  const tips = Array.isArray(raw.smart_buying_tips)
    ? raw.smart_buying_tips.map((t) => String(t).trim()).filter(Boolean).slice(0, 3)
    : [];
  const suggestedFollowups = Array.isArray(raw.suggested_followups)
    ? raw.suggested_followups.map((q) => String(q).trim()).filter(Boolean).slice(0, 3)
    : [];

  return {
    query_understood: String(
      raw.query_understood || `Mencari rekomendasi terbaik untuk "${originalQuery}".`
    ).trim(),
    winner_name: winner.name,
    winner_reason: String(
      raw.winner_reason ||
        `${winner.name} menawarkan keseimbangan terbaik antara harga, fitur, dan keandalan untuk kebutuhanmu.`
    ).trim(),
    smart_buying_tips:
      tips.length > 0
        ? tips
        : [
            'Prioritaskan Official Store atau Power Merchant dengan rating di atas 4.8.',
            'Periksa ulasan pembeli terbaru beserta foto asli sebelum checkout.',
            'Bandingkan total harga setelah ongkir dan voucher promo di marketplace pilihanmu.',
          ],
    suggested_followups: suggestedFollowups,
    products,
  };
}

function mapApiError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const rawMsg = String(e?.message || '');
  const lower = rawMsg.toLowerCase();

  if (e?.status === 429 || e?.code === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Kuota permintaan AI sedang padat. Tunggu beberapa detik lalu coba lagi.',
    };
  }
  if (e?.status === 403 || e?.code === 403 || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return {
      status: 403,
      message: 'Konfigurasi API key Gemini tidak valid. Periksa pengaturan kunci API di server.',
    };
  }
  if (e?.status === 400) {
    return {
      status: 400,
      message: rawMsg || 'Permintaan tidak valid. Periksa kata kunci pencarianmu.',
    };
  }
  return {
    status: 500,
    message: rawMsg || 'Terjadi gangguan saat menganalisis produk. Silakan coba lagi.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze', async (req, res) => {
    try {
      const { query, budget, maxBudget, priority } = req.body as {
        query?: string;
        budget?: string;
        maxBudget?: number;
        priority?: string;
      };

      const cleanQuery = typeof query === 'string' ? query.trim() : '';
      if (!cleanQuery || cleanQuery.length < 2) {
        res.status(400).json({ error: 'Masukkan nama barang atau kebutuhan yang ingin kamu cari.' });
        return;
      }
      if (cleanQuery.length > 260) {
        res.status(400).json({ error: 'Kata kunci terlalu panjang. Ringkas maksimal 260 karakter.' });
        return;
      }

      const cleanBudget = typeof budget === 'string' ? budget.trim().slice(0, 60) : '';
      const maxBudgetNumber = parseMaxBudget(maxBudget, cleanBudget);
      const validPriorities = ['Value Terbaik', 'Paling Murah', 'Paling Awet'];
      const cleanPriority = validPriorities.includes(String(priority))
        ? String(priority)
        : 'Value Terbaik';

      const promptParts = [
        `Permintaan pembeli: "${cleanQuery}"`,
        `Prioritas utama: ${cleanPriority}`,
      ];
      if (maxBudgetNumber) {
        const formattedRp = `Rp ${maxBudgetNumber.toLocaleString('id-ID')}`;
        promptParts.push(
          `ATURAN KERAS BUDGET MAKSIMAL: ${formattedRp} (price_numeric WAJIB <= ${maxBudgetNumber}). WAJIB HANYA merekomendasikan 3-4 produk/tipe nyata di Indonesia yang harga pasar aslinya benar-benar DI BAWAH atau SAMA DENGAN ${formattedRp}. JANGAN PERNAH merekomendasikan produk yang harganya melebihi ${formattedRp}.`
        );
      } else {
        promptParts.push('Budget maksimal: Fleksibel (sesuaikan dengan segmen pasar paling populer di Indonesia)');
      }
      promptParts.push(
        'Berikan perbandingan 3 sampai 4 produk NYATA yang paling relevan dan populer di Tokopedia, Shopee & TikTok Shop Indonesia dalam format JSON sesuai skema.'
      );

      const ai = getAiClient();
      const rawJson = await generateWithFallback(
        ai,
        promptParts.join('\n'),
        SYSTEM_INSTRUCTION,
        ANALYSIS_RESPONSE_SCHEMA
      );
      const parsed = parseJsonSafely<RawAnalysis>(rawJson);
      const normalized = normalizeAnalysis(parsed, cleanQuery, maxBudgetNumber);

      res.json(normalized);
    } catch (err) {
      console.error('Error in /api/analyze:', err);
      const { status, message } = mapApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/followup', async (req, res) => {
    try {
      const { query, question, analysis } = req.body as {
        query?: string;
        question?: string;
        analysis?: {
          winner_name?: string;
          products?: Array<{
            name: string;
            price_range: string;
            best_for: string;
            value_score: number;
            pros: string[];
            red_flags: string[];
          }>;
        };
      };

      const cleanQuestion = typeof question === 'string' ? question.trim() : '';
      if (!cleanQuestion || cleanQuestion.length < 2) {
        res.status(400).json({ error: 'Tulis pertanyaan lanjutan terlebih dahulu.' });
        return;
      }
      if (!analysis || !Array.isArray(analysis.products) || analysis.products.length === 0) {
        res.status(400).json({ error: 'Data perbandingan produk tidak ditemukan.' });
        return;
      }

      const compactContext = analysis.products
        .slice(0, 4)
        .map(
          (p, i) =>
            `${i + 1}. ${p.name} | Harga: ${p.price_range} | Skor: ${p.value_score}/100 | Cocok untuk: ${p.best_for} | Kelebihan: ${p.pros.join('; ')} | Red flags: ${p.red_flags.join('; ')}`
        )
        .join('\n');

      const prompt = [
        `Pencarian awal pengguna: "${String(query || '').slice(0, 200)}"`,
        `Pemenang saat ini: ${String(analysis.winner_name || '')}`,
        `Daftar produk yang sedang dibandingkan:\n${compactContext}`,
        `Pertanyaan lanjutan pengguna: "${cleanQuestion.slice(0, 300)}"`,
        'Jawab secara lugas, spesifik membandingkan produk di atas, dan praktis.',
      ].join('\n\n');

      const ai = getAiClient();
      const rawJson = await generateWithFallback(
        ai,
        prompt,
        FOLLOWUP_SYSTEM_INSTRUCTION,
        FOLLOWUP_RESPONSE_SCHEMA
      );
      const parsed = parseJsonSafely<{ answer?: string; recommended_product?: string }>(rawJson);

      res.json({
        answer: String(parsed.answer || 'Maaf, belum bisa menyusun jawaban. Coba tanyakan dengan kalimat lain.').trim(),
        recommended_product: String(parsed.recommended_product || '').trim(),
      });
    } catch (err) {
      console.error('Error in /api/followup:', err);
      const { status, message } = mapApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PilihManaYah? server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
