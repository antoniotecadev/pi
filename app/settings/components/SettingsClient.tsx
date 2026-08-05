'use client';

import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Copy, Check, Save } from 'lucide-react';

export default function SettingsClient() {
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Carregar a chave do localStorage quando o componente montar
    if (typeof window !== 'undefined') {
      const savedApiKey = localStorage.getItem('preparacao_gemini_api_key');
      if (savedApiKey) {
        setApiKey(savedApiKey);
      }
      setLoading(false);
    }
  }, []);

  const handleSaveApiKey = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_gemini_api_key', apiKey);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleClearApiKey = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('preparacao_gemini_api_key');
      setApiKey('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleCopyApiKey = () => {
    if (apiKey && typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground mt-2">
          Configure sua conta e preferências pessoais
        </p>
      </div>

      <div className="bg-card border border-border rounded-[8px] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-foreground mb-4">Configuração da API do Gemini</h2>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-foreground mb-2">
              Chave da API do Google Gemini
            </label>
            <div className="relative">
              <input
                id="apiKey"
                type={showApiKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Insira sua chave da API do Gemini"
                className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground pr-12"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="text-muted-foreground hover:text-foreground p-1"
                >
                  {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSaveApiKey}
              disabled={!apiKey.trim()}
              className="flex items-center gap-2 bg-primary text-primary-foreground font-medium px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              <span>Salvar Chave</span>
              {saved && <Check size={18} className="text-green-400" />}
            </button>

            <button
              onClick={handleClearApiKey}
              disabled={!apiKey.trim()}
              className="flex items-center gap-2 bg-muted text-foreground font-medium px-4 py-2.5 rounded-xl hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Limpar
            </button>

            <button
              onClick={handleCopyApiKey}
              disabled={!apiKey.trim()}
              className="flex items-center gap-2 bg-muted text-foreground font-medium px-4 py-2.5 rounded-xl hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <h3 className="font-medium text-blue-800 flex items-center gap-2 mb-2">
            Precisa de ajuda para configurar a chave?
          </h3>
          <p className="text-blue-700 text-sm mb-3">
            Se você não sabe como obter uma chave da API do Gemini, entre em contato conosco via WhatsApp:
          </p>
          <a 
            href="https://wa.me/244932359808" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <span>WhatsApp +244 932 359 808</span>
          </a>
          <p className="text-blue-700 text-xs mt-3">
            Podemos configurar a chave para você usando o email do seu Google Account.
          </p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-[8px] p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-foreground mb-4">Sobre a Configuração da Chave</h2>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            A chave da API do Gemini permite que você personalize sua experiência com recursos de IA.
            Ao inserir sua própria chave, você tem controle total sobre seu uso e custos.
          </p>
          <p>
            Para obter sua chave da API do Gemini:
          </p>
          <ol className="list-decimal list-inside space-y-2 ml-4">
            <li>Acesse o <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google AI Studio</a></li>
            <li>Faça login com sua conta Google</li>
            <li>Clique em "Get API Key" ou "Create API Key"</li>
            <li>Siga as instruções para criar uma nova chave</li>
            <li>Copie a chave e cole no campo acima</li>
          </ol>
        </div>
      </div>
    </div>
  );
}