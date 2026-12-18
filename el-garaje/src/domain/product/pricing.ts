import { christmasPrice } from './promotion';
export const usd = (value: number) => 'U$D ' + value.toLocaleString('es-AR', { maximumFractionDigits: 2 });
const cents = (value: number) => Math.round(value * 100);

export function productPricing(row: {
    price: number | string | null;
    specifications?: unknown;
    price_display?: string | null;
    status?: string;
}) {
    const before = Number(row.price);
    const after = Number(christmasPrice(row.specifications));
    const active = row.status !== 'vendido' && after > 0 && after < before;
    const price = active ? after : before || null;
    return {
        price,
        originalPrice: active ? before : null,
        discount: active ? (cents(before) - cents(after)) / 100 : 0,
        priceLabel: active ? usd(after) : row.price_display || (price ? usd(price) : 'Consultar precio')
    };
}

export function selectionSummary(items: { price: number; discount?: number }[]) {
    if (!items.length) return [];
    const priced = items.filter(item => item.price > 0 && Number.isFinite(item.price));
    if (!priced.length) return ['Total a consultar'];
    const total = priced.reduce((sum, item) => sum + cents(item.price), 0);
    const discount = priced.reduce((sum, item) => sum + cents(item.discount || 0), 0);
    const lines = discount ? [
        'Subtotal ' + usd((total + discount) / 100),
        'Descuento navideño −' + usd(discount / 100)
    ] : [];
    lines.push((priced.length === items.length ? 'Total ' : 'Total parcial ') + usd(total / 100));
    if (priced.length < items.length) lines.push('Faltan precios a consultar');
    return lines;
}
