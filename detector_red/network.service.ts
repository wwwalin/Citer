import { Injectable, NgZone } from '@angular/core';
import { Network, type ConnectionStatus } from '@capacitor/network';
import type { PluginListenerHandle } from '@capacitor/core';
import { BehaviorSubject } from 'rxjs';

/** Estado de conectividad compartido por el banner, las reservas y la cola offline. */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private readonly statusSubject = new BehaviorSubject<ConnectionStatus>({
    connected: false,
    connectionType: 'unknown',
  });
  readonly status$ = this.statusSubject.asObservable();
  private listener?: PluginListenerHandle;
  private startPromise?: Promise<void>;

  constructor(private readonly zone: NgZone) {}

  get currentStatus(): ConnectionStatus {
    return this.statusSubject.value;
  }

  /** Lee el estado inicial una vez y mantiene el listener durante la vida de la app. */
  start(): Promise<void> {
    this.startPromise ??= this.initialize();
    return this.startPromise;
  }

  private async initialize(): Promise<void> {
    try {
      // getStatus consulta el estado presente; addListener observa cambios futuros.
      const status = await Network.getStatus();
      this.publish(status);
      this.listener = await Network.addListener('networkStatusChange', (nextStatus) => {
        this.publish(nextStatus);
      });
    } catch (error) {
      // Fallback web para que ionic serve también muestre los estados del navegador.
      console.warn('No se pudo iniciar el detector nativo de red.', error);
      this.publish({ connected: navigator.onLine, connectionType: 'unknown' });
      window.addEventListener('online', () => this.publish({ connected: true, connectionType: 'unknown' }));
      window.addEventListener('offline', () => this.publish({ connected: false, connectionType: 'none' }));
    }
  }

  private publish(status: ConnectionStatus): void {
    this.zone.run(() => this.statusSubject.next(status));
  }

  async stop(): Promise<void> {
    await this.listener?.remove();
    this.listener = undefined;
    this.startPromise = undefined;
  }
}
