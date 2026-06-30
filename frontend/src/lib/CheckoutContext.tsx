import { createContext, useContext, useState, type ReactNode } from 'react';

type CheckoutData = {
  customerName: string;
  customerPhone: string;
  address: string;
  latitude: number;
  longitude: number;
  shippingCost: number;
  estimatedMinutes: number;
  paymentMethod: string;
  orderId: number | null;
};

type CheckoutContextType = {
  checkout: CheckoutData;
  updateCheckout: (data: Partial<CheckoutData>) => void;
  resetCheckout: () => void;
};

const defaultCheckout: CheckoutData = {
  customerName: '',
  customerPhone: '',
  address: 'Jl. Jend. Sudirman No.Kav 10-11, Jakarta Pusat',
  latitude: -6.2088,
  longitude: 106.8456,
  shippingCost: 0,
  estimatedMinutes: 0,
  paymentMethod: '',
  orderId: null,
};

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

export const CheckoutProvider = ({ children }: { children: ReactNode }) => {
  const [checkout, setCheckout] = useState<CheckoutData>({ ...defaultCheckout });

  const updateCheckout = (data: Partial<CheckoutData>) => {
    setCheckout((prev) => ({ ...prev, ...data }));
  };

  const resetCheckout = () => setCheckout({ ...defaultCheckout });

  return (
    <CheckoutContext.Provider value={{ checkout, updateCheckout, resetCheckout }}>
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error('useCheckout must be used within a CheckoutProvider');
  }
  return context;
};
