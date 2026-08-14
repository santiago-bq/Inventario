import { Component, inject } from '@angular/core';
import { NotificacionService, Notificacion } from '../services/notificacion.service';

@Component({
  selector: 'app-notificacion-toast',
  standalone: true,
  imports: [],
  templateUrl: './notification-toast.component.html',
  styleUrl: './notification-toast.component.css'
})
export class NotificacionToastComponent {

  notificacionService = inject(NotificacionService);

  get notificaciones(): Notificacion[] {
    return this.notificacionService.notificaciones();
  }

  cerrar(id: number): void {
    this.notificacionService.cerrar(id);
  }

  iconoPorTipo(tipo: string): string {
    switch (tipo) {
      case 'success': return 'bi-check-circle-fill';
      case 'error':   return 'bi-x-circle-fill';
      case 'warning': return 'bi-exclamation-triangle-fill';
      case 'info':    return 'bi-info-circle-fill';
      default:        return 'bi-bell-fill';
    }
  }

  clasePorTipo(tipo: string): string {
    switch (tipo) {
      case 'success': return 'toast-success';
      case 'error':   return 'toast-error';
      case 'warning': return 'toast-warning';
      case 'info':    return 'toast-info';
      default:        return '';
    }
  }
}