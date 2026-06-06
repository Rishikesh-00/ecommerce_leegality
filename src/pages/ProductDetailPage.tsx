import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

interface Review {
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

interface ProductDetail {
  id: number;
  title: string;
  price: number;
  rating: number;
  thumbnail: string;
  images: string[];
  brand?: string;
  category: string;
  description: string;
  stock: number;
  discountPercentage?: number;
  reviews?: Review[];
  tags?: string[];
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
}

const StarRating = ({
  rating,
  size = "md",
}: {
  rating: number;
  size?: "sm" | "md" | "lg";
}) => {
  const sizes = { sm: "w-3 h-3", md: "w-4 h-4", lg: "w-5 h-5" };
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`${sizes[size]} ${
            star <= Math.floor(rating)
              ? "text-amber-400 fill-amber-400"
              : star - 0.5 <= rating
              ? "text-amber-400 fill-amber-200"
              : "text-gray-200 fill-gray-200"
          }`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span
        className={`${
          size === "sm" ? "text-xs" : "text-sm"
        } text-gray-500 ml-1`}
      >
        {rating.toFixed(1)}
      </span>
    </div>
  );
};

const SkeletonLoader = () => (
  <div className="animate-pulse">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="space-y-3">
        <div className="h-96 bg-gray-200 rounded-2xl" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-20 h-20 bg-gray-200 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-4 pt-2">
        <div className="h-4 bg-gray-200 rounded w-24" />
        <div className="h-8 bg-gray-200 rounded w-3/4" />
        <div className="h-5 bg-gray-200 rounded w-32" />
        <div className="h-10 bg-gray-200 rounded w-28" />
        <div className="space-y-2 pt-2">
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
          <div className="h-4 bg-gray-200 rounded w-4/6" />
        </div>
      </div>
    </div>
  </div>
);

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`https://dummyjson.com/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json();
        setProduct(data);
        setSelectedImage(0);
      } catch (err) {
        setError("Failed to load product. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const originalPrice = product?.discountPercentage
    ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition group"
        >
          <span className="w-8 h-8 bg-white border border-gray-200 rounded-xl flex items-center justify-center group-hover:border-indigo-300 group-hover:bg-indigo-50 transition shadow-sm">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </span>
          Back to Products
        </button>

        {error && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-rose-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
                />
              </svg>
            </div>
            <p className="text-gray-700 font-medium">{error}</p>
            <button
              onClick={() => navigate("/")}
              className="mt-4 px-5 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition"
            >
              Go Home
            </button>
          </div>
        )}

        {loading && !error && (
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <SkeletonLoader />
          </div>
        )}

      
        {!loading && !error && product && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            
              <div className="p-8 bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-100">
               
                <div className="relative bg-white rounded-2xl overflow-hidden aspect-square flex items-center justify-center shadow-sm border border-gray-100">
                  <img
                    src={product.images?.[selectedImage] ?? product.thumbnail}
                    alt={product.title}
                    className="w-full h-full object-contain p-6 transition-all duration-300"
                  />
                  {product.discountPercentage &&
                    product.discountPercentage > 5 && (
                      <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        -{Math.round(product.discountPercentage)}% OFF
                      </span>
                    )}
                  {product.stock <= 5 && product.stock > 0 && (
                    <span className="absolute top-4 right-4 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      Only {product.stock} left!
                    </span>
                  )}
                </div>

                {product.images && product.images.length > 1 && (
                  <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
                    {product.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                          selectedImage === idx
                            ? "border-indigo-500 shadow-md"
                            : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${product.title} ${idx + 1}`}
                          className="w-full h-full object-contain p-1"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-8 flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                  {product.brand && (
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                      {product.brand}
                    </span>
                  )}
                  <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full capitalize">
                    {product.category.replace(/-/g, " ")}
                  </span>
                </div>

                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight mb-3">
                  {product.title}
                </h1>

                <div className="flex items-center gap-3 mb-4">
                  <StarRating rating={product.rating} size="lg" />
                  {product.reviews && (
                    <span className="text-sm text-gray-500">
                      ({product.reviews.length} reviews)
                    </span>
                  )}
                </div>

                <div className="flex items-end gap-3 mb-6">
                  <span className="text-4xl font-extrabold text-gray-900">
                    ${product.price.toFixed(2)}
                  </span>
                  {originalPrice && (
                    <span className="text-lg text-gray-400 line-through mb-1">
                      ${originalPrice}
                    </span>
                  )}
                  {product.discountPercentage && product.discountPercentage > 5 && (
                    <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg mb-1">
                      Save ${(Number(originalPrice) - product.price).toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Description
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    {product.description}
                  </p>
                </div>

                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                  {product.warrantyInformation && (
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <p className="text-xs text-gray-400 font-medium mb-0.5">Warranty</p>
                      <p className="text-gray-700 font-medium">{product.warrantyInformation}</p>
                    </div>
                  )}
                  {product.shippingInformation && (
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <p className="text-xs text-gray-400 font-medium mb-0.5">Shipping</p>
                      <p className="text-gray-700 font-medium">{product.shippingInformation}</p>
                    </div>
                  )}
                  {product.returnPolicy && (
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 col-span-2">
                      <p className="text-xs text-gray-400 font-medium mb-0.5">Return Policy</p>
                      <p className="text-gray-700 font-medium">{product.returnPolicy}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-6">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      product.stock > 10
                        ? "bg-emerald-500"
                        : product.stock > 0
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      product.stock > 10
                        ? "text-emerald-700"
                        : product.stock > 0
                        ? "text-amber-700"
                        : "text-red-600"
                    }`}
                  >
                    {product.stock > 10
                      ? "In Stock"
                      : product.stock > 0
                      ? `Only ${product.stock} left`
                      : "Out of Stock"}
                  </span>
                </div>

                <div className="flex gap-3 mt-auto">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className={`flex-1 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                      addedToCart
                        ? "bg-emerald-500 text-white scale-95"
                        : product.stock === 0
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-indigo-200 active:scale-95"
                    }`}
                  >
                    {addedToCart ? "✓ Added to Cart!" : "Add to Cart"}
                  </button>
                  <button
                    disabled={product.stock === 0}
                    className="flex-1 py-3.5 rounded-xl font-semibold text-sm border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>

            {product.reviews && product.reviews.length > 0 && (
              <div className="border-t border-gray-100 px-8 py-8">
                <h2 className="text-lg font-bold text-gray-900 mb-6">
                  Customer Reviews
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    ({product.reviews.length})
                  </span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.reviews.map((review, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-2xl p-5 border border-gray-100"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-sm font-bold text-indigo-600">
                              {review.reviewerName?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {review.reviewerName}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(review.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </p>
                          </div>
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed mt-2">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}