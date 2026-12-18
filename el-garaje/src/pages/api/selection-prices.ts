import type { APIRoute } from 'astro';
import { supabase } from '../../infrastructure/supabase/client';
import { productPricing } from '../../domain/product/pricing';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
    const ids = url.searchParams.getAll('id');
    if (!ids.length || ids.length > 100 || ids.some(id => !/^[a-f0-9-]{36}$/i.test(id))) {
        return new Response(null, { status: 400 });
    }
    const { data, error } = await supabase.from('products')
        .select('id,price,price_display,specifications,status').in('id', ids);
    if (error) return new Response(null, { status: 503 });
    return Response.json(data.map(row => ({ id: row.id, ...productPricing(row) })), {
        headers: { 'Cache-Control': 'no-store' }
    });
};
