import { Suspense } from 'react';
import { CheckoutForm } from './CheckoutForm';

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-6 animate-pulse">Loading checkout...</div>}>
      <CheckoutForm />
    </Suspense>
  );
}
