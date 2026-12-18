// Reserved metadata in the existing products.specifications JSON array.
// Only records created exclusively for this promotion are removed on deactivation.
function isPromotion(entry: unknown): entry is { _christmasPriceUSD: number } {
    return typeof entry === 'object' && entry !== null && Object.keys(entry).length === 1
        && '_christmasPriceUSD' in entry && typeof entry._christmasPriceUSD === 'number';
}

export function christmasPrice(specs: unknown): number | null {
    return Array.isArray(specs) ? specs.find(isPromotion)?._christmasPriceUSD ?? null : null;
}

export function publicSpecs(specs: unknown) {
    return Array.isArray(specs) ? specs.filter(entry => !isPromotion(entry)) : specs;
}

export function withPromotion(specs: unknown, price: number | null) {
    const entries = publicSpecs(specs ?? []);
    if (!Array.isArray(entries)) throw new Error('Formato de especificaciones incompatible');
    return price === null ? entries : [...entries, { _christmasPriceUSD: price }];
}
