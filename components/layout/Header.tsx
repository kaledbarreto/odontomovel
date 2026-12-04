"use client";

import React, { useState, useEffect } from "react";
import { Link } from "react-scroll";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

const NAV_ITEMS: { label: string; desktopLabel?: string; to: string }[] = [
  { label: "Início", to: "inicio" },
  { label: "O Projeto", to: "projeto" },
  { label: "Impacto", to: "impacto" },
  { label: "Como Apoiar", to: "apoio" },
  { label: "Seja Voluntário", desktopLabel: "Voluntário", to: "voluntario" },
  { label: "Formação ASB", to: "formacao-asb" },
  { label: "Transparência", to: "transparencia" },
  { label: "Contato", to: "contato" },
];

// Altura aproximada do header fixo, para o scroll não esconder o topo da seção.
const SCROLL_OFFSET = -72;

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Trava o scroll da página com o menu aberto; fecha com Esc ou ao virar desktop.
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = (e: MediaQueryListEvent) => e.matches && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled ? "bg-white/95 backdrop-blur-md shadow-md py-2 lg:py-3" : "bg-transparent py-3 lg:py-4"
        )}
      >
        <Container className="flex items-center justify-between gap-4">
          <Link to="inicio" smooth={true} duration={500} className="cursor-pointer block shrink-0">
            <Image
              src="/images/logo.png"
              alt="ITBSS"
              width={200}
              height={64}
              className="h-11 sm:h-12 lg:h-14 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            <ul className="flex items-center gap-5">
              {NAV_ITEMS.filter((i) => i.to !== "inicio").map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    smooth={true}
                    duration={500}
                    offset={SCROLL_OFFSET}
                    spy={true}
                    activeClass="!text-primary-500 font-semibold"
                    className={cn(
                      "text-sm font-medium cursor-pointer transition-colors",
                      scrolled ? "text-grayui hover:text-primary-500" : "text-white/80 hover:text-white"
                    )}
                  >
                    {item.desktopLabel ?? item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="apoio" smooth={true} duration={500} offset={SCROLL_OFFSET}>
              <Button size="sm">Quero apoiar</Button>
            </Link>
          </nav>

          {/* Mobile Toggle */}
          <button
            type="button"
            className={cn(
              "lg:hidden -mr-2 p-2 rounded-full transition-colors",
              scrolled ? "text-primary-600 hover:bg-primary-50" : "text-white hover:bg-white/10"
            )}
            onClick={() => setIsOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <Menu size={28} />
          </button>
        </Container>
      </header>

      {/*
        O menu fica FORA do <header>: o backdrop-blur do header cria um novo containing block,
        o que prendia o overlay `fixed` dentro dele ao rolar a página.
      */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 z-[60] bg-white flex flex-col h-[100dvh]"
          >
            <Container className="flex items-center justify-between gap-4 py-3 border-b border-bordercolor shrink-0">
              <Link to="inicio" smooth={true} duration={500} onClick={close} className="cursor-pointer block shrink-0">
                <Image src="/images/logo.png" alt="ITBSS" width={200} height={64} className="h-11 sm:h-12 w-auto object-contain" />
              </Link>
              <button
                type="button"
                onClick={close}
                aria-label="Fechar menu"
                className="-mr-2 p-2 rounded-full text-primary-600 hover:bg-primary-50 transition-colors"
              >
                <X size={28} />
              </button>
            </Container>

            <nav className="flex-1 overflow-y-auto overscroll-contain">
              <Container>
                <ul className="flex flex-col py-4">
                  {NAV_ITEMS.map((item, i) => (
                    <motion.li
                      key={item.to}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i, duration: 0.25 }}
                    >
                      <Link
                        to={item.to}
                        smooth={true}
                        duration={500}
                        offset={SCROLL_OFFSET}
                        onClick={close}
                        className="block py-3.5 border-b border-graylight text-lg font-heading font-semibold text-primary-600 cursor-pointer active:text-primary-800"
                      >
                        {item.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </Container>
            </nav>

            <Container
              className="shrink-0 flex flex-col gap-3 pt-4 border-t border-bordercolor"
              style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
            >
              <Link to="apoio" smooth={true} duration={500} offset={SCROLL_OFFSET} onClick={close} className="block">
                <Button className="w-full">Quero apoiar</Button>
              </Link>
              <Link to="voluntario" smooth={true} duration={500} offset={SCROLL_OFFSET} onClick={close} className="block">
                <Button variant="outline" className="w-full">Quero ser voluntário(a)</Button>
              </Link>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
