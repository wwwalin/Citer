import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject, Subject, distinctUntilChanged } from 'rxjs';
import { NetworkService } from '../detector_red/network.service';

export interface OfflineAppointment {
  id: string;
  bookingCode: string;
  name: string;
  phone: string;
  email: string;
  business: string;
  service: string;
  date: string;
  time: string;
  price: number;
  createdAt: string;
}

export interface SyncSummary {
  count: number;
  completedAt: string;
}

const PENDING_KEY = 'citer.pending-appointments.v1';
const SYNCED_KEY = 'citer.synced-appointments-demo.v1';

/** Persistencia offline y procesamiento automático al recuperar conectividad. */
@Injectable({ providedIn: 'root' })
export class OfflineBookingService {
  private readonly pendingCountSubject = new BehaviorSubject(0);
  readonly pendingCount$ = this.pendingCountSubject.asObservable();
  private readonly syncEventsSubject = new Subject<SyncSummary>();
  readonly syncEvents$ = this.syncEventsSubject.asObservable();
  private readonly storageReady: Promise<Storage>;
  private syncing = false;

  constructor(private readonly storage: Storage, private readonly network: NetworkService) {
    this.storageReady = this.storage.create().then(async (readyStorage) => {
      const pending = await readyStorage.get(PENDING_KEY) as OfflineAppointment[] | null;
      this.pendingCountSubject.next(pending?.length ?? 0);
      return readyStorage;
    });

    // Cada transición de vuelta a online intenta procesar la cola persistida.
    this.network.status$.pipe(
      distinctUntilChanged((previous, current) => previous.connected === current.connected),
    ).subscribe((status) => {
      if (status.connected) void this.syncPending().catch((error: unknown) => {
        console.error('La cola de citas sigue pendiente de sincronización.', error);
      });
    });
  }

  async saveForLater(appointment: OfflineAppointment): Promise<void> {
    const storage = await this.storageReady;
    const pending = await storage.get(PENDING_KEY) as OfflineAppointment[] | null ?? [];
    await storage.set(PENDING_KEY, [...pending, appointment]);
    this.pendingCountSubject.next(pending.length + 1);
  }

  /**
   * En esta entrega sin backend, procesa la cola y la archiva en Ionic Storage
   * como sincronizada para que el ciclo pueda demostrarse. Con servidor, este
   * bloque se reemplaza por POST idempotente y solo se limpia tras HTTP exitoso.
   */
  async syncPending(): Promise<number> {
    if (!this.network.currentStatus.connected || this.syncing) return 0;
    this.syncing = true;
    try {
      const storage = await this.storageReady;
      const pending = await storage.get(PENDING_KEY) as OfflineAppointment[] | null ?? [];
      if (!pending.length) return 0;

      const existing = await storage.get(SYNCED_KEY) as (OfflineAppointment & { syncedAt: string })[] | null ?? [];
      const knownIds = new Set(existing.map((appointment) => appointment.id));
      const completedAt = new Date().toISOString();
      const moved = pending.filter((appointment) => !knownIds.has(appointment.id));
      await storage.set(SYNCED_KEY, [
        ...existing,
        ...moved.map((appointment) => ({ ...appointment, syncedAt: completedAt })),
      ]);
      await storage.set(PENDING_KEY, []);
      this.pendingCountSubject.next(0);
      this.syncEventsSubject.next({ count: pending.length, completedAt });
      return pending.length;
    } finally {
      this.syncing = false;
    }
  }
}
