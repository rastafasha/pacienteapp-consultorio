import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Socket, io } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { AppointmentService } from '../../services/appointment.service';

@Component({
  selector: 'app-sala-teleconsulta',
  standalone: false,
  templateUrl: './sala-teleconsulta.component.html',
  styleUrl: './sala-teleconsulta.component.css'
})
export class SalaTeleconsultaComponent {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private appointmentService = inject(AppointmentService);

  citaId = signal<string>('');
  cita = signal<any>(null);
  paciente = signal<any>(null);

  // Estados reactivos: 'verificando' -> 'en_espera' -> 'en_curso' -> 'finalizada'
  estadoSala = signal<'verificando' | 'en_espera' | 'en_curso' | 'finalizada'>('verificando');
  documentoNuevo = signal<any>(null);

  private socket?: Socket;

  ngOnInit(): void {
    
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.citaId.set(id);

    const userStorage = localStorage.getItem('user');
    if (userStorage) {
      this.paciente.set(JSON.parse(userStorage));
    }

    this.verificarCita();
  }

  verificarCita() {
    console.log('Datos recibidos en sala:', {
      citaId: this.citaId(),
      paciente: this.paciente(),
      cita: this.cita()
    });
  this.appointmentService.verificarCita(this.citaId()).subscribe({
    next: (resp: any) => {
      if (resp.ok) {
        this.cita.set(resp.cita);
        this.estadoSala.set('en_espera');
        this.conectarSocketSalaEspera();
      }
    },
    error: (err) => {
      console.error('Error verificando sala:', err);
      // this.router.navigate(['/mis-citas']);
    }
  });
}

  conectarSocketSalaEspera() {
    const token = localStorage.getItem('token'); // ⚠️ Verifica si en la app paciente se llama 'token'

    this.socket = io(environment.socket_url, {
      transports: ['websocket'],
      auth: { token }
    });

    // 1. Esperar a que conecte antes de avisar a Node.js
    this.socket.on('connect', () => {
      console.log('🟢 Paciente conectado a Socket:', this.socket?.id);
      console.log('📤 Enviando a sala de espera:', {
        cita_id: this.citaId(),
        medico_id: this.cita()?.medico_id
      });

      this.socket?.emit('paciente-entra-espera', {
        cita_id: this.citaId(),
        medico_id: this.cita()?.medico_id,
        clinica_id: this.cita()?.clinica_id,
        paciente_nombre: `${this.paciente()?.name || 'Paciente'} ${this.paciente()?.surname || ''}`.trim()
      });
    });

    // 2. El médico admite al paciente -> Enciende videollamada
    this.socket.on('acceso-aprobado', () => {
      console.log('✅ Acceso aprobado por el doctor');
      this.estadoSala.set('en_curso');
    });

    // 3. El médico emite un récipe o presupuesto en vivo
    this.socket.on('nuevo-documento-consulta', (doc) => {
      this.documentoNuevo.set(doc);
    });

    // 4. El médico cierra la consulta
    this.socket.on('consulta-finalizada', () => {
      this.estadoSala.set('finalizada');
    });
  }

  irAMisDocumentos() {
    if (this.documentoNuevo()?.tipo === 'presupuesto') {
      this.router.navigate(['/mis-presupuestos']);
    } else {
      this.router.navigate(['/mis-recipes']);
    }
  }

  ngOnDestroy(): void {
    this.socket?.disconnect();
  }

}
