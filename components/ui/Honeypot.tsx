import { HONEYPOT_NAME } from "@/lib/formsubmit";

/** Campo invisível anti-spam (fica fora da tela e fora da navegação por teclado). */
export function Honeypot() {
  return (
    <input
      type="text"
      name={HONEYPOT_NAME}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="absolute -left-[9999px] w-px h-px opacity-0"
    />
  );
}
