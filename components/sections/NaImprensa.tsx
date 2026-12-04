"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Newspaper, MapPin, CalendarDays, ExternalLink } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURAÇÃO DA MATÉRIA — edite só este bloco.
// youtubeUrl aceita qualquer formato de link do YouTube:
//   https://www.youtube.com/watch?v=XXXXXXXXXXX
//   https://youtu.be/XXXXXXXXXXX
//   https://www.youtube.com/shorts/XXXXXXXXXXX
// Enquanto estiver vazio, o bloco não aparece no site publicado
// (em `npm run dev` aparece um aviso no lugar do vídeo).
// ─────────────────────────────────────────────────────────────────────────────
const materia = {
  youtubeUrl: "",
  veiculo: "Nome do veículo",
  cidade: "Cidade/UF",
  data: "Mês de AAAA",
  titulo: "ITBSS leva atendimento odontológico gratuito à comunidade",
  resumo:
    "Reportagem mostra o trabalho do consultório odontológico sobre rodas: atendimentos gratuitos, ações de prevenção e a mobilização da comunidade durante a passagem do ITBSS pela cidade.",
};

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function NaImprensa() {
  const [playing, setPlaying] = useState(false);
  const videoId = getYouTubeId(materia.youtubeUrl);

  if (!videoId && process.env.NODE_ENV === "production") return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="mb-12"
    >
      <div className="flex items-center gap-4 mb-5">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <span className="text-white/30 text-xs font-medium tracking-widest uppercase">Na imprensa</span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-12 items-center">
        {/* Vídeo */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/10 shadow-elevated bg-primary-900">
          {videoId && playing ? (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
              title={materia.titulo}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : videoId ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 w-full h-full"
              aria-label={`Assistir à matéria: ${materia.titulo}`}
            >
              <Image
                src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                alt=""
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent group-hover:from-black/50 transition-colors" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-green-500 group-hover:bg-green-600 flex items-center justify-center shadow-elevated transition-colors">
                  <Play className="w-7 h-7 md:w-8 md:h-8 text-white ml-1" fill="currentColor" />
                </span>
              </span>
              <span className="absolute bottom-4 left-4 text-white text-sm font-semibold">
                Assistir à matéria
              </span>
            </button>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center p-6 border-2 border-dashed border-yellow-500/50 rounded-2xl">
              <Play className="w-10 h-10 text-yellow-500" />
              <p className="text-white font-semibold">Link do YouTube não configurado</p>
              <p className="text-primary-300 text-sm max-w-xs">
                Preencha <code className="text-yellow-500">youtubeUrl</code> em <code className="text-yellow-500">components/sections/NaImprensa.tsx</code>.
                Este aviso só aparece em desenvolvimento.
              </p>
            </div>
          )}
        </div>

        {/* Texto */}
        <div>
          <span className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-green-400/40 bg-green-500/10 text-green-400 text-xs font-semibold tracking-wide uppercase">
            <Newspaper className="w-3.5 h-3.5" />
            Na imprensa
          </span>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-white leading-tight mb-4">
            {materia.titulo}
          </h3>
          <p className="text-primary-300 leading-relaxed mb-6">{materia.resumo}</p>

          <div className="flex flex-wrap gap-2 mb-6">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-200 text-xs font-medium">
              <Newspaper className="w-3 h-3 text-green-400" />
              {materia.veiculo}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-200 text-xs font-medium">
              <MapPin className="w-3 h-3 text-green-400" />
              {materia.cidade}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary-200 text-xs font-medium">
              <CalendarDays className="w-3 h-3 text-green-400" />
              {materia.data}
            </span>
          </div>

          {videoId && (
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
            >
              Ver no YouTube
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
