// Histórico de missões da AZB-Plus / ITBSS (fonte: docs/Cronograma das Missões da AZB.docx).
// Usado no mapa "Onde o ITBSS já esteve" (seção Impacto).
// Barra de Serinhaém e Quilombo Jatimane já aparecem no mapa via lib/rota.ts e não são repetidos aqui.
// `aproximado: true` = coordenada estimada (povoado/bairro sem localização exata no documento); conferir com a equipe.

export interface MissaoLocal {
  id: string;
  nome: string;
  municipio: string;
  uf: string;
  /** Anos/períodos de atuação, como texto para exibição */
  anos: string;
  /** [latitude, longitude] */
  coords: [number, number];
  aproximado?: boolean;
}

export const missoesHistoricas: MissaoLocal[] = [
  // ── Mato Grosso (1991–2001) ──
  { id: "jardim-vitoria", nome: "Jardim Vitória", municipio: "Cuiabá", uf: "MT", anos: "1991–2001", coords: [-15.555, -56.045], aproximado: true },
  { id: "xavantes-barra-do-garcas", nome: "Reserva indígena Xavante", municipio: "Região de Barra do Garças", uf: "MT", anos: "1999–2001", coords: [-15.6, -52.4], aproximado: true },
  { id: "nambiquara-sangradouro", nome: "Reserva indígena Sangradouro", municipio: "Sangradouro", uf: "MT", anos: "1999–2001", coords: [-15.58, -54.08], aproximado: true },

  // ── Bahia ──
  { id: "aldeia-sos-lauro", nome: "Aldeia Infantil SOS", municipio: "Lauro de Freitas", uf: "BA", anos: "2003–2004, 2008", coords: [-12.894, -38.331] },
  { id: "lagoa-dos-patos", nome: "Lagoa dos Patos", municipio: "Lauro de Freitas", uf: "BA", anos: "2004", coords: [-12.872, -38.318], aproximado: true },
  { id: "abrantes", nome: "Vila de Abrantes", municipio: "Camaçari", uf: "BA", anos: "2005, 2006", coords: [-12.8236, -38.2569] },
  { id: "malhadas", nome: "Malhadas", municipio: "Mata de São João", uf: "BA", anos: "2005, 2012", coords: [-12.48, -38.2], aproximado: true },
  { id: "aracas", nome: "Araçás", municipio: "Araçás", uf: "BA", anos: "2005", coords: [-12.2194, -38.2028] },
  { id: "pedra-do-salgado", nome: "Pedra do Salgado", municipio: "Mata de São João", uf: "BA", anos: "2005, 2006", coords: [-12.45, -38.26], aproximado: true },
  { id: "cooperativa-jk", nome: "Cooperativa JK", municipio: "Camaçari / Mata de São João", uf: "BA", anos: "2005", coords: [-12.62, -38.3], aproximado: true },
  { id: "itaparica-catu", nome: "Catu", municipio: "Itaparica", uf: "BA", anos: "2006", coords: [-12.888, -38.678], aproximado: true },
  { id: "vila-nordeste-amaralina", nome: "Vila Nordeste de Amaralina", municipio: "Salvador", uf: "BA", anos: "2006", coords: [-13.003, -38.465] },
  { id: "alto-de-ondina", nome: "Alto de Ondina", municipio: "Salvador", uf: "BA", anos: "2006", coords: [-13.004, -38.505] },
  { id: "uruguai-salvador", nome: "Uruguai (Posto de Saúde)", municipio: "Salvador", uf: "BA", anos: "2006", coords: [-12.937, -38.497] },
  { id: "simoes-filho-escola", nome: "Escola dos Deficientes", municipio: "Simões Filho", uf: "BA", anos: "2006", coords: [-12.784, -38.403], aproximado: true },
  { id: "igatu", nome: "Igatu", municipio: "Andaraí (Chapada Diamantina)", uf: "BA", anos: "2007", coords: [-12.889, -41.316] },
  { id: "mata-de-sao-joao-centro", nome: "Policlínica (centro)", municipio: "Mata de São João", uf: "BA", anos: "2007", coords: [-12.53, -38.299] },
  { id: "aratuba", nome: "Aratuba", municipio: "Vera Cruz (Itaparica)", uf: "BA", anos: "2008", coords: [-13.05, -38.68], aproximado: true },
  { id: "andarai", nome: "Andaraí", municipio: "Andaraí (Chapada Diamantina)", uf: "BA", anos: "2008", coords: [-12.807, -41.331] },
  { id: "baiacu", nome: "Baiacu", municipio: "Vera Cruz (Itaparica)", uf: "BA", anos: "2009", coords: [-13.115, -38.755], aproximado: true },
  { id: "pau-grande", nome: "Pau Grande", municipio: "Mata de São João", uf: "BA", anos: "2009, 2013, 2014", coords: [-12.42, -38.18], aproximado: true },
  { id: "nova-canaa", nome: "Casa Alemã", municipio: "Nova Canaã", uf: "BA", anos: "2009–2010", coords: [-14.795, -40.146] },
  { id: "paripe", nome: "Paripe", municipio: "Salvador", uf: "BA", anos: "2014, 2018", coords: [-12.826, -38.475] },
  { id: "boipeba", nome: "Ilha de Boipeba", municipio: "Cairu", uf: "BA", anos: "2015–2016", coords: [-13.616, -38.937] },

  // ── Ceará ──
  { id: "crato", nome: "Crato", municipio: "Crato", uf: "CE", anos: "2012–2014", coords: [-7.234, -39.409] },

  // ── Paraíba ──
  { id: "jacare-cabedelo", nome: "Comunidade Jacaré", municipio: "Cabedelo", uf: "PB", anos: "2014–2017", coords: [-7.05, -34.856] },
];
