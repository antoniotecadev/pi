// Constantes de pagamentos partilhadas entre o painel (cliente) e a API.
import { PAYMENT_METHODS, PREMIUM_PRICE } from '@/lib/premium';

export const PREMIUM_PRICE_KZ = Number(PREMIUM_PRICE.replace(/\D/g, '')) || 2000;

export type PaymentKindValue = 'PAID' | 'COMPLIMENTARY';

export const PAYMENT_METHOD_OPTIONS: { id: string; label: string }[] = [
  ...PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.name.split(' — ')[0] })),
  { id: 'outro', label: 'Outro' },
];

export const PAYMENT_METHOD_IDS = PAYMENT_METHOD_OPTIONS.map((m) => m.id);

export function paymentMethodLabel(id: string) {
  if (id === 'oferta') return 'Oferta';
  return PAYMENT_METHOD_OPTIONS.find((m) => m.id === id)?.label ?? id;
}
