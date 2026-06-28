function normalizeHexColor(color: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#64748b';
}

export function buildMockDataUri(label: string, color = '#64748b'): string {
  const safeLabel = label.slice(0, 2).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const bg = normalizeHexColor(color);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.95"/>
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="48" fill="url(#g)"/>
      <circle cx="128" cy="96" r="34" fill="rgba(255,255,255,0.18)"/>
      <text x="50%" y="170" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="700" fill="white">${safeLabel || 'MO'}</text>
    </svg>
  `.trim().replace(/\s+/g, ' ');
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
