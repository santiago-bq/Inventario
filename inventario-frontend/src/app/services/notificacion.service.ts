import { Injectable, signal } from '@angular/core';

export type TipoNotificacion = 'success' | 'error' | 'warning' | 'info';

export interface Notificacion {
  id: number;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {

  notificaciones = signal<Notificacion[]>([]);

  private contador = 0;

  mostrar(
    tipo: TipoNotificacion,
    titulo: string,
    mensaje: string,
    duracionMs = 4000
  ): void {
    const id = ++this.contador;

    this.notificaciones.update(lista => [
      ...lista,
      { id, tipo, titulo, mensaje }
    ]);

    setTimeout(() => {
      this.cerrar(id);
    }, duracionMs);
  }

  exito(titulo: string, mensaje: string): void {
    this.mostrar('success', titulo, mensaje);
  }

  error(titulo: string, mensaje: string): void {
    this.mostrar('error', titulo, mensaje, 6000);
  }

  advertencia(titulo: string, mensaje: string): void {
    this.mostrar('warning', titulo, mensaje);
  }

  info(titulo: string, mensaje: string): void {
    this.mostrar('info', titulo, mensaje);
  }

  cerrar(id: number): void {
    this.notificaciones.update(lista =>
      lista.filter(n => n.id !== id)
    );
  }
}