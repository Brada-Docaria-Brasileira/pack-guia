// Marcas e ícones do Navegador, em SVG. Ícones em traço único (1.6), sem cor própria; só o Claude é laranja.
const T = '#8fa39a' // traço dos ícones: o muted do tema GUIA
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`
const linha = (d: string) =>
  svg(18, 18, `<path d="${d}" fill="none" stroke="${T}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`)

export const MARCAS: Record<string, { svg: string; alt: string; w: number }> = {
  // Robô do Claude em pixels, laranja Claude
  '🤖 CLAUDE': {
    alt: 'Claude',
    w: 74,
    svg: svg(74, 18,
      `<g fill="#d97757"><rect x="2" y="4" width="14" height="9" rx="1"/><rect x="0" y="7" width="2" height="3"/><rect x="16" y="7" width="2" height="3"/><rect x="4" y="13" width="2" height="3"/><rect x="8" y="13" width="2" height="3"/><rect x="12" y="13" width="2" height="3"/></g>` +
      `<g fill="#0d1714"><rect x="5" y="7" width="2" height="2"/><rect x="11" y="7" width="2" height="2"/></g>` +
      `<text x="24" y="13.5" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e8f1ec" letter-spacing="0.4">Claude</text>`),
  },
  '🍬 BRADA': {
    alt: 'Brada',
    w: 78,
    svg: svg(78, 18, `<text x="0" y="13.5" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#e8f1ec" letter-spacing="5">BRADA</text>`),
  },
  '🧭 GUIA': {
    alt: 'GUIA',
    w: 44,
    svg: svg(44, 18, `<text x="0" y="13.5" font-family="system-ui,sans-serif" font-size="13" font-weight="800"><tspan fill="#e8f1ec">GU</tspan><tspan fill="#3fbf8a">IA</tspan></text>`),
  },
  '🏠 PESSOAL': { alt: 'Pessoal', w: 18, svg: linha('M3 8.5 9 3.5l6 5V15H3z M7.5 15v-4h3v4') },
  '📎 AVULSOS': { alt: 'Avulsos', w: 18, svg: linha('M12.5 6.5 7.3 11.7a1.8 1.8 0 0 0 2.6 2.6l5.6-5.6a3.4 3.4 0 0 0-4.8-4.8L5 9.6a5 5 0 0 0 7 7') },
  '🗂️ Sem seção': { alt: 'Sem seção', w: 18, svg: linha('M2.5 5.5a1 1 0 0 1 1-1h3.5l1.5 1.5h6a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z') },
}

export const ROTULO: Record<string, string> = {
  '🤖 CLAUDE': 'Claude', '🍬 BRADA': 'BRADA', '🧭 GUIA': 'GUIA', '🏠 PESSOAL': 'Pessoal', '📎 AVULSOS': 'Avulsos', '🗂️ Sem seção': 'Sem seção',
}

export const SETA = {
  aberta: linha('M5 7l4 4 4-4'),
  fechada: linha('M7 5l4 4-4 4'),
}
