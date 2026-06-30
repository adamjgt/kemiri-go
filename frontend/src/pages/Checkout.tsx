import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Truck, ChevronRight, Loader2, User, Phone } from 'lucide-react';
import { useCart } from '../lib/CartContext';
import { useCheckout } from '../lib/CheckoutContext';
import { calculateShipping } from '../lib/api';
import { formatRupiah } from '../lib/data';

export default function Checkout() {
  const { getCartTotal, cart } = useCart();
  const { checkout, updateCheckout } = useCheckout();
  const navigate = useNavigate();
  const [loadingShipping, setLoadingShipping] = useState(false);

  // Calculate shipping cost via API
  useEffect(() => {
    if (cart.length > 0) {
      setLoadingShipping(true);
      // Use a mock market origin (Pasar Induk Kramat Jati) and user's location
      calculateShipping(-6.2828, 106.869, checkout.latitude, checkout.longitude)
        .then((result) => {
          updateCheckout({
            shippingCost: result.shippingCost,
            estimatedMinutes: result.estimatedMinutes,
          });
          setLoadingShipping(false);
        })
        .catch((err) => {
          console.error('Shipping calculation failed:', err);
          // Fallback to a default shipping cost
          updateCheckout({ shippingCost: 15000, estimatedMinutes: 35 });
          setLoadingShipping(false);
        });
    }
  }, [cart.length]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p>Keranjang kosong. Silakan kembali belanja.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-primary font-bold">Belanja Sekarang</button>
      </div>
    );
  }

  const totalPayment = getCartTotal() + checkout.shippingCost;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Checkout</h1>
      
      <div className="space-y-6">
        {/* Customer Info */}
        <section className="glass-card p-5">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-primary" /> Informasi Pemesan
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={checkout.customerName}
                onChange={(e) => updateCheckout({ customerName: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm"
                placeholder="Masukkan nama lengkap"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> Nomor Telepon
              </label>
              <input
                type="tel"
                value={checkout.customerPhone}
                onChange={(e) => updateCheckout({ customerPhone: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm"
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>
        </section>

        {/* Address Selection */}
        <section className="glass-card p-5">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-primary" /> Alamat Pengiriman
          </h2>
          <div className="bg-gray-100 h-40 rounded-lg mb-4 flex items-center justify-center border border-gray-200 relative overflow-hidden group cursor-pointer">
            <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-colors z-10" />
            <img src={`https://maps.googleapis.com/maps/api/staticmap?center=${checkout.latitude},${checkout.longitude}&zoom=14&size=600x300&maptype=roadmap&markers=color:red%7C${checkout.latitude},${checkout.longitude}&key=MOCK_KEY`} alt="Map mockup" className="w-full h-full object-cover opacity-60" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100"><rect fill="%23e5e7eb" width="100" height="100"/><text fill="%239ca3af" font-family="sans-serif" font-size="5" x="50" y="50" text-anchor="middle">Map Interaktif (Mockup)</text></svg>' }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 bg-white/90 px-4 py-2 rounded-full shadow-sm text-sm font-medium">
              Ubah Titik Lokasi
            </div>
          </div>
          <textarea 
            value={checkout.address}
            onChange={(e) => updateCheckout({ address: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none text-sm"
            rows={2}
          />
        </section>

        {/* Shipping Option */}
        <section className="glass-card p-5">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
            <Truck className="w-5 h-5 text-primary" /> Opsi Pengiriman
          </h2>
          <div className="border border-primary bg-primary/5 rounded-lg p-4 flex justify-between items-center cursor-pointer">
            <div>
              <p className="font-bold text-gray-900">Pengiriman Instan</p>
              <p className="text-sm text-gray-500">
                {loadingShipping ? 'Menghitung...' : `Estimasi tiba ${checkout.estimatedMinutes} menit`}
              </p>
            </div>
            {loadingShipping ? (
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            ) : (
              <p className="font-bold text-gray-900">{formatRupiah(checkout.shippingCost)}</p>
            )}
          </div>
        </section>

        {/* Payment Summary */}
        <section className="glass-card p-5">
          <h2 className="font-bold text-gray-800 mb-4">Ringkasan Pembayaran</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total Harga Barang</span>
              <span>{formatRupiah(getCartTotal())}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Total Ongkos Kirim</span>
              <span>{formatRupiah(checkout.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 pt-3 border-t">
              <span>Total Belanja</span>
              <span className="text-lg text-primary">{formatRupiah(totalPayment)}</span>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-8 flex justify-end">
        <button 
          onClick={() => navigate('/payment')}
          disabled={!checkout.customerName || !checkout.customerPhone || !checkout.address}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 border border-transparent text-base font-bold rounded-full text-white bg-primary hover:bg-primary/90 shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Pilih Pembayaran <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
