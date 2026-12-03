// Navegador/PWA: só pede a permissão. Agendar um lembrete com o app fechado exigiria
// servidor de push, que o projeto não tem. (No celular vale agendador.native.ts.)
export async function agendarDiario(_hora: number, _titulo: string, _texto: string): Promise<boolean> {
  const api = globalThis.Notification;
  if (!api) return false;
  const permissao = api.permission === "granted" ? "granted" : await api.requestPermission();
  return permissao === "granted";
}

export async function cancelarAgendados(): Promise<void> {}
