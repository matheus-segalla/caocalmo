import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CãoCalmo',
    short_name: 'CãoCalmo',
    description:
      'Rotina prática para cães de apartamento: xixi no lugar, menos latidos e saídas tranquilas.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F6F2',
    theme_color: '#2D6A5B',
    lang: 'pt-BR',
  };
}
