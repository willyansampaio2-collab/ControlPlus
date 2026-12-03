import * as Notifications from "expo-notifications";

// Celular: notificação local diária, sem servidor.
export async function agendarDiario(hora: number, titulo: string, texto: string): Promise<boolean> {
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: titulo, body: texto },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hora, minute: 0 },
  });
  return true;
}

export async function cancelarAgendados(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
