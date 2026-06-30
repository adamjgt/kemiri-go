import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import Tracking from './pages/Tracking';
import { CartProvider } from './lib/CartContext';
import { CheckoutProvider } from './lib/CheckoutContext';

function App() {
  return (
    <CartProvider>
      <CheckoutProvider>
        <Router>
          <div className="min-h-screen bg-gray-50/50">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/tracking/:orderId" element={<Tracking />} />
              </Routes>
            </main>
          </div>
        </Router>
      </CheckoutProvider>
    </CartProvider>
  );
}

export default App;
