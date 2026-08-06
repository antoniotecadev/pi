// ──────────────────────────────────────────────────────────────
// lib/premium.ts — Lógica de Activação Premium
// ──────────────────────────────────────────────────────────────

export interface PremiumActivation {
  code: string;
  phone: string;
  bi: string;
  name: string;
  plan: 'premium';
  price: string;
  activatedAt: string;
  expiresAt: string | null; // null = durante o ciclo do concurso
  devices: DeviceInfo[];
  method: PaymentMethod;
}

// Número máximo de dispositivos permitidos
export const MAX_DEVICES = 2;

export interface DeviceInfo {
  fingerprint: string;
  type: 'pc' | 'phone';
  lastAccess: string;
}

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
    icon: '📱',
    isInstant: true,
    badge: '⚡ Instantâneo',
    details: [
      'Número: +244 932 359 808',
      'Titular: António José Buio Teca',
    ],
  },
  {
    id: 'bci',
    name: 'BCI — Banco de Comércio e Indústria',
    icon: '🏦',
    isInstant: false,
    badge: '🏦 Bancário',
    details: [
      'IBAN: AO06 0005 0000 4285 7705 1019 7',
      'Titular: ANTONIO JOSE BUIO TECA',
    ],
  },
  {
    id: 'bai',
    name: 'BAI — Banco Angolano de Investimentos',
    icon: '🏦',
    isInstant: false,
    badge: '🏦 Bancário',
    details: [
      'IBAN: AO06 0040 0000 2048 7492 1010 2',
      'Titular: ANTONIO JOSE BUIO TECA',
    ],
  },
  {
    id: 'unitel',
    name: 'Unitel Money',
    icon: '📱',
    isInstant: true,
    badge: '⚡ Instantâneo',
    details: [
      'Entidade: 00930',
      'Referência: 932 359 808',
    ],
  },
  {
    id: 'paypal',
    name: 'PayPal África',
    icon: '🌍',
    isInstant: true,
    badge: '⚡ Instantâneo',
    details: [
      'Entidade: 10116',
      'Referência: 932 359 808',
    ],
  },
];

export const PREMIUM_PRICE = '500 Kz';

// ──────────────────────────────────────────────────────────────
// 2. DEVICE FINGERPRINT
// ──────────────────────────────────────────────────────────────

export function generateDeviceFingerprint(): string {
  if (typeof window === 'undefined') return 'server';
  
  const components = [
    navigator.userAgent,
    navigator.language,
    navigator.platform,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency,
    (navigator as any).deviceMemory || '',
  ];
  
  const raw = components.join('|||');
  return simpleHash(raw);
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'fp_' + Math.abs(hash).toString(36).substring(0, 12);
}

export function detectDeviceType(): 'pc' | 'phone' {
  if (typeof window === 'undefined') return 'pc';
  return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'phone' : 'pc';
}

// ──────────────────────────────────────────────────────────────
// 3. GERAÇÃO DE REFERÊNCIA DE PAGAMENTO
// ──────────────────────────────────────────────────────────────

export function generatePaymentReference(phone: string): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const cleanPhone = phone.replace(/\D/g, '').slice(-9);
  return `PREM-${cleanPhone}-${day}${month}`;
}

// ──────────────────────────────────────────────────────────────
// 4. MENSAGEM WHATSAPP
// ──────────────────────────────────────────────────────────────

const WHATSAPP_NUMBER = '244932359808';

export function getWhatsAppUrl(): string {
  return `https://wa.me/${WHATSAPP_NUMBER}`;
}

export function generateWhatsAppMessage(params: {
  reference: string;
  name: string;
  bi: string;
  phone: string;
  method: PaymentMethod;
  methodName: string;
}): string {
  const method = PAYMENT_METHODS.find(m => m.id === params.method);
  const isInstant = method?.isInstant ?? false;
  
  const lines = [
    '*ACTIVAÇÃO PREMIUM — Preparação Inteligente*',
    '',
    `REF: ${params.reference}`,
    `Nome: ${params.name}`,
    `BI: ${params.bi}`,
    `Tel: ${params.phone}`,
    `Plano: Premium (${PREMIUM_PRICE})`,
    `Método: ${params.methodName}`,
    '',
    isInstant
      ? '⚡ Pagamento instantâneo — código enviado em minutos'
      : '⏳ Transferência entre bancos: até 24h para confirmação',
    '',
    'Anexo o comprovativo de pagamento.',
  ];
  
  return lines.join('\n');
}

export function openWhatsApp(message: string): void {
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  window.open(url, '_blank');
}

// ──────────────────────────────────────────────────────────────
// 5. ACTIVAÇÃO PREMIUM (localStorage + BD)
// ──────────────────────────────────────────────────────────────

const STORAGE_KEY = 'preparacao_premium';
const USER_KEY = 'preparacao_user';

export interface PremiumUser {
  id: string;
  phone: string;
  bi: string | null;
  name: string | null;
  isPremium: boolean;
  role: string;
}

function readStoredUser(): PremiumUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeStoredUser(user: PremiumUser) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Premium activo se a conta (BD) o indica, ou por registo local legado.
 * A fonte principal é a BD sincronizada através de /api/auth/me.
 */
export function isPremiumActive(): boolean {
  if (typeof window === 'undefined') return false;

  const user = readStoredUser();
  if (user?.isPremium) return true;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data: PremiumActivation = JSON.parse(raw);
    if (!data.code || !data.activatedAt) return false;
    const currentFingerprint = generateDeviceFingerprint();
    const deviceType = detectDeviceType();
    return data.devices.some(
      (d) => d.fingerprint === currentFingerprint && d.type === deviceType
    );
  } catch {
    return false;
  }
}

/**
 * Sincroniza o estado premium da BD para o armazenamento local.
 * Chamar no carregamento do painel. Nunca rebaixa o premium local.
 */
export async function refreshPremiumStatus(): Promise<boolean> {
  if (typeof window === 'undefined') return isPremiumActive();
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return isPremiumActive();
    const data = await res.json();
    if (data.user) {
      const stored = readStoredUser();
      const merged: PremiumUser = {
        id: data.user.id,
        phone: data.user.phone,
        bi: data.user.bi ?? stored?.bi ?? null,
        name: data.user.name ?? stored?.name ?? null,
        isPremium: Boolean(data.user.isPremium),
        role: data.user.role ?? stored?.role ?? 'USER',
      };
      writeStoredUser(merged);
      return merged.isPremium;
    }
  } catch {
    // offline — usa o estado local
  }
  return isPremiumActive();
}

export function getPremiumData(): PremiumActivation | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function activatePremium(code: string): Promise<{ success: boolean; error?: string }> {
  if (typeof window === 'undefined') {
    return { success: false, error: 'Ambiente não suportado' };
  }
  
  try {
    // Verificar se já existe activação
    const existing = getPremiumData();
    if (existing?.activatedAt) {
      return { success: false, error: 'Já possui uma activação Premium activa.' };
    }
    
    // Buscar dados temporários salvos antes do pagamento
    const pendingRaw = localStorage.getItem('preparacao_premium_pending');
    if (!pendingRaw) {
      return { success: false, error: 'Nenhum pedido de activação pendente. Complete o formulário primeiro.' };
    }
    
    const pending = JSON.parse(pendingRaw);
    
    // Validar formato do código (client-side, validação rápida)
    if (!code || !/^ACT-[A-Z0-9]{6}$/i.test(code)) {
      return { success: false, error: 'Código de activação inválido. Use o formato ACT-XXXXX.' };
    }
    
    // VALIDAÇÃO SERVER-SIDE: verificar se o código existe, não expirou e não foi usado
    const fingerprint = generateDeviceFingerprint();
    const validateResponse = await fetch('/api/premium/validate-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: code.toUpperCase(),
        phone: pending.phone,
        fingerprint,
      }),
    });

    const validateResult = await validateResponse.json();

    if (!validateResult.valid) {
      return { success: false, error: validateResult.error || 'Código inválido.' };
    }

    // Sincronizar premium da BD para a conta local
    if (validateResult.user) {
      const stored = readStoredUser();
      writeStoredUser({
        id: validateResult.user.id,
        phone: validateResult.user.phone,
        bi: validateResult.user.bi ?? stored?.bi ?? null,
        name: validateResult.user.name ?? stored?.name ?? pending.name ?? null,
        isPremium: true,
        role: validateResult.user.role ?? stored?.role ?? 'USER',
      });
    }

    const deviceType = detectDeviceType();
    
    const activation: PremiumActivation = {
      code: code.toUpperCase(),
      phone: pending.phone,
      bi: pending.bi,
      name: pending.name,
      plan: 'premium',
      price: PREMIUM_PRICE,
      activatedAt: new Date().toISOString(),
      expiresAt: null, // durante o ciclo do concurso
      devices: [
        {
          fingerprint,
          type: deviceType,
          lastAccess: new Date().toISOString(),
        },
      ],
      method: pending.method,
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activation));
    localStorage.removeItem('preparacao_premium_pending');
    
    return { success: true };
  } catch (err) {
    console.error('Erro ao activar Premium:', err);
    return { success: false, error: 'Erro ao activar Premium. Verifique sua conexão e tente novamente.' };
  }
}

export function savePendingActivation(data: {
  name: string;
  bi: string;
  phone: string;
  method: PaymentMethod;
}): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('preparacao_premium_pending', JSON.stringify(data));
}
