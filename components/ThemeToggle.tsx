'use client';

import React, { useState, useEffect } from 'react';
import { Sun, Moon, Coffee } from 'lucide-react';

export type ThemeMode = 'day' | 'night' | 'sepia';

interface ThemeToggleProps {
  variant?: 'pill' | 'segmented' | 'compact';
  className?: string;
  onChange?: (theme: ThemeMode) => void;
}

export default function ThemeToggle({
  variant = 'segmented',
  className = '',
  onChange
}: ThemeToggleProps) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preparacao_theme');
      if (saved === 'day' || saved === 'night' || saved === 'sepia') {
        return saved;
      }
    }
    return 'day';
  });

  const applyThemeToDocument = (newTheme: ThemeMode) => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    root.classList.remove('dark', 'theme-sepia');

    if (newTheme === 'night') {
      root.classList.add('dark');
    } else if (newTheme === 'sepia') {
      root.classList.add('theme-sepia');
    }
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    applyThemeToDocument(newTheme);

    if (typeof window !== 'undefined') {
      localStorage.setItem('preparacao_theme', newTheme);
      window.dispatchEvent(
        new CustomEvent('preparacao_theme_changed', { detail: { theme: newTheme } })
      );
    }

    if (onChange) {
      onChange(newTheme);
    }
  };

  useEffect(() => {
    // Initial sync
    applyThemeToDocument(theme);

    const handleThemeEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ theme: ThemeMode }>;
      if (customEvent.detail?.theme) {
        setThemeState(customEvent.detail.theme);
        applyThemeToDocument(customEvent.detail.theme);
      }
    };

    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key === 'preparacao_theme' && e.newValue) {
        if (e.newValue === 'day' || e.newValue === 'night' || e.newValue === 'sepia') {
          setThemeState(e.newValue);
          applyThemeToDocument(e.newValue);
        }
      }
    };

    window.addEventListener('preparacao_theme_changed', handleThemeEvent);
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('preparacao_theme_changed', handleThemeEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [theme]);

  const themes: { key: ThemeMode; icon: React.ReactNode; label: string }[] = [
    { key: 'day', icon: <Sun size={13} />, label: 'Claro' },
    { key: 'night', icon: <Moon size={13} />, label: 'Escuro' },
    { key: 'sepia', icon: <Coffee size={13} />, label: 'Sépia' },
  ];

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/50 ${className}`}>
        {themes.map((t) => (
          <button
            key={t.key}
            onClick={() => setTheme(t.key)}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              theme === t.key
                ? 'bg-card text-foreground shadow-xs font-700'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title={`Alternar para tema ${t.label}`}
            aria-label={`Tema ${t.label}`}
          >
            {t.icon}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      id="theme-toggle-container"
      className={`flex bg-muted/60 p-0.5 rounded-xl border border-border/40 gap-0.5 ${className}`}
      role="group"
      aria-label="Alternador de Tema"
    >
      {themes.map((t) => {
        const isActive = theme === t.key;
        return (
          <button
            key={t.key}
            id={`theme-btn-${t.key}`}
            onClick={() => setTheme(t.key)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-700 transition-all cursor-pointer ${
              isActive
                ? 'bg-card text-foreground shadow-xs font-800'
                : 'text-muted-foreground hover:text-foreground hover:bg-card/40'
            }`}
            title={`Ativar Modo ${t.label}`}
            aria-pressed={isActive}
          >
            <span className={isActive ? 'text-primary' : ''}>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
