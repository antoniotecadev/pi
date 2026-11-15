// ──────────────────────────────────────────────────────────────
// lib/premium.ts — Dados do plano Premium e do pagamento
//
// A activação é sempre feita pelo administrador em /admin/users
// ("Conceder"), que regista o pagamento na tabela Payment. O estado
// Premium é decidido apenas pelo servidor (sessão + base de dados).
// ──────────────────────────────────────────────────────────────

export type PaymentMethod = 'express' | 'bci' | 'bai' | 'unitel' | 'paypal';

export interface PaymentMethodData {
  id: PaymentMethod;
  name: string;
  icon: string;
  details: string[];
  isInstant: boolean;
  badge?: string;
}

// ──────────────────────────────────────────────────────────────
// 1. MÉTODOS DE PAGAMENTO DISPONÍVEIS
// ──────────────────────────────────────────────────────────────

export const PAYMENT_METHODS: PaymentMethodData[] = [
  {
    id: 'express',
    name: 'Multicaixa Express',
    icon: 'mobile',
    isInstant: true,
    badge: 'Instantâneo',
    details: [
      'Número: +244 932 359 808',
      'Titular: António José Buio Teca',
    ],
  },
  {
    id: 'bci',
    name: 'BCI — Banco de Comércio e Indústria',
    icon: 'bank',
    isInstant: false,
    badge: 'Bancário',
    details: [
      'IBAN: AO06 0005 0000 4285 7705 1019 7',
      'Titular: ANTONIO JOSE BUIO TECA',
    ],
  },
  {
    id: 'bai',
    name: 'BAI — Banco Angolano de Investimentos',
    icon: 'bank',
    isInstant: false,
    badge: 'Bancário',
    details: [
      'IBAN: AO06 0040 0000 2048 7492 1010 2',
      'Titular: ANTONIO JOSE BUIO TECA',
    ],
  },
  {
    id: 'unitel',
    name: 'Unitel Money',
    icon: 'mobile',
    isInstant: true,
    badge: 'Instantâneo',
    details: [
      'Entidade: 00930',
      'Referência: 932 359 808',
    ],
  },
  {
    id: 'paypal',
    name: 'PayPal África',
    icon: 'global',
    isInstant: true,
    badge: 'Instantâneo',
    details: [
      'Entidade: 10116',
      'Referência: 932 359 808',
    ],
  },
];

export const PREMIUM_PRICE = '1000 Kz';

/** Referência que o candidato indica na descrição da transferência. */
export function generatePaymentReference(phone: string): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const cleanPhone = phone.replace(/\D/g, '').slice(-9);
  return `PREM-${cleanPhone}-${day}${month}`;
}

const WHATSAPP_NUMBER = '244932359808';

/** Abre o WhatsApp do suporte com a mensagem já preenchida. */
export function openWhatsApp(message: string): void {
  const encoded = encodeURIComponent(message);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank');
}
