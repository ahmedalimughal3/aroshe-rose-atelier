export const AROSHE_WHATSAPP = '923162047452';

export interface OrderLine { name: string; price: number; quantity: number; }

export function formatPKR(n: number) { return `Rs. ${n.toLocaleString('en-PK')}`; }

/** Total is only known when every dress has a price; otherwise null (confirmed on WhatsApp). */
export function orderTotal(items: OrderLine[]): number | null {
  if (items.length === 0 || items.some(i => !(i.price > 0))) return null;
  return items.reduce((s, i) => s + i.price * i.quantity, 0);
}

export function buildOrderMessage(items: OrderLine[]) {
  const lines = items.map((i, n) => `${n + 1}. ${i.name} × ${i.quantity}${i.price > 0 ? ` — ${formatPKR(i.price * i.quantity)}` : ''}`);
  const total = orderTotal(items);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return [
    'Assalam o Alaikum AROSHE! I would like to order:',
    '',
    ...lines,
    '',
    `Total items: ${count}`,
    `Total: ${total === null ? 'Please confirm price' : formatPKR(total)}`,
    '',
    'Name:',
    'City / Address:',
  ].join('\n');
}

export function whatsappOrderUrl(items: OrderLine[]) {
  return `https://wa.me/${AROSHE_WHATSAPP}?text=${encodeURIComponent(buildOrderMessage(items))}`;
}
