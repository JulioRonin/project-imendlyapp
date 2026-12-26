import type { MetadataRoute } from 'next';

// Manifiesto de la app instalable. Abre directo en el portal de clientes,
// a pantalla completa, con los colores de la portada.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'I mendly',
    short_name: 'I mendly',
    description: 'Oficios para tu hogar con profesionales admitidos uno por uno, pago resguardado y garantía.',
    lang: 'es-MX',
    start_url: '/cliente',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ECE9E3',
    theme_color: '#ECE9E3',
    categories: ['lifestyle', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
