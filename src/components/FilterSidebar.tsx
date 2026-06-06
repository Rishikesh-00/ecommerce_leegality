import { useState, useEffect } from "react";

interface Filters {
  category: string;
  minPrice: string;
  maxPrice: string;
  brands: string[];
}

interface FilterSidebarProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
  availableBrands: string[];
}

export default function FilterSidebar({
  filters,
  onFilterChange,
  availableBrands,
}: FilterSidebarProps) {
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [localMin, setLocalMin] = useState(filters.minPrice);
  const [localMax, setLocalMax] = useState(filters.maxPrice);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    fetch("https://dummyjson.com/products/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data))
      .catch(() => {})
      .finally(() => setLoadingCats(false));
  }, []);

  const handleCategoryChange = (slug: string) => {
    onFilterChange({ ...filters, category: filters.category === slug ? "" : slug });
  };

  const handlePriceApply = () => {
    onFilterChange({ ...filters, minPrice: localMin, maxPrice: localMax });
  };

  const handleBrandToggle = (brand: string) => {
    const updated = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onFilterChange({ ...filters, brands: updated });
  };

  const clearAll = () => {
    setLocalMin("");
    setLocalMax("");
    onFilterChange({ category: "", minPrice: "", maxPrice: "", brands: [] });
  };

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    filters.brands.length;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
     
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
          </svg>
          <span className="font-semibold text-gray-800 text-sm">Filters</span>
          {activeFilterCount > 0 && (
            <span className="text-xs bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-rose-500 hover:text-rose-700 font-medium transition"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="px-5 py-4 space-y-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
            Categories
          </h3>
          {loadingCats ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-1 max-h-52 overflow-y-auto pr-1 scrollbar-thin">
              {categories.map((cat) => (
                <label
                  key={cat.slug}
                  className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg cursor-pointer hover:bg-gray-50 transition group"
                >
                  <input
                    type="checkbox"
                    checked={filters.category === cat.slug}
                    onChange={() => handleCategoryChange(cat.slug)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span
                    className={`text-sm capitalize transition ${
                      filters.category === cat.slug
                        ? "text-indigo-600 font-semibold"
                        : "text-gray-600 group-hover:text-gray-800"
                    }`}
                  >
                    {cat.name || cat.slug.replace(/-/g, " ")}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
            Price Range
          </h3>
          <div className="flex gap-2 items-center mb-3">
            <div className="flex-1">
              <input
                type="number"
                placeholder="Min"
                value={localMin}
                onChange={(e) => setLocalMin(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent placeholder-gray-400"
              />
            </div>
            <span className="text-gray-400 text-sm">–</span>
            <div className="flex-1">
              <input
                type="number"
                placeholder="Max"
                value={localMax}
                onChange={(e) => setLocalMax(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent placeholder-gray-400"
              />
            </div>
          </div>
          <button
            onClick={handlePriceApply}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 rounded-xl transition active:scale-95"
          >
            Apply
          </button>
          {(filters.minPrice || filters.maxPrice) && (
            <p className="text-xs text-indigo-500 mt-1.5 text-center">
              ${filters.minPrice || "0"} – ${filters.maxPrice || "∞"}
            </p>
          )}
        </div>

        {availableBrands.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Brands
            </h3>
            <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
              {availableBrands.map((brand) => (
                <label
                  key={brand}
                  className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg cursor-pointer hover:bg-gray-50 transition group"
                >
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand)}
                    onChange={() => handleBrandToggle(brand)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span
                    className={`text-sm transition ${
                      filters.brands.includes(brand)
                        ? "text-indigo-600 font-semibold"
                        : "text-gray-600 group-hover:text-gray-800"
                    }`}
                  >
                    {brand}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}