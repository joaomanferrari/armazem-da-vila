import Providers from './providers';
import Header from '../components/Header';
import './style.css';
export const metadata = { title: 'Armazém da Vila | Mercado', description: 'Catálogo e compras do Armazém da Vila.' };
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body><Providers>
    <a href="#conteudo" className="skip">Ir para o conteúdo</a>
    <Header/><main id="conteudo">{children}</main>
  </Providers></body></html>;
}
