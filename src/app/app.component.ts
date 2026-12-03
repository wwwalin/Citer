import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { NetworkService } from '../../detector_red/network.service';
import { OfflineBookingService } from '../../modo_offline/offline-booking.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(
    public readonly network: NetworkService,
    public readonly offlineBookings: OfflineBookingService,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    void this.network.start();
    this.offlineBookings.syncEvents$.subscribe(({ count }) => {
      void this.showSyncToast(count);
    });
  }

  private async showSyncToast(count: number): Promise<void> {
    const toast = await this.toastController.create({
      message: `Sincronización de demostración: ${count} ${count === 1 ? 'cita archivada' : 'citas archivadas'} localmente.`,
      duration: 3200,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();
  }

  navigateTo(section: string): void {
    window.dispatchEvent(new CustomEvent('citer-menu', { detail: section }));
  }
}
