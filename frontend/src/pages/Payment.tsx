import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Wallet, QrCode, CheckCircle2, Loader2 } from 'lucide-react';
import { useCart } from '../lib/CartContext';
import { useCheckout } from '../lib/CheckoutContext';
import { createOrder, payOrder } from '../lib/api';
import { formatRupiah } from '../lib/data';
import type { CreateOrderPayload } from '../lib/types';

export default function Payment() {
  const { getCartTotal, cart, clearCart } = useCart();
  const { checkout, updateCheckout } = useCheckout();
  const navigate = useNavigate();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPayment = getCartTotal() + checkout.shippingCost;

  const paymentMethods = [
    { id: 'qris', name: 'QRIS', icon: <QrCode className="w-6 h-6" />, desc: 'Scan QR code dengan aplikasi e-Wallet / M-Banking' },
    { id: 'gopay', name: 'GoPay', icon: <Wallet className="w-6 h-6 text-blue-500" />, desc: 'Bayar instan dengan GoPay' },
    { id: 'ovo', name: 'OVO', icon: <Wallet className="w-6 h-6 text-purple-500" />, desc: 'Bayar instan dengan OVO' },
    { id: 'dana', name: 'DANA', icon: <Wallet className="w-6 h-6 text-sky-500" />, desc: 'Bayar instan dengan DANA' },
    { id: 'va_bca', name: 'Virtual Account BCA', icon: <CreditCard className="w-6 h-6 text-blue-600" />, desc: 'Transfer via VA BCA' },
    { id: 'va_mandiri', name: 'Virtual Account Mandiri', icon: <CreditCard className="w-6 h-6 text-yellow-600" />, desc: 'Transfer via VA Mandiri' },
  ];

  const handlePay = async () => {
    if (!selectedMethod) return;
    setIsProcessing(true);
    setError(null);

    try {
      // Build order payload
      const payload: CreateOrderPayload = {
        customerName: checkout.customerName,
        customerPhone: checkout.customerPhone,
        address: checkout.address,
        latitude: checkout.latitude,
        longitude: checkout.longitude,
        shippingCost: checkout.shippingCost,
        paymentMethod: selectedMethod as CreateOrderPayload['paymentMethod'],
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      // 1. Create the order
      const { order } = await createOrder(payload);

      // 2. Process payment (mock)
      await payOrder(order.id);

      // 3. Store orderId and clear cart
      updateCheckout({ orderId: order.id, paymentMethod: selectedMethod });
      clearCart();

      setIsProcessing(false);
      setIsSuccess(true);

      // Redirect to tracking
      setTimeout(() => {
        navigate(`/tracking/${order.id}`);
      }, 2000);
    } catch (err) {
      setIsProcessing(false);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat membuat pesanan');
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center animate-in zoom-in duration-300">
        <CheckCircle2 className="w-24 h-24 mx-auto text-green-500 mb-6" />
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Pembayaran Berhasil!</h2>
        <p className="text-gray-500 mb-8">Pesanan Anda sedang kami proses.</p>
        <p className="text-sm text-gray-400 animate-pulse">Mengalihkan ke halaman pelacakan...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Pilih Pembayaran</h1>
      
      <div className="glass-card p-5 mb-8 text-center bg-primary/5 border-primary/20">
        <p className="text-gray-600 mb-1">Total Tagihan</p>
        <p className="text-3xl font-bold text-primary">{formatRupiah(totalPayment)}</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 mb-6 text-sm">
          ❌ {error}
        </div>
      )}

      <div className="space-y-4 mb-8">
        {paymentMethods.map((method) => (
          <div 
            key={method.id}
            onClick={() => setSelectedMethod(method.id)}
            className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-4 ${
              selectedMethod === method.id 
                ? 'border-primary bg-primary/5 shadow-md' 
                : 'border-gray-200 hover:border-primary/50 bg-white'
            }`}
          >
            <div className="p-3 bg-gray-50 rounded-lg">
              {method.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{method.name}</h3>
              <p className="text-sm text-gray-500">{method.desc}</p>
            </div>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              selectedMethod === method.id ? 'border-primary' : 'border-gray-300'
            }`}>
              {selectedMethod === method.id && <div className="w-3 h-3 rounded-full bg-primary" />}
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={handlePay}
        disabled={!selectedMethod || isProcessing}
        className="w-full flex items-center justify-center gap-2 py-4 text-lg font-bold rounded-full text-white bg-primary hover:bg-primary/90 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> Memproses...
          </>
        ) : (
          'Bayar Sekarang'
        )}
      </button>
    </div>
  );
}
