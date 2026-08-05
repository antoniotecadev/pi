export async function sendSmsMock(phone: string, code: string) {
  // In dev, just log to console. Replace with Twilio/Supabase integration later.
  console.log(`[SMS MOCK] Sending OTP ${code} to ${phone}`)
  return true
}
