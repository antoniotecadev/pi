// ──────────────────────────────────────────────────────────────
// scripts/generate-premium-code.ts
// Script para gerar código de activação Premium (admin)
// Uso: npx tsx scripts/generate-premium-code.ts
// ──────────────────────────────────────────────────────────────

const ADMIN_KEY = process.env.ADMIN_SECRET || '';
const API_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   🎯 Gerar Código de Activação Premium      ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');

  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (query: string): Promise<string> =>
    new Promise((resolve) => rl.question(query, resolve));

  try {
    const phone = await question('📱 Telefone do cliente (ex: 932359808): ');
    const reference = await question('🔖 Referência de pagamento (ex: PREM-932359808-1504): ');

    if (!phone.trim() || !reference.trim()) {
      console.error('\n❌ Telefone e referência são obrigatórios.');
      process.exit(1);
    }

    console.log('\n⏳ A gerar código...\n');

    const response = await fetch(`${API_URL}/api/premium/generate-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-secret': ADMIN_KEY,
      },
      body: JSON.stringify({
        phone: phone.trim(),
        reference: reference.trim(),
      }),
    });

    const result = await response.json();

    if (result.success) {
      console.log('╔══════════════════════════════════════════════╗');
      console.log('║   ✅ CÓDIGO GERADO COM SUCESSO!             ║');
      console.log('╠══════════════════════════════════════════════╣');
      console.log(`║   📱 Telefone: ${phone.padEnd(30)}║`);
      console.log(`║   🔖 Ref: ${reference.padEnd(33)}║`);
      console.log(`║   🔑 Código: ${result.code.padEnd(29)}║`);
      console.log(`║   ⏰ Expira: ${new Date(result.expiresAt).toLocaleString('pt-PT').padEnd(26)}║`);
      console.log('╚══════════════════════════════════════════════╝');
      console.log('');
      console.log('📤 Envie esta mensagem para o cliente no WhatsApp:');
      console.log('──────────────────────────────────────────────────');
      console.log(`✅ Pagamento confirmado!`);
      console.log('');
      console.log(`Código de activação: ${result.code}`);
      console.log(`Válido por: 24 horas`);
      console.log(`Dispositivos: 2 (1 PC + 1 Telemóvel)`);
      console.log('');
      console.log(`Insira o código no site para desbloquear o Premium.`);
      console.log(`Bons estudos! 📚`);
      console.log('──────────────────────────────────────────────────');
    } else {
      console.error(`\n❌ Erro: ${result.error}`);
    }
  } catch (err) {
    console.error('\n❌ Erro de conexão. Certifique-se de que o servidor está a correr.');
    console.error('   Comando: npm run dev');
  } finally {
    rl.close();
  }
}

main();

