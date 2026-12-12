import { ProductAnalysisResponse, QuickPreset } from '../types';

export const QUICK_PRESETS: QuickPreset[] = [
  {
    label: '🍚 Rice cooker mini anak kos hemat listrik',
    query: 'Rice cooker mini anak kos hemat listrik',
    priority: 'Value Terbaik',
  },
  {
    label: '🎧 TWS bass mantap bawah 300rb',
    query: 'TWS bass mantap bawah 300rb',
    budget: '300.000',
    priority: 'Value Terbaik',
  },
  {
    label: '🔋 Powerbank 10000mAh fast charging awet',
    query: 'Powerbank 10000mAh fast charging awet',
    priority: 'Paling Awet',
  },
  {
    label: '🧴 Sunscreen kulit berminyak bawah 100rb',
    query: 'Sunscreen kulit berminyak bawah 100rb',
    budget: '100.000',
    priority: 'Value Terbaik',
  },
];

export function parseBudgetNumber(raw?: string): number | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, '');
  if (!digits) return undefined;
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : undefined;
}

export function buildTokopediaUrl(
  keyword: string,
  maxBudget?: number,
  sortBySales = true
): string {
  const clean = keyword.trim();
  let url = `https://www.tokopedia.com/search?st=product&q=${encodeURIComponent(clean)}`;
  if (maxBudget && maxBudget > 0) {
    url += `&pmax=${Math.round(maxBudget)}`;
  }
  if (sortBySales) {
    url += '&ob=5';
  }
  return url;
}

export function buildShopeeUrl(
  keyword: string,
  maxBudget?: number,
  sortBySales = true
): string {
  const clean = keyword.trim();
  let url = `https://shopee.co.id/search?keyword=${encodeURIComponent(clean)}`;
  if (maxBudget && maxBudget > 0) {
    url += `&maxPrice=${Math.round(maxBudget)}`;
  }
  if (sortBySales) {
    url += '&sortBy=sales';
  }
  return url;
}

export function buildTikTokShopUrl(keyword: string): string {
  const clean = keyword.trim();
  return `https://www.tiktok.com/search?q=${encodeURIComponent(`${clean} harga`)}`;
}

export function buildBlibliUrl(keyword: string): string {
  const clean = keyword.trim();
  return `https://www.blibli.com/cari/${encodeURIComponent(clean)}`;
}

export function buildYouTubeReviewUrl(keyword: string): string {
  const clean = keyword.trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`review ${clean} indonesia`)}`;
}

export function buildTikTokReviewUrl(keyword: string): string {
  const clean = keyword.trim();
  return `https://www.tiktok.com/search?q=${encodeURIComponent(`review ${clean}`)}`;
}

export function formatRupiahInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function getSuggestedFollowUps(query: string, analysis: ProductAnalysisResponse): string[] {
  if (Array.isArray(analysis.suggested_followups) && analysis.suggested_followups.length > 0) {
    return analysis.suggested_followups.slice(0, 3);
  }

  const lower = `${query} ${analysis.query_understood}`.toLowerCase();
  const specific: string[] = [];

  if (
    lower.includes('hijab') ||
    lower.includes('pashmina') ||
    lower.includes('kerudung') ||
    lower.includes('jilbab') ||
    lower.includes('mukena') ||
    lower.includes('gamis')
  ) {
    specific.push('Mana yang bahannya paling adem dan tidak menerawang dipakai seharian?');
    specific.push('Mana yang paling mudah dibentuk dan tidak licin di kepala?');
    specific.push('Mana yang bahannya tidak cepat berbulu setelah dicuci berkali-kali?');
  } else if (
    lower.includes('baju') ||
    lower.includes('kaos') ||
    lower.includes('kemeja') ||
    lower.includes('jaket') ||
    lower.includes('celana') ||
    lower.includes('dress') ||
    lower.includes('outfit')
  ) {
    specific.push('Mana yang bahannya paling adem dan nyaman untuk cuaca panas?');
    specific.push('Mana yang jahitannya paling rapi dan tidak mudah melar saat dicuci?');
  } else if (
    lower.includes('sepatu') ||
    lower.includes('sandal') ||
    lower.includes('sneaker') ||
    lower.includes('running')
  ) {
    specific.push('Mana yang solnya paling empuk untuk dipakai jalan atau berdiri lama?');
    specific.push('Bagaimana perbandingan ukurannya, apakah perlu naik satu size?');
  } else if (lower.includes('rice cooker') || lower.includes('magic com') || lower.includes('penanak nasi')) {
    specific.push('Mana yang pancinya paling anti lengket dan awet?');
    specific.push('Mana yang paling irit watt untuk listrik kos 450VA–900VA?');
  } else if (lower.includes('tws') || lower.includes('earbuds') || lower.includes('headset')) {
    specific.push('Mana yang mikrofonnya paling jernih untuk telepon atau meeting?');
    specific.push('Mana yang paling nyaman dipakai lama tanpa bikin telinga pegal?');
  } else if (lower.includes('powerbank') || lower.includes('power bank')) {
    specific.push('Mana yang paling aman dibawa ke kabin pesawat dan tidak cepat panas?');
    specific.push('Mana yang kapasitas real-nya paling besar untuk charge HP berkali-kali?');
  } else if (
    lower.includes('sunscreen') ||
    lower.includes('skincare') ||
    lower.includes('serum') ||
    lower.includes('moisturizer') ||
    lower.includes('tabir surya')
  ) {
    specific.push('Mana yang paling ringan di kulit dan cepat meresap tanpa lengket?');
    specific.push('Mana yang paling aman untuk kulit sensitif atau rentan berjerawat?');
  } else if (lower.includes('parfum') || lower.includes('perfume') || lower.includes('extrait')) {
    specific.push('Mana yang wanginya paling tahan lama untuk aktivitas seharian?');
    specific.push('Mana yang aromanya paling cocok dipakai di ruangan ber-AC vs outdoor?');
  }

  const defaults = [
    'Apa perbedaan paling terasa antara pilihan terbaik dan opsi termurahnya?',
    'Mana yang paling nyaman dan awet untuk pemakaian sehari-hari?',
    'Kalau budget mepet, apakah pilihan termurahnya masih layak dibeli?',
  ];

  return [...specific, ...defaults].slice(0, 3);
}
