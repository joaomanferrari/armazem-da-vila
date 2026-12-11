export interface Product { id: number; name: string; priceCents: number; stock: number }
export interface Line { productId: number; quantity: number }
export interface Order {
  id: number; purchasedAt: string; totalCents: number;
  items: (Line & { unitPriceCents: number; product: Pick<Product, 'name' | 'id'> })[];
}
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (cents: number) => brl.format(cents / 100);
export async function api<T>(resource: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch('/api/' + resource, { cache: 'no-store', ...options }); }
  catch { throw new Error('Falha de conexão. Verifique sua rede e tente novamente.'); }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Serviço indisponível. Tente novamente.');
  }
  return response.json();
}
