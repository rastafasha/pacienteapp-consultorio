import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Appointment } from '../models/Appointment.model';
import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class RecordatoriosService {

  appointment: Appointment;

  private router = inject(Router);

  /**
   * Inicializa el listener para abrir la cita cuando el paciente toca la notificación.
   * Llamar en app.component.ts dentro de ngOnInit()
   */
  async inicializarListeners(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    await LocalNotifications.addListener('localNotificationActionPerformed', (notification) => {
      const appointmentId = notification.notification.extra?.appointmentId;
      if (appointmentId) {
        // Ajusta esta ruta según cómo tengas definido el detalle de cita en tu routing
        this.router.navigate(['/appointments', appointmentId]);
      }
    });
  }

  /**
   * Programa los recordatorios (1 día antes y 1 hora antes) usando tu modelo Appointment
   */
  async programarRecordatoriosCita(
    appointment: Appointment,
    nombreDoctor?: string
  ): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    // 1. Limpiamos recordatorios previos de esta cita (útil si reprogramó o canceló)
    await this.cancelarRecordatoriosCita(appointment.id);

    // 2. Validar estado de la cita (asumiendo que status === 1 es activa/pendiente; ajusta según tus códigos)
    // Si la cita ya fue atendida o cancelada, no programamos nada nuevo.
    if (appointment.status === 2 || appointment.status === 3) {
      return;
    }

    const tienePermiso = await this.verificarPermisos();
    if (!tienePermiso) return;

    // Aseguramos que date_appointment se interprete correctamente como objeto Date
    const fechaCita = this.parsearFechaCita(appointment.date_appointment);
    if (!fechaCita) return;

    const ahora = new Date();
    const unDiaAntes = new Date(fechaCita.getTime() - 24 * 60 * 60 * 1000);
    const unaHoraAntes = new Date(fechaCita.getTime() - 60 * 60 * 1000);

    // Personalizamos el texto según si es Teleconsulta o Presencial
    const esTeleconsulta = appointment.modalidad?.toLowerCase().includes('tele') || !!appointment.teleconsulta_link;
    const detalleModalidad = esTeleconsulta ? ' (Teleconsulta)' : ' en consultorio';
    const textoDoctor = nombreDoctor ? ` con ${nombreDoctor}` : '';

    const notifications: ScheduleOptions['notifications'] = [];

    if (unDiaAntes > ahora) {
      notifications.push({
        id: appointment.id * 10 + 1,
        title: 'Recordatorio de cita médica',
        body: `Mañana tienes tu cita${textoDoctor}${detalleModalidad}.`,
        schedule: { at: unDiaAntes, allowWhileIdle: true },
        extra: { appointmentId: appointment.id }
      });
    }

    if (unaHoraAntes > ahora) {
      notifications.push({
        id: appointment.id * 10 + 2,
        title: 'Tu cita comienza en 1 hora',
        body: `Prepárate para tu consulta${textoDoctor}${detalleModalidad}.`,
        schedule: { at: unaHoraAntes, allowWhileIdle: true },
        extra: { appointmentId: appointment.id }
      });
    }

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }


  }

  private parsearFechaCita(rawDate: Date | string): Date | null {
    if (!rawDate) return null;
    if (rawDate instanceof Date) return isNaN(rawDate.getTime()) ? null : rawDate;

    // Arregla el formato "2026-08-27 12:00:00" para que iOS/Safari no dé error
    let isoString = String(rawDate).trim().replace(' ', 'T');

    // Si tu backend guarda las horas en UTC (ej. 12:00:00 = 8:00 AM en Venezuela), descomenta la línea de abajo:
    // if (!isoString.endsWith('Z') && !isoString.includes('+')) isoString += 'Z';

    const fecha = new Date(isoString);
    return isNaN(fecha.getTime()) ? null : fecha;
  }
  /**
   * Sincroniza una lista completa de citas (ideal al cargar "Mis Citas" o el Home)
   */
  async sincronizarListaCitas(appointments: Appointment[]): Promise<void> {
    if (!Capacitor.isNativePlatform() || !appointments?.length) return;

    for (const appt of appointments) {
      await this.programarRecordatoriosCita(appt);
    }
  }

  /**
   * Cancela las notificaciones locales asociadas al ID de la cita
   */
  async cancelarRecordatoriosCita(appointmentId: number): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    await LocalNotifications.cancel({
      notifications: [
        { id: appointmentId * 10 + 1 },
        { id: appointmentId * 10 + 2 }
      ]
    });
  }

  private async verificarPermisos(): Promise<boolean> {
    let estado = await LocalNotifications.checkPermissions();
    if (estado.display === 'prompt') {
      estado = await LocalNotifications.requestPermissions();
    }
    return estado.display === 'granted';
  }
}
