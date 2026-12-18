import { withPromotion, publicSpecs, christmasPrice } from './promotion';
import { expect, it } from 'vitest';
import { productPricing, selectionSummary } from './pricing';
import { validateProductFormData } from '../../validators/product';
import { generateCartWhatsAppUrl } from '../../lib/whatsapp';

function validate(after: string, enabled = true) {
    const form = new FormData();
    form.set('title', 'Guitarra');
    form.set('category_id', 'guitarras');
    form.set('status', 'disponible');
    form.set('price', '100');
    form.set('christmas_price', after);
    if (enabled) form.set('christmas_enabled', 'on');
    return validateProductFormData(form);
}

it.each(['', '-1', '0', '100', '110', '90.555', 'abc'])('rechaza el precio promocional %s', after => {
    expect(validate(after).errors.some(e => e.field === 'christmas_price')).toBe(true);
});

it('activa y quita la promoción sin modificar el precio habitual', () => {
    expect(validate('80').data).toMatchObject({ price: 100, christmas_price: 80 });
    expect(validate('80', false).data).toMatchObject({ price: 100, christmas_price: null });
    expect(productPricing({ price: 100, specifications: withPromotion([], 80), status: 'vendido' }).discount).toBe(0);
});

it('resta la diferencia una sola vez y comparte el total por WhatsApp', () => {
    const promo = productPricing({ price: 100.1, specifications: withPromotion([], 80.05), price_display: 'Consultar' });
    expect(promo.discount).toBe(20.05);
    const item = { ...promo, price: promo.price!, title: 'Guitarra', imageUrl: '', id: '1', slug: 'guitarra' };
    const items = [item, { ...item, id: '2', price: 10, priceLabel: 'U$D 10', discount: 0 }];
    const summary = selectionSummary(items);
    expect(summary).toEqual(['Subtotal U$D 110,1', 'Descuento navideño −U$D 20,05', 'Total U$D 90,05']);
    expect(decodeURIComponent(generateCartWhatsAppUrl(items))).toContain(summary.join('\n'));
    expect(selectionSummary([...items, { price: 0 }])).toContain('Total parcial U$D 90,05');
});

it('conserva las especificaciones al crear, editar y quitar la oferta', () => {
    const original = [{ label: 'Cuerpo', value: 'Caoba' }, { Modelo: 'LP' }];
    const updated = withPromotion(withPromotion(original, 1300), 1200);
    expect(christmasPrice(updated)).toBe(1200);
    expect(publicSpecs(updated)).toEqual(original);
    expect(withPromotion(updated, null)).toEqual(original);
    expect(() => withPromotion({ other: true }, 20)).toThrow();
});
