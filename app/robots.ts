import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://preparacaointeligente.vercel.app';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Áreas privadas: API, painel de administração e páginas pessoais.
        disallow: ['/api/', '/admin', '/admin-login', '/quiz-history', '/favoritos'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
