'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import type { State } from '../store/cart';
import Icon from './Icon';
export default function Header() {
  const path = usePathname();
  const count = useSelector((s: State) => s.cart.reduce((sum, item) => sum + item.quantity, 0));
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand"><span className="brand-mark"><Icon name="store"/></span>Armazém da Vila</Link>
    <nav aria-label="Principal">
      <Link href="/" aria-current={path === '/' ? 'page' : undefined}>Catálogo</Link>
      <Link href="/historico" aria-current={path === '/historico' ? 'page' : undefined}>Histórico</Link>
    </nav>
    <Link className="header-cart" href="/#cesta" onClick={e => { if (path === '/' && window.matchMedia('(max-width: 900px)').matches) { e.preventDefault(); window.dispatchEvent(new Event('open-basket')); } }} aria-label={'Sua cesta, ' + count + (count === 1 ? ' item' : ' itens')}>
      <Icon name="basket"/><span className="header-cart-label">Cesta</span><span className="cart-count">{count}</span>
    </Link>
  </div></header>;
}
