import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, ShoppingBag, Truck, CheckCircle2, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';
import { formatRupiah } from '../lib/data';
import { getOrder } from '../lib/api';
import type { Order } from '../lib/types';

export default function Tracking() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showReplacementPrompt, setShowReplacementPrompt] = useState(false);
  const [replaced, setReplaced] = useState(false);

  // Fetch order from API
  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        const data = await getOrder(Number(orderId));
        setOrder(data);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat pesanan');
        setLoading(false);
      }
    };

    fetchOrder();

    // Poll order status every 10 seconds
    const interval = setInterval(async () => {
      try {
        const data = await getOrder(Number(orderId));
        setOrder(data);
      } catch {
        // silently ignore polling errors
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [orderId]);

  // Simulate order progression for demo purposes
  useEffect(() => {
    if (!order) return;

    // Simulate replacement prompt after 6 seconds if order is paid/shopping
    if (order.status === 'paid' || order.status === 'shopping') {
      const timer = setTimeout(() => {
        setShowReplacementPrompt(true);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, [order?.status]);

  const handleReplacement = (accept: boolean) => {
    setShowReplacementPrompt(false);
    if (accept) {
      setReplaced(true);
    }
  };

  const steps = [
    { id: 'paid', label: 'Pesanan Diterima', icon: <Package className="w-5 h-5" /> },
    { id: 'shopping', label: 'Sedang Dibelanjakan', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'delivering', label: 'Sedang Dikirim', icon: <Truck className="w-5 h-5" /> },
  ];

  const getStepStatus = (stepId: string) => {
    if (!order) return 'pending';
    const statusOrder = ['paid', 'shopping', 'delivering', 'completed'];
    const currentIndex = statusOrder.indexOf(order.status);
    const stepIndex = statusOrder.indexOf(stepId);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Memuat detail pesanan...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <span className="text-4xl mb-3 block">❌</span>
        <h3 className="text-lg font-medium text-red-900">{error || 'Pesanan tidak ditemukan'}</h3>
        <Link to="/" className="text-primary font-bold hover:underline mt-4 inline-block">Kembali ke Beranda</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Status Pesanan</h1>
        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold border border-primary/20">
          ORD-{String(order.id).padStart(6, '0')}
        </span>
      </div>

      {/* Order Info */}
      <div className="glass-card p-5 mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Pelanggan</p>
            <p className="font-semibold text-gray-800">{order.customerName}</p>
          </div>
          <div>
            <p className="text-gray-500">Telepon</p>
            <p className="font-semibold text-gray-800">{order.customerPhone}</p>
          </div>
          <div className="col-span-2">
            <p className="text-gray-500">Alamat</p>
            <p className="font-semibold text-gray-800">{order.address}</p>
          </div>
          <div>
            <p className="text-gray-500">Total Belanja</p>
            <p className="font-bold text-primary">{formatRupiah(order.totalAmount + order.shippingCost)}</p>
          </div>
          <div>
            <p className="text-gray-500">Pembayaran</p>
            <p className="font-semibold text-gray-800 uppercase">{order.paymentMethod?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Order Items */}
      {order.items && order.items.length > 0 && (
        <div className="glass-card p-5 mb-6">
          <h3 className="font-bold text-gray-800 mb-3">Barang Pesanan</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                  {item.product && (
                    <img src={item.product.image} alt={item.product.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                  )}
                  <div>
                    <p className="font-medium text-gray-800">{item.product?.name || `Product #${item.productId}`}</p>
                    <p className="text-gray-500">{item.quantity}x @ {formatRupiah(item.price)}</p>
                  </div>
                </div>
                <p className="font-semibold text-gray-800">{formatRupiah(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="glass-card p-6 mb-8 relative">
        <div className="absolute left-10 top-10 bottom-10 w-0.5 bg-gray-200 z-0"></div>
        <div className="space-y-8 relative z-10">
          {steps.map((step) => {
            const stepStatus = getStepStatus(step.id);
            return (
              <div key={step.id} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-500 ${
                  stepStatus === 'completed' ? 'bg-primary border-primary text-white' :
                  stepStatus === 'active' ? 'bg-white border-primary text-primary animate-pulse' :
                  'bg-white border-gray-300 text-gray-300'
                }`}>
                  {stepStatus === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : step.icon}
                </div>
                <div>
                  <h3 className={`font-bold ${stepStatus === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>
                    {step.label}
                  </h3>
                  {stepStatus === 'active' && step.id === 'shopping' && !showReplacementPrompt && (
                    <p className="text-sm text-gray-500 mt-1">Shopper sedang mencari barang Anda di pasar...</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Replacement Prompt UI */}
      {showReplacementPrompt && (
        <div className="glass-card border-orange-300 bg-orange-50/80 p-6 mb-8 animate-in slide-in-from-bottom-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Oops, Ada Barang Kosong!</h3>
              <p className="text-gray-600 text-sm mt-1 mb-4">
                Shopper melaporkan bahwa <strong>Sayur Bayam Segar</strong> di pasar sedang kosong. Apakah Anda setuju diganti dengan merek/jenis lain yang setara?
              </p>
              
              <div className="bg-white rounded-lg p-3 border border-orange-200 mb-4 flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-500">Rekomendasi Pengganti:</p>
                  <p className="font-semibold text-gray-800">Sayur Kangkung Segar</p>
                </div>
                <span className="text-primary font-bold">{formatRupiah(5000)}</span>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => handleReplacement(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Refund Dana
                </button>
                <button 
                  onClick={() => handleReplacement(true)}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors shadow-sm"
                >
                  Ya, Ganti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mock Map for Delivery */}
      {order.status === 'delivering' && (
        <div className="glass-card p-4 mb-8 animate-in fade-in zoom-in duration-500">
           <div className="bg-gray-100 h-48 rounded-lg mb-4 flex items-center justify-center border border-gray-200 overflow-hidden relative">
            <img src={`https://maps.googleapis.com/maps/api/staticmap?center=${order.latitude || -6.2088},${order.longitude || 106.8456}&zoom=15&size=600x300&maptype=roadmap&markers=color:blue%7C${order.latitude || -6.2088},${order.longitude || 106.8456}&markers=color:green%7C-6.21,106.85&path=color:0x0000ff|weight:5|${order.latitude || -6.2088},${order.longitude || 106.8456}|-6.21,106.85&key=MOCK_KEY`} alt="Delivery tracking map" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100"><rect fill="%23e5e7eb" width="100" height="100"/><text fill="%239ca3af" font-family="sans-serif" font-size="5" x="50" y="50" text-anchor="middle">Live Tracking (Mockup)</text></svg>' }} />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm text-xs font-bold text-gray-700 flex items-center gap-1.5 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span> Live Tracking
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Kurir sedang menuju ke lokasi Anda</p>
              <p className="font-bold text-gray-900 mt-1">Estimasi tiba: 12 menit</p>
            </div>
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <Truck className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {replaced && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg border border-green-200 flex items-center gap-2 mb-8 text-sm">
          <RefreshCw className="w-4 h-4" /> Barang pengganti berhasil ditambahkan ke keranjang belanjaan Anda.
        </div>
      )}
      
      <div className="text-center mt-8">
          <Link to="/" className="text-primary font-bold hover:underline">Kembali ke Beranda</Link>
      </div>
    </div>
  );
}
