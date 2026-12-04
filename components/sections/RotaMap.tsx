"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RotaParada } from "@/lib/rota";
import type { MissaoLocal } from "@/lib/missoes";

const CHECK_SVG =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const TRUCK_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';
const FLAG_SVG =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#A88615" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/></svg>';

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Ponto pequeno do mapa compacto; com mais de uma missão no local, mostra a quantidade dentro do ponto. */
function dotIcon(count: number, extraClass = "") {
  const multi = count > 1;
  const size = multi ? 20 : 14;
  return L.divIcon({
    html: `<div class="rota-hist-dot ${multi ? "rota-hist-dot--multi" : ""} ${extraClass}">${multi ? count : ""}</div>`,
    className: "rota-divicon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/** Tooltip (hover / toque) com todas as missões feitas no local. */
function missoesTooltip(titulo: string, local: string, missoes: string[]) {
  const total = missoes.length;
  const badge =
    total > 1 ? `<span class="rota-tt-badge">${total} missões neste local</span>` : "";
  const itens = missoes.map((m) => `<li>${escapeHtml(m)}</li>`).join("");
  return `<strong>${escapeHtml(titulo)}</strong><br/><span class="rota-hist-anos">${escapeHtml(local)}</span>${badge}<ul class="rota-tt-list">${itens}</ul>`;
}

function paradaMissoes(p: RotaParada) {
  const atual = p.status === "passado" ? p.periodo : `${p.periodo} (próxima ação)`;
  return [...(p.missoesAnteriores ?? []), atual];
}

function buildIcon(parada: RotaParada, active: boolean, compact = false) {
  if (compact) {
    const upcoming = parada.status !== "passado" ? "rota-hist-dot--upcoming" : "";
    return dotIcon(paradaMissoes(parada).length, `${upcoming} ${active ? "rota-pin--active" : ""}`);
  }
  const isCurrent = parada.status === "atual";
  const scale = active ? "rota-pin--active" : "";
  let pin = "";
  if (parada.status === "passado") pin = `<div class="rota-pin rota-pin--past ${scale}">${CHECK_SVG}</div>`;
  if (isCurrent)
    pin = `<div class="rota-pin rota-pin--current ${scale}">${TRUCK_SVG}</div>`;
  if (parada.status === "futuro") pin = `<div class="rota-pin rota-pin--future ${scale}">${FLAG_SVG}</div>`;

  const name = escapeHtml(`${parada.cidade}/${parada.uf}`);
  const below = parada.rotulo === "baixo" ? "rota-label--below" : "";
  const label = isCurrent
    ? `<div class="rota-label rota-label--current ${below} ${active ? "rota-label--active" : ""}"><span class="rota-label-kicker">Estamos aqui</span>${name}</div>`
    : `<div class="rota-label ${below} ${active ? "rota-label--active" : ""}">${name}</div>`;

  const size = isCurrent ? 56 : 28;
  const inner = `<div class="rota-marker" style="width:${size}px;height:${size}px">${label}${pin}</div>`;
  return L.divIcon({
    html: inner,
    className: "rota-divicon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

interface RotaMapProps {
  paradas: RotaParada[];
  /** Parada destacada (opcional) */
  activeId?: string;
  /** Clique num ponto do mapa (opcional) */
  onSelect?: (id: string) => void;
  /** Locais de missões anteriores (pontos menores, nome no hover/clique) */
  historico?: MissaoLocal[];
  /** Modo compacto: paradas viram pontos sem rótulo fixo (nome só no hover) */
  compact?: boolean;
}


export default function RotaMap({ paradas, activeId, onSelect, historico, compact = false }: RotaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const firstRunRef = useRef(true);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Create the map once (and clean up properly on unmount / Strict Mode / HMR).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // zoomSnap fracionado deixa o enquadramento mais justo (pontos próximos ficam separados).
    // Em telas de toque, arrastar com um dedo rola a página (não o mapa); pinça e botões +/- continuam dando zoom.
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const map = L.map(el, {
      scrollWheelZoom: false,
      zoomControl: true,
      zoomSnap: 0.25,
      zoomDelta: 1,
      dragging: !isTouch,
    });
    mapRef.current = map;
    firstRunRef.current = true;

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Extra top padding so the labels above the pins are never cut off.
    const allCoords = [...paradas.map((p) => p.coords), ...(historico ?? []).map((h) => h.coords)];
    map.fitBounds(L.latLngBounds(allCoords), {
      paddingTopLeft: [50, 120],
      paddingBottomRight: [50, 70],
      maxZoom: 11,
    });

    (historico ?? []).forEach((h) => {
      const text = missoesTooltip(h.nome, `${h.municipio}/${h.uf}`, h.missoes);
      L.marker(h.coords, { icon: dotIcon(h.missoes.length), keyboard: true, title: `${h.nome} (${h.municipio}/${h.uf})` })
        .bindTooltip(text, { direction: "top", offset: [0, -8], className: "rota-hist-tooltip" })
        .addTo(map);
    });

    const markers = markersRef.current;
    paradas.forEach((p) => {
      const marker = L.marker(p.coords, {
        icon: buildIcon(p, false, compact),
        zIndexOffset: p.status === "atual" ? 500 : 0,
        keyboard: true,
        title: `${p.cidade}/${p.uf}`,
      })
        .on("click", () => onSelectRef.current?.(p.id))
        .addTo(map);
      if (compact) {
        marker.bindTooltip(
          missoesTooltip(p.cidade, `${p.subtitulo ?? p.cidade}/${p.uf}`, paradaMissoes(p)),
          { direction: "top", offset: [0, -8], className: "rota-hist-tooltip" }
        );
      }
      markers.set(p.id, marker);
    });

    // Fix sizing when the container appears after layout/animation.
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      ro.disconnect();
      markers.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [paradas, historico, compact]);

  // Highlight the active stop and fly to it.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    paradas.forEach((p) => {
      const marker = markersRef.current.get(p.id);
      if (!marker) return;
      const isActive = p.id === activeId;
      marker.setIcon(buildIcon(p, isActive, compact));
      marker.setZIndexOffset(isActive ? 1000 : p.status === "atual" ? 500 : 0);
    });
    // First render: keep the fitBounds view so all stops are visible.
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    if (!activeId) return;
    const active = paradas.find((p) => p.id === activeId);
    if (active) map.flyTo(active.coords, Math.max(map.getZoom(), 10), { duration: 1.1 });
  }, [activeId, paradas]);

  return (
    <>
      <div ref={containerRef} className="w-full h-full z-0" />

      <style jsx global>{`
        .rota-divicon { background: transparent; border: none; }
        .leaflet-tile-pane { filter: saturate(0.55) brightness(1.04); }
        .rota-pin {
          width: 28px; height: 28px; border-radius: 9999px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 10px rgba(16, 24, 40, 0.25);
          transition: transform 0.25s ease;
          cursor: pointer;
        }
        .rota-pin--past { background: #4DAD75; border: 3px solid #FEFEFE; }
        .rota-pin--future { background: #FEFAEC; border: 2px dashed #D4A91A; }
        .rota-marker { position: relative; display: flex; align-items: center; justify-content: center; }
        .rota-pin--current {
          width: 56px; height: 56px; background: #284679; border: 4px solid #FEFEFE;
          position: relative; z-index: 1; box-shadow: 0 8px 20px rgba(40, 70, 121, 0.45);
        }
        .rota-pin--current svg { width: 26px; height: 26px; }
        .rota-pin--active { transform: scale(1.2); }
        .rota-hist-dot {
          width: 14px; height: 14px; border-radius: 9999px; background: #284679;
          border: 2px solid #FEFEFE; box-shadow: 0 2px 6px rgba(16, 24, 40, 0.3); cursor: pointer;
        }
        .rota-hist-dot--multi {
          width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
          font-family: var(--font-inter), sans-serif; font-size: 10px; font-weight: 700; line-height: 1; color: #FEFEFE;
        }
        .rota-hist-dot--upcoming { background: #F7CF4A; border-color: #A88615; }
        .rota-hist-dot--upcoming.rota-hist-dot--multi { color: #101828; }
        .rota-tt-badge {
          display: inline-block; margin-top: 6px; padding: 1px 8px; border-radius: 9999px;
          background: #EDF7F2; color: #2F7A50; font-size: 11px; font-weight: 600;
        }
        .rota-tt-list { margin: 6px 0 0; padding: 0; list-style: none; }
        .rota-tt-list li { position: relative; padding-left: 12px; color: #101828; white-space: nowrap; }
        .rota-tt-list li::before {
          content: ""; position: absolute; left: 0; top: 0.6em; width: 5px; height: 5px;
          border-radius: 9999px; background: #4DAD75;
        }
        .rota-hist-tooltip {
          font-family: var(--font-inter), sans-serif; font-size: 12px; line-height: 1.4; color: #101828;
          border: 1px solid #D0D5DD; border-radius: 8px; box-shadow: 0 4px 12px rgba(16, 24, 40, 0.15);
        }
        .rota-hist-anos { color: #667085; }

        /* City name always above the pin */
        .rota-label {
          position: absolute; bottom: calc(100% + 12px); left: 50%; transform: translateX(-50%);
          z-index: 2; white-space: nowrap; pointer-events: none;
          font-family: var(--font-inter), sans-serif; font-weight: 600; font-size: 12px; line-height: 1.2;
          color: #101828; background: #FEFEFE; border: 1px solid #D0D5DD; border-radius: 8px;
          padding: 4px 8px; box-shadow: 0 4px 12px rgba(16, 24, 40, 0.15);
        }
        .rota-label--active { border-color: #284679; color: #284679; }
        .rota-label--below { bottom: auto; top: calc(100% + 10px); }
        .rota-label--current {
          display: flex; flex-direction: column; align-items: center;
          bottom: calc(100% + 18px); font-size: 14px; font-weight: 700;
          color: #FEFEFE; background: #284679; border-color: #284679; padding: 6px 12px;
        }
        .rota-label--current::after {
          content: ""; position: absolute; top: 100%; left: 50%; transform: translateX(-50%);
          border: 6px solid transparent; border-top-color: #284679;
        }
        .rota-label-kicker {
          font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #A0DABB;
        }
      `}</style>
    </>
  );
}
