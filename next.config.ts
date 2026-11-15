import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sem `output: "standalone"`: essa opção é para alojamento próprio (Docker).
  // Na Vercel o adaptador oficial trata do empacotamento e o modo standalone
  // faz falhar o build (ENOENT .next/next-server.js.nft.json). Para Docker,
  // usar: ...(process.env.STANDALONE_BUILD === '1' ? { output: 'standalone' } : {})
  async headers() {
    const scriptSource = process.env.NODE_ENV === 'development'
      ? "'self' 'unsafe-inline' 'unsafe-eval'"
      : "'self' 'unsafe-inline'";
    const contentSecurityPolicy = [
      "default-src 'self'",
      `script-src ${scriptSource}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data: https:",
      // O browser só fala com a própria aplicação (o Gemini é chamado no servidor).
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        // O Service Worker nunca deve ficar em cache HTTP: cada deploy tem de
        // chegar aos aparelhos na visita seguinte.
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
};

export default nextConfig;
