import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../lib/CartContext';
import { formatRupiah } from '../lib/data';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4 opacity-50">🛒</div>
        <h2 className="text-2xl font-bold mb-2 text-gray-900">Keranjang masih kosong</h2>
        <p className="text-gray-500 mb-8">Yuk, cari bahan segar untuk dimasak hari ini!</p>
        <Link 
          to="/" 
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-full text-white bg-primary hover:bg-primary/90 shadow-md transition-all active:scale-95"
        >
          Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8 text-gray-900">Keranjang Belanja</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-4">
          {cart.map((item) => (
            <div key={item.productId} className="glass-card flex gap-4 p-4 items-center">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-20 h-20 object-cover rounded-lg bg-gray-100"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 line-clamp-1">{item.name}</h3>
                <p className="text-primary font-bold mt-1">{formatRupiah(item.price)} <span className="text-xs text-gray-500 font-normal">/{item.unit}</span></p>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span className="text-[10px]">🏪</span> {item.marketName}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-gray-200 rounded-full bg-white shadow-sm">
                  <button 
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="p-1.5 text-gray-500 hover:text-primary transition-colors disabled:opacity-50"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="p-1.5 text-gray-500 hover:text-primary transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.productId)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Hapus item"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full md:w-80">
          <div className="glass-card p-6 sticky top-24">
            <h3 className="text-lg font-bold mb-4">Ringkasan Belanja</h3>
            
            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Total Harga ({cart.length} barang)</span>
                <span>{formatRupiah(getCartTotal())}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-3 border-t">
                <span>Total Belanja</span>
                <span className="text-lg text-primary">{formatRupiah(getCartTotal())}</span>
              </div>
            </div>

            <Link 
              to="/checkout" 
              className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-transparent text-base font-bold rounded-full text-white bg-primary hover:bg-primary/90 shadow-md transition-all active:scale-95"
            >
              Lanjut ke Checkout <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
