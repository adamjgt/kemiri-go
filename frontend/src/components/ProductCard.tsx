import { Plus } from 'lucide-react';
import { useCart } from '../lib/CartContext';
import { formatRupiah } from '../lib/data';
import type { Product } from '../lib/types';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  const isOutOfStock = product.stockStatus === 'habis';
  
  // Map lowercase DB status to display label
  const stockLabel = product.stockStatus === 'tersedia' ? 'Tersedia' 
    : product.stockStatus === 'menipis' ? 'Menipis' 
    : 'Habis';

  const stockBadgeClass = product.stockStatus === 'tersedia' ? 'bg-green-500/90' 
    : product.stockStatus === 'menipis' ? 'bg-orange-500/90' 
    : 'bg-red-500/90';
  
  return (
    <div className="glass-card overflow-hidden group flex flex-col h-full">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img 
          src={product.image} 
          alt={product.name}
          className={`object-cover w-full h-full transition-transform duration-500 group-hover:scale-110 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md text-white shadow-sm backdrop-blur-sm ${stockBadgeClass}`}>
            {stockLabel}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3 pt-8">
           <p className="text-white text-xs font-medium truncate flex items-center gap-1">
             <span className="text-[10px]">🏪</span> {product.market.name}
           </p>
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 line-clamp-2 min-h-[3rem] leading-snug">
          {product.name}
        </h3>
        
        <div className="mt-auto pt-3 flex items-end justify-between">
          <div>
            <p className="text-primary font-bold text-lg leading-none">
              {formatRupiah(product.price)}
            </p>
            <p className="text-xs text-gray-500 mt-1">/{product.unit}</p>
          </div>
          
          <button
            onClick={() => addToCart(product)}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-full transition-all active:scale-95 ${
              isOutOfStock 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-primary/10 text-primary hover:bg-primary hover:text-white shadow-sm hover:shadow'
            }`}
            aria-label="Tambah ke keranjang"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
