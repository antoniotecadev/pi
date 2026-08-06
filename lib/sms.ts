const provider = process.env.SMS_PROVIDER || 'mock'

export async function sendSms(phone: string, code: string) {
  if (provider === 'mock') {
    console.log(`[SMS MOCK] OTP ${code} para ${phone}`)
    return true
  }

  const apiKey = process.env.SMS_API_KEY
  const senderId = process.env.SMS_SENDER_ID || 'PreparacaoInt'
  if (!apiKey) {
    console.warn('[SMS] SMS_PROVIDER definido mas SMS_API_KEY ausente — usando mock')
    console.log(`[SMS MOCK] OTP ${code} para ${phone}`)
    return true
  }

  if (provider === 'africastalking') {
    const res = await fetch('https://api.africastalking.com/version1/messaging', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ApiKey: apiKey,
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        username: process.env.SMS_USERNAME || '',
        to: phone,
        message: `O teu código de acesso à Preparação Inteligente é ${code}. Válido por 10 minutos.`,
        from: senderId,
      }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      console.error("[SMS] Africa's Talking erro:", data)
      return false
    }
    return true
  }

  console.warn(`[SMS] Provider "${provider}" não suportado — usando mock`)
  console.log(`[SMS MOCK] OTP ${code} para ${phone}`)
  return true
}
