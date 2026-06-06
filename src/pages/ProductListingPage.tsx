import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "../components/FilterSidebar";

interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  thumbnail: string;
  brand?: string;
  category: string;
  discountPercentage?: number;
}

interface Filters {
  category: string;
  minPrice: string;
  maxPrice: string;
  brands: string[];
}

const ITEMS_PER_PAGE = 16;

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(
    Number(searchParams.get("page")) || 1
  );

  const [filters, setFilters] = useState<Filters>({
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    brands: searchParams.get("brands")?.split(",").filter(Boolean) || [],
  });

  const hasClientFilters =
    !!filters.minPrice || !!filters.maxPrice || filters.brands.length > 0;

  // Use a ref to track the latest fetch so stale responses are ignored
  const fetchId = useRef(0);

  // ── Single unified fetch effect ──
  useEffect(() => {
    const id = ++fetchId.current;

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        if (hasClientFilters) {
          // Need full dataset to filter client-side
          const url = filters.category
            ? `https://dummyjson.com/products/category/${filters.category}?limit=0`
            : `https://dummyjson.com/products?limit=0`;

          const res = await fetch(url);
          if (!res.ok) throw new Error("Failed to fetch");
          const data = await res.json();

          if (id !== fetchId.current) return; // stale, discard

          let pool: Product[] = data.products;

          if (filters.minPrice)
            pool = pool.filter((p) => p.price >= Number(filters.minPrice));
          if (filters.maxPrice)
            pool = pool.filter((p) => p.price <= Number(filters.maxPrice));
          if (filters.brands.length > 0)
            pool = pool.filter(
              (p) => p.brand && filters.brands.includes(p.brand)
            );

          const brands = [
            ...new Set(data.products.map((p: Product) => p.brand).filter(Boolean)),
          ] as string[];

          setAvailableBrands(brands);
          setTotalCount(pool.length);
          setProducts(
            pool.slice(
              (currentPage - 1) * ITEMS_PER_PAGE,
              currentPage * ITEMS_PER_PAGE
            )
          );
        } else {
          // Server-side pagination — only fetch current page
          const skip = (currentPage - 1) * ITEMS_PER_PAGE;
          const url = filters.category
            ? `https://dummyjson.com/products/category/${filters.category}?limit=${ITEMS_PER_PAGE}&skip=${skip}`
            : `https://dummyjson.com/products?limit=${ITEMS_PER_PAGE}&skip=${skip}`;

          const res = await fetch(url);
          if (!res.ok) throw new Error("Failed to fetch");
          const data = await res.json();

          if (id !== fetchId.current) return; // stale, discard

          const brands = [
            ...new Set(data.products.map((p: Product) => p.brand).filter(Boolean)),
          ] as string[];

          setAvailableBrands(brands);
          setTotalCount(data.total);
          setProducts(data.products);
        }
      } catch {
        if (id === fetchId.current) setError("Something went wrong. Please try again.");
      } finally {
        if (id === fetchId.current) setLoading(false);
      }
    };

    run();
  }, [filters, currentPage]); // ← only these two, nothing cascading

  // Sync state → URL (no extra deps, won't trigger fetches)
  useEffect(() => {
    const params: Record<string, string> = {};
    if (filters.category) params.category = filters.category;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.brands.length) params.brands = filters.brands.join(",");
    if (currentPage > 1) params.page = String(currentPage);
    setSearchParams(params, { replace: true });
  }, [filters, currentPage]);

  const handleFilterChange = useCallback((newFilters: Filters) => {
    setCurrentPage(1); 
    setFilters(newFilters);
  }, []);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      for (
        let i = Math.max(2, currentPage - 1);
        i <= Math.min(totalPages - 1, currentPage + 1);
        i++
      )
        pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-4 py-8">
      
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {filters.category
              ? filters.category
                  .replace(/-/g, " ")
                  .replace(/\b\w/g, (c) => c.toUpperCase())
              : "All Products"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading ? "Loading..." : `${totalCount} products found`}
          </p>
        </div>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <FilterSidebar
              filters={filters}
              onFilterChange={handleFilterChange}
              availableBrands={availableBrands}
            />
          </aside>

          <main className="flex-1 min-w-0">
           
            {error && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
                  </svg>
                </div>
                <p className="text-gray-700 font-medium">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-5 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition"
                >
                  Retry
                </button>
              </div>
            )}

            {loading && !error && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-200" />
                    <div className="p-4 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-5 bg-gray-200 rounded w-1/4 mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && !error && products.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
                  </svg>
                </div>
                <p className="text-gray-600 font-semibold text-lg">No products found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
                <button
                  onClick={() => handleFilterChange({ category: "", minPrice: "", maxPrice: "", brands: [] })}
                  className="mt-4 px-5 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!loading && !error && products.length > 0 && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Prev
                    </button>

                    {getPageNumbers().map((page, idx) =>
                      typeof page === "string" ? (
                        <span key={`dots-${idx}`} className="px-2 text-gray-400 select-none">
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-9 h-9 text-sm font-semibold rounded-xl transition ${
                            currentPage === page
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}

                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      Next
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-3">
                  Page {currentPage} of {totalPages} &nbsp;·&nbsp; {totalCount} total products
                </p>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}