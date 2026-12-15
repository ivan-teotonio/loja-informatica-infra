import Link from "next/link";
import { Suspense } from "react";
import { ProductCatalog } from "../components/product-list";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Loja de Informática - Início"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white"
              aria-hidden="true"
            >
              LI
            </span>
            <span>
              <span className="block font-bold text-slate-900">
                Tech Store Teste  
              </span>
              <span className="block text-xs text-slate-500">
                Tecnologia para o seu dia a dia
              </span>
            </span>
          </Link>
          <span className="hidden text-sm font-medium text-slate-500 sm:block">
            Catálogo de produtos
          </span>
        </div>
      </header>

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-400">
            Seu universo tech
          </p>
          <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Produtos e soluções em informática (CI/CD !!!)
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Encontre hardware, periféricos, redes, armazenamento e monitores em
            um só lugar.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Criação e edição de produtos
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Crie e edite dados dos produtos de forma fácil.
          </p>
        </div>
        <Suspense fallback={<p className="text-slate-500">Carregando...</p>}>
          <ProductCatalog />
        </Suspense>
      </main>
    </div>
  );
}
