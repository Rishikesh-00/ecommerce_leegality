# 🛒 Leegality E-Commerce — Frontend Engineer Assessment

A product listing and detail application built with **React + Vite + TypeScript + Tailwind CSS**, powered by the [DummyJSON](https://dummyjson.com/docs/products) public API.

---

##  Setup Instructions

### Prerequisites

- Node.js v18+
- npm or yarn

### Installation

```bash
# 1. Clone the repository
git https://github.com/Rishikesh-00/ecommerce_leegality.git
cd ecommerce-leegality

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will be running at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

### Project Structure

```
src/
├── components/
│   ├── Navbar.tsx           # Top navigation bar
│   ├── FilterSidebar.tsx    # Category, price & brand filters
│   └── ProductCard.tsx      # Individual product card
├── pages/
│   ├── ProductListingPage.tsx   # Main listing with grid + pagination
│   └── ProductDetailPage.tsx    # Single product detail view
├── App.tsx                  # Routes definition
└── main.tsx                 # App entry point with BrowserRouter
```

---

##  Assumptions Made

- **16 products per page** — Chosen as a balanced grid size (4×4 on desktop) that works well without overwhelming the user.
- **Brand filter is client-side** — DummyJSON does not expose a `/products/brand/:name` endpoint, so brands are extracted from fetched products and filtered in memory.
- **Price filter is client-side** — Similarly, the API has no price range endpoint. When price or brand filters are active, the full product set is fetched once and filtered locally.
- **Category filter is server-side** — DummyJSON supports `/products/category/:slug`, so category selection hits the correct API endpoint directly.
- **Single category selection** — Only one category can be active at a time, consistent with typical e-commerce UX (like Amazon's left sidebar).
- **No authentication** — The app is purely a read-only product browser; cart and user account icons in the navbar are visual only.
- **Reviews are display-only** — The review data from the API is displayed as-is with no ability to submit new reviews.

---

##  Architectural Decisions

### 1. Server-Side + Client-Side Hybrid Pagination
Rather than fetching all 200 products upfront on every page load, the app uses **server-side pagination** (`limit` + `skip`) by default. Client-side filtering (price, brand) only fetches the full dataset when those specific filters are active. This keeps initial load fast while still supporting all filter combinations.

### 2. Single `useEffect` for Data Fetching
All fetch logic lives in **one `useEffect`** with `[filters, currentPage]` as the only dependencies. A `useRef` fetch ID counter discards stale responses when the user changes filters rapidly. This prevents the cascading re-render problem (multiple effects triggering each other) that causes duplicate API calls.

### 3. URL-Synced Filter State
Filter state and page number are persisted in the URL via `useSearchParams`. This means:
- Refreshing the page restores your exact filters and page
- The browser back button returns to the exact filtered state after visiting a product detail page
- URLs are shareable

### 4. Component Responsibility Split
| Component | Responsibility |
|---|---|
| `ProductListingPage` | Data fetching, filter state, pagination logic |
| `FilterSidebar` | UI for filters, emits changes upward via `onFilterChange` |
| `ProductCard` | Purely presentational — receives a product, renders it |
| `ProductDetailPage` | Fetches a single product by ID, fully self-contained |

### 5. Tailwind CSS Only
No UI component libraries (MUI, Ant Design, etc.) were used — just Tailwind utility classes — keeping the bundle lean and giving full control over the design. Custom interactions (hover lift, skeleton loaders, add-to-cart flash) are implemented with Tailwind transitions and `useState`.

### 6. TypeScript Interfaces Over `any`
All API responses are typed with explicit interfaces (`Product`, `ProductDetail`, `Filters`, `Review`). This catches shape mismatches at compile time and makes the codebase easier to navigate.

---

## 🔮 Improvements If Given More Time

### Features
- **Search functionality** — Wire the Navbar search bar to `/products/search?q=` and show real-time results
- **Sort options** — Add a sort dropdown (Price: Low to High, High to Low, Rating, Newest) using client-side array sorting
- **Mobile filter drawer** — The sidebar is hidden on mobile (`hidden lg:block`); a slide-in drawer with a filter button would fix this
- **Cart functionality** — Implement a working cart using `useContext` + `useReducer` with localStorage persistence
- **Wishlist / Save for later** — Heart icon on cards to save products across sessions

### Performance
- **TanStack Query** — Replace manual `useEffect` fetch logic with React Query for automatic caching, background refetching, and deduplication
- **Image lazy loading** — Add `loading="lazy"` and blur placeholder via a custom hook to reduce initial paint time
- **Virtualized list** — For very large product sets, use `react-window` to render only visible cards

### Code Quality
- **Custom `useFetch` hook** — Extract the fetch + loading + error pattern into a reusable hook to eliminate repetition between the listing and detail pages
- **Error boundary** — Wrap pages in a React error boundary to catch unexpected runtime errors gracefully
- **Unit tests** — Add Vitest + React Testing Library tests for `FilterSidebar` filter logic and `ProductListingPage` pagination behaviour
- **E2E tests** — Playwright tests for the full user flow: land → filter → paginate → click product → back to filtered list

### UX Polish
- **Skeleton shimmer** on the detail page image gallery
- **Toast notifications** when adding to cart
- **Recently viewed** products section on the listing page
- **Breadcrumb navigation** on the detail page (Home > Category > Product)