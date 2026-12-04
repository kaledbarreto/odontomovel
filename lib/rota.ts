// Dados da "Rota do OdontoMóvel" (seção Rota).
// Para adicionar uma parada, inclua um novo objeto na lista, na ordem cronológica.
// Fotos: coloque os arquivos em /public/images/ e referencie como "/images/arquivo.jpg".
// Se `fotos` ficar vazio, o site mostra um espaço reservado ("fotos em breve").

export type RotaStatus = "passado" | "atual" | "futuro";

export interface RotaFoto {
  src: string;
  alt: string;
  /** Enquadramento da foto no carrossel (CSS object-position). Padrão: "center". Ex.: "top", "bottom", "center 30%" */
  posicao?: string;
}

export interface RotaParada {
  id: string;
  cidade: string;
  uf: string;
  /** Linha extra abaixo do nome (ex.: município, comunidades atendidas) */
  subtitulo?: string;
  periodo: string;
  status: RotaStatus;
  /** Posição do nome no mapa em relação ao ponto (padrão: "cima"). Use "baixo" quando dois pontos estiverem próximos. */
  rotulo?: "cima" | "baixo";
  /** [latitude, longitude] */
  coords: [number, number];
  descricao: string;
  destaques?: { valor: string; label: string }[];
  /** Lista "Como estamos nos preparando" (usada em paradas futuras) */
  preparacao?: string[];
  observacao?: string;
  /** Missões anteriores da AZB no mesmo local (fonte: docs/Cronograma das Missões da AZB.docx), em ordem cronológica */
  missoesAnteriores?: string[];
  /** Link do Google Maps; se não houver, é gerado a partir de cidade/UF */
  googleMapsUrl?: string;
  fotos: RotaFoto[];
}

export const rota: RotaParada[] = [
  {
    id: "barra-de-serinhaem",
    cidade: "Barra de Serinhaém",
    uf: "BA",
    subtitulo: "Povoado de pescadores · Ituberá",
    periodo: "24 out – 06 nov 2025",
    status: "passado",
    rotulo: "baixo",
    coords: [-13.8438, -39.0092],
    descricao:
      "Barra de Serinhaém é um povoado de pescadores relativamente isolado no litoral da Bahia. O OdontoMóvel chegou em 24 de outubro, o consultório foi montado no caminhão e os atendimentos aconteceram de 25 de outubro a 06 de novembro, com dois dentistas e uma ASB.",
    destaques: [
      { valor: "102", label: "pacientes atendidos" },
      { valor: "326", label: "procedimentos odontológicos" },
      { valor: "7", label: "dias de atendimento" },
      { valor: "3", label: "profissionais (2 dentistas + 1 ASB)" },
    ],
    observacao:
      "A AZB realizou a primeira ação de atendimento odontológico em Barra de Serinhaém em 2005 e voltou a atender a comunidade várias vezes.",
    missoesAnteriores: ["out 2005", "out – nov 2006", "set – nov 2019"],
    googleMapsUrl: "https://maps.app.goo.gl/axvQkhhNJU1JPuUq5",
    fotos: [
      { src: "/images/serinhaem01.jpeg", alt: "Ação do ITBSS em Barra de Serinhaém" },
      { src: "/images/serinhaem02.jpeg", alt: "Atendimento odontológico em Barra de Serinhaém", posicao: "top" },
      { src: "/images/serinhaem03.jpg", alt: "OdontoMóvel em Barra de Serinhaém" },
      { src: "/images/serinhaem04.jpeg", alt: "Equipe em Barra de Serinhaém" },
    ],
  },
  {
    id: "jatimane",
    cidade: "Jatimane",
    uf: "BA",
    subtitulo: "Quilombo · Nilo Peçanha",
    periodo: "15 nov – 08 dez 2025",
    status: "passado",
    coords: [-13.6929, -39.0452],
    descricao:
      "Depois de terminar o atendimento em Barra de Serinhaém, o caminhão foi transportado para Jatimane, passando por um trecho do caminho pela praia. O atendimento da população de Jatimane começou em 15 de novembro e terminou em 08 de dezembro, com quatro dentistas e uma ASB.",
    destaques: [
      { valor: "207", label: "pacientes atendidos" },
      { valor: "787", label: "procedimentos odontológicos" },
      { valor: "12", label: "dias de atendimento" },
      { valor: "5", label: "profissionais (4 dentistas + 1 ASB)" },
    ],
    observacao:
      "A AZB atendeu a população de Jatimane pela primeira vez em 2004 e voltou várias vezes para dar continuidade ao atendimento.",
    missoesAnteriores: ["dez 2004", "out – nov 2006", "nov 2019 – jan 2020"],
    googleMapsUrl: "https://maps.app.goo.gl/ATZXVCFMV78cYSGE6",
    fotos: [
      { src: "/images/jatimane01.jpeg", alt: "Caminhão do ITBSS a caminho de Jatimane pela praia" },
      { src: "/images/jatimane02.jpeg", alt: "Atendimento odontológico em Jatimane" },
      { src: "/images/jatimane03.jpeg", alt: "Ação do ITBSS em Jatimane" },
    ],
  },
  {
    id: "quilombo-danda",
    cidade: "Quilombo Danda",
    uf: "BA",
    subtitulo: "Simões Filho · primeira ação na comunidade",
    periodo: "26 dez 2026 – 22 jan 2027",
    status: "atual",
    coords: [-12.7107, -38.3959],
    descricao:
      "A AZB, em conjunto com o ITBSS, realizará pela primeira vez uma ação de atendimento odontológico no Quilombo Danda. A montagem dos consultórios no caminhão está prevista para 26 de dezembro de 2026, e o término da ação para 22 de janeiro de 2027.",
    destaques: [
      { valor: "~250", label: "pessoas com necessidade de atendimento" },
      { valor: "~20", label: "dias de atendimento" },
      { valor: "8", label: "dentistas voluntários (em mobilização)" },
      { valor: "1", label: "moradora(o) em formação ASB" },
    ],
    preparacao: [
      "Vistoria técnica para a montagem do caminhão: acesso, espaço para o consultório sobre rodas, água tratada e energia elétrica.",
      "Alinhamento com a liderança do Quilombo: número de moradores, famílias e crianças, e acesso dos moradores ao consultório.",
      "Planejamento do tempo da ação, do material odontológico e das equipes, considerando que, em média, cerca de 50% da população precisa de atendimento.",
      "Com a liderança, foi escolhida uma pessoa da comunidade para a formação ASB: curso teórico pela instituição “Dedicando”, com prática no consultório da Dra. Vania e do Dr. Gerd Pfeffer e nos consultórios do próprio caminhão durante a ação.",
    ],
    observacao:
      "Estamos mobilizando cerca de 8 cirurgiões-dentistas voluntários e uma ASB voluntária para esta ação. Quer participar ou apoiar?",
    googleMapsUrl: "https://maps.app.goo.gl/fr9CTfga2Afw4r5V7",
    fotos: [
      { src: "/images/danda02.jpeg", alt: "Entrada do Quilombo Danda" },
      { src: "/images/danda01.jpeg", alt: "Quilombo Danda, em Simões Filho" },
    ],
  },
];
