export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

function getPageContext(): string {
  return Array.from(document.querySelectorAll("section, footer"))
    .map((element) => (element as HTMLElement).innerText)
    .join("\n\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function sendChatMessage(history: ChatMessage[]): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        history: history.slice(-19),
        pageContext: getPageContext(),
      }),
    });
  } catch {
    throw new Error("No se pudo conectar con el asistente. Revisa tu conexión e inténtalo de nuevo.");
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
      ? data.error
      : "El asistente no está disponible en este momento. Inténtalo más tarde.";
    throw new Error(message);
  }
  if (!data || typeof data !== "object" || !("reply" in data) || typeof data.reply !== "string" || !data.reply.trim()) {
    throw new Error("El asistente devolvió una respuesta inválida. Inténtalo de nuevo.");
  }
  return data.reply;
}
