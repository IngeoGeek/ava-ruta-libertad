const COLORES = [
  { name: 'Amarillo', hex: 0xFFC83D, css: '#FFC83D', shape: 'tri', fg: 'rgba(17,21,54,0.55)' },
  { name: 'Azul', hex: 0x2F6BFF, css: '#2F6BFF', shape: 'cir', fg: 'rgba(255,255,255,0.65)' },
  { name: 'Verde', hex: 0x22A35A, css: '#22A35A', shape: 'sq', fg: 'rgba(255,255,255,0.65)' },
  { name: 'Rojo', hex: 0xE11D48, css: '#E11D48', shape: 'dia', fg: 'rgba(255,255,255,0.65)' },
];
const SHAPE_SVG = {
  tri: '<svg viewBox="0 0 16 16" width="22" height="22"><path d="M8 2 L14.5 14 H1.5 Z" fill="#111536"/></svg>',
  cir: '<svg viewBox="0 0 16 16" width="22" height="22"><circle cx="8" cy="8" r="6.5" fill="#fff"/></svg>',
  sq: '<svg viewBox="0 0 16 16" width="22" height="22"><rect x="2.5" y="2.5" width="11" height="11" rx="1.5" fill="#fff"/></svg>',
  dia: '<svg viewBox="0 0 16 16" width="22" height="22"><path d="M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z" fill="#fff"/></svg>',
};
const PJ_MUSEO = {
  lancera: { label: 'Lancera llanera', skin: 0xB57A4F, shirt: 0xF8FAFC, pants: 0x1E3A8A, hair: 0x2B1B10, hat: 'llanero', ruana: 0xC81E3A, lance: true, bun: true },
  soldado: { label: 'Soldado patriota', skin: 0x8D5A3B, shirt: 0x1D4ED8, pants: 0xF1F5F9, hair: 0x1F140C, hat: 'shako', belts: true },
  pescador: { label: 'Pescador samario', skin: 0x6B4128, shirt: 0x0EA5E9, pants: 0xE5D3B3, hair: 0x111111, hat: 'straw', fish: true },
  comerciante: { label: 'Comerciante', skin: 0xE7B98F, shirt: 0x166534, pants: 0x3F3F46, hair: 0x5B3A1E, hat: 'top', bow: true },
  vendedora: { label: 'Vendedora', skin: 0x5A3420, shirt: 0xFACC15, pants: 0x7C3AED, hair: 0x111111, hat: 'scarf', basket: true, bun: true },
  impresor: { label: 'Impresor', skin: 0xC68A5E, shirt: 0x7C2D12, pants: 0x374151, hair: 0x2B1B10, hat: 'cap', apron: true },
};
