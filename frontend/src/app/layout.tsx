import Providers from './providers';
import Link from 'next/link';
import './style.css';
export const metadata = { title: 'Armazém da Vila | Mercado', description: 'Catálogo e compras do Armazém da Vila.' };
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body><Providers><header><nav aria-label="Principal">
    <Link href="/" className="brand"><span aria-hidden="true">▥</span> Armazém da Vila</Link>
    <div><Link href="/">Catálogo</Link><Link href="/historico">Histórico</Link></div>
  </nav></header><main>{children}</main></Providers></body></html>;
}
