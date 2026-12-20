import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, ShoppingBag, Truck, MessageCircle, ShieldCheck, ArrowLeft, ArrowUpRight, Shirt, Watch, Footprints, Gem } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter, SUPPORT_WHATSAPP } from "@/components/SiteFooter";
import { ProductGallery } from "@/components/ProductGallery";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { fcfa } from "@/lib/format";
import { storeQueryOptions, STORE_NAME } from "@/lib/store";
import collection from "@/assets/arha-collection.jpg";
import { PRODUCT_CATEGORIES, isProductCategory, canOrderProduct } from "@/lib/categories";

const categoryIcons = { Sandales: Footprints, Montres: Watch, Vêtements: Shirt, Accessoires: Gem };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { category?: string; q?: string } => ({
    ...(typeof search['category'] === "string" ? { category: search['category'] } : {}),
    ...(typeof search['q'] === "string" ? { q: search['q'] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Arha Market — Pour elle, pour lui, pour tous" },
      { name: "description", content: "Sandales, montres, vêtements et accessoires. Commandez sur WhatsApp et payez à la livraison au Niger." },
      { property: "og:title", content: "Arha Market — Pour elle, pour lui, pour tous" },
      { property: "og:description", content: "Le catalogue Arha Market : commande WhatsApp, paiement à la livraison." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQueryOptions),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(storeQueryOptions);
  const { shop, products } = data;
  const { addItem } = useCart();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const q = search.q ?? "";
  const cat = search.category && isProductCategory(search.category) ? search.category : null;
  const list = products.filter((p) => (!cat || p.category === cat) && `${p.name} ${p.brand ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <img src={collection} alt="Collection Arha Market" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-40" width={1600} height={900} />
          <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
            <p className="text-xs font-semibold uppercase text-primary">Pour elle · Pour lui · Pour tous</p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-extrabold sm:text-6xl">Qualité, style, au meilleur prix.</h1>
            <p className="mt-4 max-w-xl text-muted-foreground">Commandez sur WhatsApp, payez à la livraison.</p>
            <Button asChild className="mt-8 h-12"><a href="#catalogue"><ShoppingBag />Voir le catalogue</a></Button>
          </div>
        </section>

        <section id="catalogue" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14">
          {cat ? (
            <Link to="/" hash="catalogue" search={{}} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-product-blue"><ArrowLeft className="h-4 w-4" />Retour aux catégories</Link>
          ) : <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">À chaque envie, son univers</p>}
          <h2 className="font-display text-2xl font-bold">{cat ?? "Notre catalogue"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{cat ? "Choisissez votre article. La disponibilité sera confirmée sur WhatsApp." : "Choisissez une catégorie pour découvrir ses articles."}</p>
          {!cat && !q && (
            <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {PRODUCT_CATEGORIES.map((category) => {
                const articles = products.filter((p) => p.category === category);
                const image = articles.find((p) => p.images?.[0])?.images[0];
                const Icon = categoryIcons[category];
                return (
                  <Link key={category} to="/" search={{ category }} hash="catalogue" aria-label={`Découvrir ${category}`} className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
                    <div className="flex aspect-square items-center justify-center overflow-hidden bg-secondary">
                      {image ? <img src={image} alt={category} width={480} height={480} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" /> : <Icon aria-hidden="true" className="h-20 w-20 text-product-blue" strokeWidth={1} />}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                      <div><h3 className="font-display text-base font-bold">{category}</h3><p className="mt-1 text-xs text-muted-foreground">{articles.length ? `${articles.length} articles` : "À découvrir bientôt"}</p></div>
                      <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0 text-product-blue" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          <label className="mt-6 flex h-12 items-center gap-2 rounded-md border border-input bg-card px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input aria-label="Rechercher un article" value={q} onChange={(e) => navigate({ to: "/", search: { ...search, q: e.target.value }, replace: true, resetScroll: false })} placeholder="Rechercher un article" className="w-full bg-transparent outline-none" />
          </label>
          {(cat || q) && (list.length === 0 ? (
            <p className="mt-10 text-center text-muted-foreground">{q ? "Aucun article ne correspond à votre recherche." : "Aucun article dans cette catégorie pour le moment."}</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {list.map((p) => {
                const out = !canOrderProduct(p);
                return (
                  <article key={p.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
                    <Link to="/produit/$id" params={{ id: p.id }}><ProductGallery images={p.images} name={p.name} /></Link>
                    <div className="flex flex-1 flex-col p-3">
                      <Link to="/produit/$id" params={{ id: p.id }}>
                        {p.brand && <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{p.brand}</p>}
                        <h3 className="line-clamp-2 text-sm font-semibold">{p.name}</h3>
                      </Link>
                      <p className="mb-3 mt-1 font-bold text-product-blue">{fcfa(p.price)}</p>
                      <Button size="sm" className="mt-auto bg-product-blue text-product-blue-foreground hover:bg-product-blue/90" disabled={out || !shop} onClick={() => {
                        if (!shop) return;
                        if (p.sizes?.length || p.colors?.length) { navigate({ to: "/produit/$id", params: { id: p.id } }); return; }
                        addItem({ id: shop.id, slug: shop.slug, name: STORE_NAME }, { productId: p.id, name: p.name, price: p.price, image: p.images[0] ?? null });
                        toast.success("Ajouté au panier");
                      }}>{out ? "Épuisé" : p.sizes?.length || p.colors?.length ? "Choisir" : "Ajouter"}</Button>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </section>

        <section id="informations" className="mx-auto grid max-w-6xl scroll-mt-24 gap-4 px-4 pb-16 sm:grid-cols-3">
          {[
            { icon: Truck, t: "Livraison", d: shop?.delivery_info ?? "Livraison à Niamey, paiement à la réception." },
            { icon: MessageCircle, t: "Commande WhatsApp", d: "Votre panier est envoyé directement sur notre WhatsApp." },
            { icon: ShieldCheck, t: "Paiement à la livraison", d: "Vous payez seulement quand vous recevez l'article." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-lg border border-border bg-card p-5">
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
          <a href={`https://wa.me/${SUPPORT_WHATSAPP}`} className="sr-only">WhatsApp</a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
