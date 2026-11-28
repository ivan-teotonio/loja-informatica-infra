import { Suspense } from 'react';
import { ProductCatalog } from '../components/product-list';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Produtos</h1>
      <Suspense fallback={<p className="text-slate-500">Carregando...</p>}>
        <ProductCatalog />
      </Suspense>
    </main>
  );
}
