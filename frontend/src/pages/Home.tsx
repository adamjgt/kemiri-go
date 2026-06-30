import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { fetchProducts, fetchCategories } from '../lib/api';
import type { Product, Category } from '../lib/types';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories once on mount
  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => console.error('Failed to load categories:', err));
  }, []);

  // Fetch products when category or search changes
  useEffect(() => {
    setLoading(true);
    setError(null);

    fetchProducts(searchQuery || undefined, activeCategory || undefined)
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Gagal memuat produk');
        setLoading(false);
      });
  }, [activeCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative rounded-2xl overflow-hidden bg-primary/10 mb-8 p-6 sm:p-10 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 border border-primary/20">
        <div className="z-10 relative max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
            Bahan Segar Pasar, <br className="hidden sm:block" />
            <span className="text-primary">Langsung ke Dapur Anda</span>
          </h1>
          <p className="text-gray-600 text-lg mb-6">
            Pesan sayur, daging, dan sembako dari pasar tradisional terdekat. Diantar instan tanpa repot.
          </p>
        </div>
        <div className="text-[120px] leading-none opacity-80 z-10 animate-bounce-slow" style={{ animationDuration: '3s' }}>
          🛒
        </div>
        {/* Background decorations */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-primary/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-orange-400/10 blur-3xl"></div>
      </div>

      {/* Search indicator */}
      {searchQuery && (
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-600">
          <span>Hasil pencarian untuk:</span>
          <span className="font-semibold text-primary">"{searchQuery}"</span>
        </div>
      )}

      {/* Categories */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          Kategori Pilihan
        </h2>
        <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => setActiveCategory(null)}
            className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-200 ${
              activeCategory === null 
                ? 'bg-primary border-primary text-white shadow-md shadow-primary/20' 
                : 'bg-white border-gray-200 text-gray-700 hover:border-primary/50 hover:bg-primary/5'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.name)}
              className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-200 ${
                activeCategory === cat.name 
                  ? 'bg-primary border-primary text-white shadow-md shadow-primary/20' 
                  : 'bg-white border-gray-200 text-gray-700 hover:border-primary/50 hover:bg-primary/5'
              }`}
            >
              <span>{cat.icon}</span>
              <span className="font-medium">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-bold">Produk Segar Terdekat</h2>
          {!loading && <span className="text-sm text-gray-500 font-medium">{products.length} produk</span>}
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-gray-500">Memuat produk...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-50 rounded-2xl border border-dashed border-red-300">
            <span className="text-4xl mb-3 block">❌</span>
            <h3 className="text-lg font-medium text-red-900">{error}</h3>
            <p className="text-red-500 mt-1">Pastikan backend sedang berjalan di port 3000.</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {products.map((product, index) => (
              <div key={product.id} className="animate-in slide-in-from-bottom-4 duration-500" style={{ animationFillMode: 'both', animationDelay: `${index * 0.05}s` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
            <span className="text-4xl mb-3 block">😢</span>
            <h3 className="text-lg font-medium text-gray-900">Tidak ada produk ditemukan</h3>
            <p className="text-gray-500 mt-1">Coba cari kategori lain.</p>
          </div>
        )}
      </div>
    </div>
  );
}
