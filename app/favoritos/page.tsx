import React from 'react';
import type { Metadata } from 'next';
import FavoritesClient from './components/FavoritesClient';

export const metadata: Metadata = {
  title: 'Os Meus Favoritos — Capítulos e Áudios Guardados',
  description:
    'Consulta os capítulos do leitor inteligente e os áudios que guardaste nos favoritos para rever quando quiseres.',
};

export default function FavoritesPage() {
  return <FavoritesClient />;
}