import { describe, it, expect } from 'vitest';
import { whatsappOrderUrl, buildOrderMessage, orderTotal } from '@/lib/whatsapp';

describe('WhatsApp order', () => {
  it('sends to AROSHE number +92 316 2047452', () => {
    expect(whatsappOrderUrl([{ name: 'A', price: 0, quantity: 1 }])).toMatch(/^https:\/\/wa\.me\/923162047452\?text=/);
  });
  it('includes dresses, quantities and total', () => {
    const msg = buildOrderMessage([{ name: 'Lavender Bloom', price: 5000, quantity: 2 }, { name: 'Royal Blue', price: 3000, quantity: 1 }]);
    expect(msg).toContain('Lavender Bloom × 2');
    expect(msg).toContain('Royal Blue × 1');
    expect(msg).toContain('Total items: 3');
    expect(msg).toContain('Rs. 13,000');
  });
  it('asks for price confirmation when a price is unknown', () => {
    expect(orderTotal([{ name: 'A', price: 0, quantity: 1 }])).toBeNull();
    expect(buildOrderMessage([{ name: 'A', price: 0, quantity: 1 }])).toContain('Please confirm price');
  });
});
