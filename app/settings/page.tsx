import SettingsClient from './components/SettingsClient';

export const metadata = {
  title: 'Configurações - Preparação Inteligente',
  description: 'Configure sua chave da API do Gemini e outras preferências',
};

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <SettingsClient />
    </div>
  );
}