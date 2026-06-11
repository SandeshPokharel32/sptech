import type {
  BrandDto,
  CategoryDto,
  Paginated,
  ProductFacets,
  ProductSummary,
} from '@gadgethub/shared';
import { BrandStores } from '@/components/home/brand-stores';
import { CategoryRow, type CategoryTile } from '@/components/home/category-row';
import { HeroLaptop } from '@/components/home/hero-laptop';
import { ProductRail } from '@/components/home/product-rail';
import { ScrollReveal } from '@/components/home/scroll-reveal';
import { SectionHeader } from '@/components/home/section-header';
import { Ticker } from '@/components/home/ticker';
import { TypeTiles } from '@/components/home/type-tiles';
import { serverApi } from '@/lib/api';

export const revalidate = 60;

type ListResponse = Paginated<ProductSummary> & { facets: ProductFacets };

export default async function Home() {
  const [topRated, newest, laptops, categories, brands] = await Promise.all([
    serverApi<ListResponse>('/products?sort=rating&limit=24', 60),
    serverApi<ListResponse>('/products?sort=newest&limit=10', 60),
    serverApi<ListResponse>('/products?category=laptops&sort=rating&limit=10', 60),
    serverApi<CategoryDto[]>('/categories', 60),
    serverApi<BrandDto[]>('/brands', 60),
  ]);

  const all = topRated?.data ?? [];
  const featured = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)];
  const deals = all.filter((p) => p.compareAt && p.compareAt > p.price);
  const laptopTypes = laptops?.facets.specs?.Type ?? [];
  const spotlight =
    laptops?.data.find((p) => p.featured) ?? laptops?.data[0] ?? featured[0] ?? null;

  const categoryTiles: CategoryTile[] = (categories ?? [])
    .filter((c) => c.slug !== 'laptops')
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      count: c.productCount,
      image: all.find((p) => p.category.slug === c.slug)?.images[0] ?? null,
    }));

  return (
    <main>
      {all.length > 0 ? (
        <>
          <HeroLaptop
            spotlight={spotlight}
            laptopCount={laptops?.meta.total ?? 0}
            brandCount={brands?.length ?? 0}
          />
          <Ticker />
        </>
      ) : (
        <section className="px-4 py-24 text-center">
          <h1 className="font-display text-4xl font-extrabold">
            Gadget<span className="text-accent">Hub</span>
          </h1>
          <p className="mt-3 text-muted">
            Products will appear here once the API is running and seeded.
          </p>
        </section>
      )}

      {/* Laptop types */}
      {laptopTypes.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionHeader index="01" title="Find your kind of laptop" sub="Filter the catalog by what you actually do." />
          <TypeTiles types={laptopTypes} />
        </ScrollReveal>
      )}

      {/* Best laptops rail */}
      {laptops?.data && laptops.data.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeader index="02" title="Top-rated laptops" />
          <ProductRail products={laptops.data} viewAllHref="/products?category=laptops&sort=rating" />
        </ScrollReveal>
      )}

      {/* Deals */}
      {deals.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeader index="03" title="Hot deals" sub="Real discounts on genuine stock." />
          <ProductRail products={deals} viewAllHref="/products?deals=true" />
        </ScrollReveal>
      )}

      {/* New arrivals */}
      {newest?.data && newest.data.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeader index="04" title="New arrivals" />
          <ProductRail products={newest.data} viewAllHref="/products?sort=newest" />
        </ScrollReveal>
      )}

      {/* Brand stores */}
      {brands && brands.length > 0 && (
        <ScrollReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <SectionHeader index="05" title="Brand stores" sub="Authorized reseller for every brand we carry." />
          <BrandStores brands={brands} />
        </ScrollReveal>
      )}

      {/* Beyond laptops */}
      {categoryTiles.length > 0 && <CategoryRow categories={categoryTiles} title="Beyond laptops" />}
    </main>
  );
}
