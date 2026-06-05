const publicUrl = process.env.PUBLIC_URL;

const MEDIA_ASSETS = {
  'm-1': 'new-muslims.svg',
  'm-2': 'card-g.svg',
  'm-3': 'Fiqh of Worship.svg',
  'm-4': 'Fiqh of Worship.svg',
  'm-5': 'building.svg',
  'm-6': 'Daily Duas.svg',
  'm-7': 'Daily Duas.svg',
  'm-8': 'card-o.svg',
};

export function mediaAssetSrc(item) {
  const file = item?.asset || (item?.id && MEDIA_ASSETS[item.id]);
  if (!file) return null;
  return `${publicUrl}/${encodeURIComponent(file)}`;
}

export function pdfPreviewLabel(name) {
  if (!name) return '';
  const words = name.split(/\s+/);
  return words.length > 1 ? words.slice(0, 2).join(' ') : words[0];
}

export function matchesMediaSearch(item, query, language = 'en') {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if ((item.name || '').toLowerCase().includes(q)) return true;
  if (language === 'ar' && item.name_ar && item.name_ar.includes(query.trim())) return true;
  return false;
}

export function matchesMediaTab(item, tab) {
  if (tab === 'All') return true;
  const typeMap = {
    Images: 'Image',
    Videos: 'Video',
    PDFs: 'PDF',
    Audio: 'Audio',
  };
  return item.type === typeMap[tab];
}
