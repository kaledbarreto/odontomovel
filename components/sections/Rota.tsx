"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-scroll";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { Check, ChevronLeft, ChevronRight, Flag, MapPin, Truck, Calendar, Camera, Route, ExternalLink, Info } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { cn } from "@/lib/utils";
import { rota, type RotaStatus } from "@/lib/rota";

const RotaMap = dynamic(() => import("./RotaMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-graylight animate-pulse" />,
});

const statusMeta: Record<RotaStatus, { label: string; chip: string; Icon: typeof Check }> = {
  passado: { label: "Já passamos", chip: "bg-green-50 text-green-700 border-green-200", Icon: Check },
  atual: { label: "Estamos aqui agora", chip: "bg-primary-500 text-white border-primary-500", Icon: Truck },
  futuro: { label: "Próxima parada", chip: "bg-yellow-50 text-yellow-800 border-yellow-300", Icon: Flag },
};

function TimelineNode({ status, active }: { status: RotaStatus; active: boolean }) {
  const { Icon } = statusMeta[status];
  return (
    <span className="relative flex items-center justify-center">
      <span
        className={cn(
          "relative flex items-center justify-center rounded-full transition-all duration-300",
          status === "passado" && "w-9 h-9 bg-green-500 text-white ring-4 ring-white",
          status === "atual" && "w-11 h-11 bg-primary-500 text-white ring-4 ring-white",
          status === "futuro" && "w-9 h-9 bg-yellow-50 text-yellow-700 border-2 border-dashed border-yellow-600 ring-4 ring-white",
          active && "scale-110 shadow-elevated"
        )}
      >
        <Icon className={status === "atual" ? "w-5 h-5" : "w-4 h-4"} strokeWidth={2.25} />
      </span>
    </span>
  );
}

export function Rota() {
  const initial = rota.find((p) => p.status === "atual") ?? rota[rota.length - 1];
  const [activeId, setActiveId] = useState(initial.id);
  const swiperRef = useRef<SwiperType | null>(null);

  // Permite que outras seções (ex.: mapa do Impacto) selecionem uma parada: dispatch "rota:select" com o id.
  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (rota.some((p) => p.id === id)) setActiveId(id);
    };
    window.addEventListener("rota:select", handler);
    return () => window.removeEventListener("rota:select", handler);
  }, []);

  const activeIdx = rota.findIndex((p) => p.id === activeId);
  const active = rota[activeIdx];
  const meta = statusMeta[active.status];

  const go = (delta: number) => {
    const next = rota[(activeIdx + delta + rota.length) % rota.length];
    setActiveId(next.id);
  };

  return (
    <Section id="rota" className="py-0 bg-graylight">
      <Container className="relative z-10 py-14 md:py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto mb-10 md:mb-12"
        >
          <span className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full border border-primary-200 bg-primary-50 text-primary-600 text-sm font-semibold tracking-wide uppercase">
            <Route className="w-4 h-4" />
            Rota do OdontoMóvel
          </span>
          <h2 className="text-h1 font-heading font-black text-grafite leading-tight mb-5 text-balance">
            Por onde passamos, onde estamos e para onde vamos.
          </h2>
          <p className="text-base sm:text-lg text-grayui leading-relaxed text-balance">
            Acompanhe a trajetória do consultório sobre rodas: cada parada é uma comunidade com mais acesso à saúde bucal.
          </p>
        </motion.div>

        {/* Timeline rail */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mb-5 -mx-4 px-4 py-3 overflow-x-auto scrollbar-none"
        >
          <ol className="relative flex min-w-max md:min-w-0 md:grid" style={{ gridTemplateColumns: `repeat(${rota.length}, minmax(0, 1fr))` }}>
            {rota.map((p, i) => {
              const isActive = p.id === activeId;
              const next = rota[i + 1];
              const segmentDone = next && next.status !== "futuro";
              return (
                <li key={p.id} className="relative flex flex-col items-center w-32 sm:w-36 md:w-auto">
                  {/* connector to next node */}
                  {next && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-[22px] left-1/2 w-full h-[3px] -translate-y-1/2",
                        segmentDone
                          ? "bg-green-500"
                          : "bg-[length:12px_3px] bg-repeat-x [background-image:linear-gradient(90deg,#7D93C2_50%,transparent_50%)]"
                      )}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveId(p.id)}
                    aria-pressed={isActive}
                    className="group relative flex flex-col items-center gap-3 px-2 focus:outline-none"
                  >
                    <span className="h-11 flex items-center">
                      <TimelineNode status={p.status} active={isActive} />
                    </span>
                    <span
                      className={cn(
                        "flex flex-col items-center rounded-xl px-3 py-2 transition-all duration-300 border",
                        isActive
                          ? "bg-white border-bordercolor shadow-card"
                          : "border-transparent group-hover:bg-white/70 group-focus-visible:bg-white"
                      )}
                    >
                      <span className={cn("font-heading font-bold text-sm leading-tight text-center text-balance", isActive ? "text-primary-600" : "text-grafite")}>
                        {p.cidade}/{p.uf}
                      </span>
                      <span className="text-[13px] text-grayui mt-0.5 whitespace-nowrap">{p.periodo}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </motion.div>

        {/* Map + detail card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-stretch"
        >
          {/* Map */}
          <div className="relative h-[340px] md:h-[440px] lg:h-auto lg:min-h-[520px] rounded-2xl overflow-hidden border border-bordercolor shadow-card bg-white">
            <RotaMap paradas={rota} activeId={activeId} onSelect={setActiveId} />
            {/* Legend */}
            <div className="absolute left-2 right-2 sm:right-auto bottom-2 sm:left-3 sm:bottom-3 z-[400] flex flex-wrap gap-x-3 sm:gap-x-4 gap-y-1.5 rounded-xl bg-white/90 backdrop-blur px-3 py-2 border border-bordercolor text-xs sm:text-[13px] text-grafite">
              {rota.some((p) => p.status === "passado") && (
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500" />Já passamos</span>
              )}
              {rota.some((p) => p.status === "atual") && (
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary-500" />Agora</span>
              )}
              {rota.some((p) => p.status === "futuro") && (
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-yellow-50 border-2 border-dashed border-yellow-600" />Próximas</span>
              )}
            </div>
          </div>

          {/* Detail card */}
          <div className="rounded-2xl bg-white border border-bordercolor shadow-card overflow-hidden flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col flex-1"
              >
                {/* Photos */}
                <div className="relative h-56 sm:h-64 md:h-72">
                  {active.fotos.length > 0 ? (
                    <Swiper
                      modules={[Pagination, Autoplay]}
                      onSwiper={(s) => (swiperRef.current = s)}
                      slidesPerView={1}
                      loop={active.fotos.length > 1}
                      autoplay={{ delay: 4000, disableOnInteraction: true, pauseOnMouseEnter: true }}
                      pagination={{ clickable: true, bulletClass: "rota-bullet", bulletActiveClass: "rota-bullet-active" }}
                      className="h-full w-full"
                    >
                      {active.fotos.map((f) => (
                        <SwiperSlide key={f.src}>
                          <PhotoSlot src={f.src} alt={f.alt} objectPosition={f.posicao} className="h-full w-full rounded-none" />
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-yellow-50/60 border-b border-dashed border-yellow-300">
                      <Camera className="w-8 h-8 text-yellow-700/50" />
                      <span className="text-sm font-medium text-yellow-800/80">Fotos em breve</span>
                    </div>
                  )}

                  {active.fotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Foto anterior"
                        onClick={() => swiperRef.current?.slidePrev()}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-grafite flex items-center justify-center shadow-card transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Próxima foto"
                        onClick={() => swiperRef.current?.slideNext()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-grafite flex items-center justify-center shadow-card transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <span
                    className={cn(
                      "absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold shadow-card",
                      meta.chip
                    )}
                  >
                    <meta.Icon className="w-3.5 h-3.5" />
                    {meta.label}
                  </span>
                </div>

                {/* Info */}
                <div className="p-5 sm:p-6 md:p-7 flex flex-col flex-1">
                  {/* Header: ícone à esquerda + uma única coluna de texto alinhada (título, subtítulo, data) */}
                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary-500" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-h3 font-heading font-bold text-grafite leading-tight text-balance">
                        {active.cidade}/{active.uf}
                      </h3>
                      {active.subtitulo && (
                        <p className="text-sm font-medium text-grafite/80 mt-1 text-balance">{active.subtitulo}</p>
                      )}
                      <p className="flex items-center gap-1.5 text-sm text-grayui mt-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {active.periodo}
                      </p>
                      <a
                      href={
                        active.googleMapsUrl ??
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${active.cidade}, ${active.uf}, Brasil`)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-sm font-semibold text-primary-500 hover:text-primary-700 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Ver no Google Maps
                    </a>
                    </div>
                  </div>
                  <p className="text-base text-grayui leading-relaxed mt-5 text-pretty">{active.descricao}</p>

                  {active.destaques && active.destaques.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 mt-5">
                      {active.destaques.map((d) => (
                        <div key={d.label} className="rounded-xl bg-graylight px-4 py-3">
                          <div className="font-heading font-black text-2xl text-green-600">{d.valor}</div>
                          <div className="text-[13px] text-grayui leading-snug text-balance">{d.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {active.preparacao && active.preparacao.length > 0 && (
                    <div className="mt-5">
                      <h4 className="text-sm font-heading font-bold text-grafite mb-3">Como estamos nos preparando</h4>
                      <ul className="flex flex-col gap-2.5">
                        {active.preparacao.map((item) => (
                          <li key={item} className="flex gap-2.5 text-sm text-grayui leading-relaxed text-pretty">
                            <span className="mt-0.5 w-5 h-5 rounded-full bg-green-50 border border-green-200 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 text-green-600" strokeWidth={3} />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {active.observacao && (
                    <div className="flex gap-3 mt-4 p-4 rounded-xl bg-primary-50 border border-primary-100">
                      <Info className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-grafite/80 leading-relaxed text-pretty">{active.observacao}</p>
                    </div>
                  )}

                  {active.missoesAnteriores && active.missoesAnteriores.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-heading font-bold text-grafite mb-2">
                        Missões anteriores neste local
                      </h4>
                      <ul className="flex flex-wrap gap-2">
                        {active.missoesAnteriores.map((m) => (
                          <li
                            key={m}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200 text-xs font-medium text-green-700"
                          >
                            <Check className="w-3 h-3" strokeWidth={3} />
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {active.status !== "passado" && (
                    <div className="flex flex-col xs:flex-row flex-wrap gap-3 mt-5">
                      <Link to="apoio" smooth={true} duration={500}>
                        <Button size="sm" variant="green" className="w-full xs:w-auto">Quero apoiar esta missão</Button>
                      </Link>
                      <Link to="voluntario" smooth={true} duration={500}>
                        <Button size="sm" variant="outline" className="w-full xs:w-auto">Quero ser voluntário(a)</Button>
                      </Link>
                    </div>
                  )}

                  {/* Stop navigation */}
                  <div className="mt-auto pt-6 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary-500 hover:text-primary-700 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden xs:inline">Parada anterior</span><span className="xs:hidden">Anterior</span>
                    </button>
                    <span className="text-[13px] text-grayui tabular-nums">
                      {activeIdx + 1} / {rota.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary-500 hover:text-primary-700 transition-colors"
                    >
                      <span className="hidden xs:inline">Próxima parada</span><span className="xs:hidden">Próxima</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mt-10"
        >
          <Link to="contato" smooth={true} duration={500}>
            <Button size="lg" variant="outline" className="text-base sm:text-lg px-6 sm:px-8">Quero levar o ITBSS para minha cidade</Button>
          </Link>
        </motion.div>
      </Container>

      <style jsx global>{`
        .rota-bullet { display: inline-block; width: 8px; height: 8px; border-radius: 9999px; background: rgba(255,255,255,0.6); margin: 0 3px; cursor: pointer; transition: all 0.3s; }
        .rota-bullet-active { background: #FEFEFE; width: 22px; }
        .scrollbar-none { scrollbar-width: none; }
        .scrollbar-none::-webkit-scrollbar { display: none; }
      `}</style>
    </Section>
  );
}
