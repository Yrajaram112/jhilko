'use client';

import { LocationPicker } from '@/components/checkout/LocationPicker';
import { apiPost, apiPostIdempotent } from '@/lib/api';
import { getIdempotencyKey } from '@/lib/idempotency';
import { submitEsewaForm } from '@/lib/payments';
import { formatNpr } from '@/lib/utils';
import { useCartStore } from '@/stores/cartStore';
import { useCityStore } from '@/stores/cityStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { createOrderSchema, type CreateOrderInput } from '@jhilko/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const checkoutFormSchema = createOrderSchema
  .omit({ items: true, citySlug: true, paymentMethod: true, isSurprise: true })
  .extend({
    isSurprise: z.boolean(),
    paymentMethod: z.enum(['esewa', 'khalti', 'cod']),
  });

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, citySlug: cartCity, clear } = useCartStore();
  const { city } = useCityStore();
  const citySlug = cartCity ?? city?.slug ?? 'butwal';
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      recipientName: '',
      recipientPhone: '',
      recipientAddress: '',
      recipientLandmark: '',
      senderName: '',
      senderPhone: '',
      senderMessage: '',
      isSurprise: false,
      deliverySlot: 'afternoon',
      paymentMethod: 'esewa',
    },
  });

  const isSurprise = form.watch('isSurprise');
  const paymentMethod = form.watch('paymentMethod');
  const deliveryFee = 100;
  const total = Math.max(0, subtotal() + deliveryFee - promoDiscount);

  async function applyPromo() {
    if (!promoCode.trim()) return;
    setPromoMessage(null);
    try {
      const res = await apiPost<{ discount: number; code: string }>('/promos/validate', {
        code: promoCode.trim(),
        citySlug,
        subtotal: subtotal(),
        deliveryFee,
      });
      setPromoDiscount(res.data?.discount ?? 0);
      setPromoMessage(`Applied ${res.data?.code} — saved ${formatNpr(res.data?.discount ?? 0)}`);
    } catch (e) {
      setPromoDiscount(0);
      setPromoMessage(e instanceof Error ? e.message : 'Invalid promo');
    }
  }

  async function onSubmit(values: CheckoutFormValues) {
    if (items.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload: CreateOrderInput = {
        citySlug,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          customNote: i.customNote,
        })),
        ...values,
        recipientLat: coords.lat,
        recipientLng: coords.lng,
        ...(promoDiscount > 0 && promoCode.trim()
          ? { promoCode: promoCode.trim().toUpperCase() }
          : {}),
      };

      const orderRes = await apiPost<{
        id: string;
        orderNumber: string;
        status: string;
      }>('/orders', payload);

      const orderId = orderRes.data!.id;

      if (values.paymentMethod === 'cod') {
        clear();
        sessionStorage.setItem('jhilko-guest-phone', values.senderPhone);
        router.push(
          `/checkout/success?orderId=${orderId}&phone=${encodeURIComponent(values.senderPhone)}`,
        );
        return;
      }

      const idempotencyKey = getIdempotencyKey();
      const payRes = await apiPostIdempotent<{
        gateway: string;
        esewa?: { url: string; params: Record<string, string | number> };
        khalti?: { paymentUrl: string };
      }>(`/orders/${orderId}/payments/initiate`, { paymentMethod: values.paymentMethod }, idempotencyKey);

      clear();

      if (payRes.data?.esewa) {
        submitEsewaForm(payRes.data.esewa.url, payRes.data.esewa.params);
        return;
      }

      if (payRes.data?.khalti?.paymentUrl) {
        window.location.href = payRes.data.khalti.paymentUrl;
        return;
      }

      router.push(`/checkout/success?orderId=${orderId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="p-6 text-center">
        <p>Your cart is empty.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 px-4 py-6">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <p className="text-sm text-text-muted">Delivering to {citySlug}</p>

      <section className="space-y-3">
        <h2 className="font-semibold">Recipient</h2>
        <input
          {...form.register('recipientName')}
          placeholder="Recipient name"
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        />
        <input
          {...form.register('recipientPhone')}
          placeholder="Recipient phone (98XXXXXXXX)"
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        />
        <label className="flex items-center gap-3 rounded-2xl border border-brand-primary/20 bg-brand-primary/5 p-4">
          <input type="checkbox" {...form.register('isSurprise')} className="h-5 w-5" />
          <span>
            <span className="font-medium">It&apos;s a surprise! 🎁</span>
            <span className="block text-sm text-text-muted">
              We&apos;ll SMS them a link to confirm their address — don&apos;t enter it now.
            </span>
          </span>
        </label>
        {!isSurprise && (
          <LocationPicker
            address={form.watch('recipientAddress') ?? ''}
            landmark={form.watch('recipientLandmark') ?? ''}
            lat={coords.lat}
            lng={coords.lng}
            onAddressChange={(v) => form.setValue('recipientAddress', v)}
            onLandmarkChange={(v) => form.setValue('recipientLandmark', v)}
            onCoordsChange={(lat, lng) => setCoords({ lat, lng })}
          />
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Sender (you)</h2>
        <input
          {...form.register('senderName')}
          placeholder="Your name"
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        />
        <input
          {...form.register('senderPhone')}
          placeholder="Your phone"
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        />
        <textarea
          {...form.register('senderMessage')}
          placeholder="Message for the gift card (optional)"
          rows={2}
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        />
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Delivery</h2>
        <select
          {...form.register('deliverySlot')}
          className="w-full rounded-2xl border border-gray-200 px-4 py-2.5"
        >
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Evening</option>
        </select>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Payment</h2>
        {(['esewa', 'khalti', 'cod'] as const).map((method) => (
          <label
            key={method}
            className={`glass-card flex cursor-pointer items-center gap-3 p-4 ${
              paymentMethod === method ? 'ring-2 ring-brand-primary' : ''
            }`}
          >
            <input
              type="radio"
              value={method}
              {...form.register('paymentMethod')}
              className="h-4 w-4"
            />
            <span className="font-medium capitalize">
              {method === 'cod' ? 'Cash on Delivery' : method}
            </span>
          </label>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Promo code</h2>
        <div className="flex gap-2">
          <input
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="DASHAIN10"
            className="flex-1 rounded-2xl border border-gray-200 px-4 py-2.5 uppercase"
          />
          <button
            type="button"
            onClick={() => void applyPromo()}
            className="rounded-2xl border border-brand-primary px-4 py-2.5 text-sm font-medium text-brand-primary"
          >
            Apply
          </button>
        </div>
        {promoMessage && (
          <p className={`text-sm ${promoDiscount > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {promoMessage}
          </p>
        )}
      </section>

      <div className="glass-card space-y-2 p-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatNpr(subtotal())}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Delivery</span>
          <span>{formatNpr(deliveryFee)}</span>
        </div>
        {promoDiscount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Promo discount</span>
            <span>-{formatNpr(promoDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-gray-100 pt-2 text-lg font-semibold">
          <span>Total</span>
          <span className="text-brand-primary">{formatNpr(total)}</span>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-brand-primary py-4 font-semibold text-white disabled:opacity-60"
      >
        {loading ? 'Processing...' : `Place order — ${formatNpr(total)}`}
      </button>
    </form>
  );
}
