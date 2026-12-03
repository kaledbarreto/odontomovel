// Envio dos formulários do site via FormSubmit (https://formsubmit.co) — gratuito, sem backend.
//
// ATIVAÇÃO (uma única vez): no primeiro envio, o FormSubmit manda um e-mail de confirmação
// para o endereço abaixo. Basta clicar em "Activate Form" nesse e-mail; a partir daí
// todos os envios chegam normalmente. Envios feitos antes da ativação não são entregues.
//
// Opcional: depois de ativar, o FormSubmit informa um "apelido" aleatório para o e-mail.
// Basta trocá-lo abaixo (no lugar do endereço) para o e-mail não ficar visível no código do site.
//
// TESTE: para receber os envios em outro e-mail (ex.: durante testes), crie um arquivo `.env.local`
// na raiz do projeto com:  NEXT_PUBLIC_FORMSUBMIT_EMAIL=seu-email@gmail.com
// e reinicie o `npm run dev` (ou rode o build de novo). Sem essa variável, usa o e-mail oficial abaixo.
const FORMSUBMIT_DESTINO = process.env.NEXT_PUBLIC_FORMSUBMIT_EMAIL || "itbssbrasil@gmail.com";

const ENDPOINT = `https://formsubmit.co/ajax/${FORMSUBMIT_DESTINO}`;

export type SelectOption = { label: string; value: string };

/** Converte o value de um <Select> no texto que a pessoa viu (ex.: "3060" → "30–60 dias"). */
export function optionLabel(options: SelectOption[], value?: string) {
  if (!value) return "";
  return options.find((o) => o.value === value)?.label ?? value;
}

/** Campo anti-spam invisível: robôs costumam preenchê-lo, pessoas não. */
export const HONEYPOT_NAME = "_honey";

export function isSpam(event?: React.BaseSyntheticEvent) {
  const form = event?.target as HTMLFormElement | undefined;
  const honey = form?.elements?.namedItem?.(HONEYPOT_NAME) as HTMLInputElement | null | undefined;
  return Boolean(honey?.value);
}

interface SendFormParams {
  /** Assunto do e-mail que chega no Gmail */
  assunto: string;
  /** E-mail de quem preencheu: vira o "Responder para" */
  email: string;
  /** Campos exibidos na tabela do e-mail, na ordem: { "Rótulo": "valor" } */
  campos: Record<string, string | undefined>;
  /** Resposta automática enviada para quem preencheu (opcional) */
  respostaAutomatica?: string;
}

export async function sendForm({ assunto, email, campos, respostaAutomatica }: SendFormParams) {
  const body: Record<string, string> = {
    _subject: assunto,
    _template: "table",
    _captcha: "false",
    // "email" é o nome que o FormSubmit usa para o "Responder para" e a resposta automática.
    email,
  };
  for (const [label, value] of Object.entries(campos)) {
    if (value && value.trim()) body[label] = value.trim();
  }
  if (respostaAutomatica) body._autoresponse = respostaAutomatica;

  const request = fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    // Mantém o envio vivo mesmo se a pessoa fechar ou sair da página.
    keepalive: true,
  }).then(async (res) => {
    const json = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
    if (!res.ok || !json || String(json.success) !== "true") {
      throw new Error(json?.message || `Falha no envio (HTTP ${res.status})`);
    }
  });

  // O FormSubmit às vezes demora mais de 1 minuto para responder (mesmo entregando o e-mail).
  // Se a resposta não vier em ESPERA_MAXIMA_MS, consideramos enviado e deixamos a requisição
  // terminar em segundo plano. Erros rápidos (ex.: sem internet, formulário não ativado) ainda aparecem.
  const timeout = new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), ESPERA_MAXIMA_MS));
  const result = await Promise.race([request.then(() => "ok" as const), timeout]);
  if (result === "timeout") {
    request.catch((err) => console.error("[FormSubmit] envio em segundo plano falhou:", err));
  }
}

const ESPERA_MAXIMA_MS = 6000;

export const MENSAGEM_ERRO = "Opa! Não foi possível enviar agora. Tente novamente em alguns minutos.";
