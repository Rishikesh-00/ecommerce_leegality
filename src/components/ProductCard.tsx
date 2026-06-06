import { useNavigate } from "react-router-dom";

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

interface ProductCardProps {
  product: Product;
}

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.floor(rating)
              ? "text-amber-400 fill-amber-400"
              : star - 0.5 <= rating
              ? "text-amber-400 fill-amber-200"
              : "text-gray-300 fill-gray-200"
          }`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs text-gray-500 ml-0.5">({rating.toFixed(1)})</span>
    </div>
  );
};

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-pointer
        shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-out"
    >
  
      <div className="relative bg-gray-50 overflow-hidden h-48">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
        />
        {product.discountPercentage && product.discountPercentage > 5 && (
          <span className="absolute top-3 left-3 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
  
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/5 transition-all duration-300 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white text-slate-700 text-xs font-semibold px-4 py-2 rounded-full shadow-md border border-gray-200">
            View Details
          </span>
        </div>
      </div>

      <div className="p-4">
        {product.brand && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-indigo-500 mb-1">
            {product.brand}
          </p>
        )}
        <h3 className="text-sm font-semibold text-gray-800 leading-tight mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {product.title}
        </h3>
        <StarRating rating={product.rating} />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            ${product.price.toFixed(2)}
          </span>
          <span className="text-[10px] text-gray-400 capitalize bg-gray-100 px-2 py-0.5 rounded-full">
            {product.category}
          </span>
        </div>
      </div>
    </div>
  );
}