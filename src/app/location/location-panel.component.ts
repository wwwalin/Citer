import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Motion } from '@capacitor/motion';
import { PluginListenerHandle } from '@capacitor/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-location-panel',
  templateUrl: './location-panel.component.html',
  styleUrls: ['./location-panel.component.scss'],
  standalone: false,
})
export class LocationPanelComponent implements AfterViewInit, OnDestroy {
  @Output() readonly close = new EventEmitter<void>();
  @Output() readonly businessSelected = new EventEmitter<string>();
  @Input() businesses: Array<{ beaconId: string; name: string; address: string; latitude?: number; longitude?: number; demo?: boolean }> = [];

  latitude?: number;
  longitude?: number;
  accuracy?: number;
  distanceToGeofence?: number;
  readonly geofenceRadius = 300;
  readonly nearbyRadius = 10_000;
  isInsideGeofence = false;
  isLocating = false;
  isTracking = false;
  isChoosingGeofence = false;
  isReadingMotion = false;
  errorMessage = '';
  motionMessage = 'Pulsa “Iniciar acelerómetro” y mueve el teléfono para ver los cambios.';
  acceleration = { x: 0, y: 0, z: 0 };

  get nearbyBusinesses(): Array<{ beaconId: string; name: string; address: string; demo?: boolean; distance: number }> {
    if (this.latitude === undefined || this.longitude === undefined) return [];
    return this.businesses
      .filter((business) => business.latitude !== undefined && business.longitude !== undefined)
      .map((business) => ({
        ...business,
        distance: this.haversineMeters(this.latitude!, this.longitude!, business.latitude!, business.longitude!),
      }))
      .filter((business) => business.distance <= this.nearbyRadius)
      .sort((first, second) => first.distance - second.distance);
  }

  private map?: L.Map;
  private userMarker?: L.CircleMarker;
  private accuracyCircle?: L.Circle;
  private geofenceCircle?: L.Circle;
  private businessMarkers: L.CircleMarker[] = [];
  private geofencePoint?: L.LatLng;
  private watchId?: string;
  private motionListener?: PluginListenerHandle;
  private destroyed = false;

  constructor(private readonly changeDetector: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    window.setTimeout(() => this.initializeMap(), 0);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    void this.stopTracking();
    void this.stopMotion();
    this.map?.remove();
    this.map = undefined;
  }

  async locateNow(): Promise<void> {
    this.isLocating = true;
    this.errorMessage = '';
    try {
      await this.ensureLocationPermission();
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 25000,
        maximumAge: 0,
      });
      this.updatePosition(position);
    } catch (error) {
      this.errorMessage = this.describeLocationError(error);
    } finally {
      this.isLocating = false;
      this.refreshView();
    }
  }

  async toggleTracking(): Promise<void> {
    if (this.isTracking) {
      await this.stopTracking();
      return;
    }

    this.errorMessage = '';
    try {
      await this.ensureLocationPermission();
      this.isTracking = true;
      const newWatchId = await Geolocation.watchPosition({
        enableHighAccuracy: true,
        timeout: 25000,
        maximumAge: 0,
        interval: 3000,
        minimumUpdateInterval: 3000,
      }, (position, error) => {
        if (this.destroyed) return;
        if (error) {
          this.errorMessage = this.describeLocationError(error);
          this.refreshView();
          return;
        }
        if (position) this.updatePosition(position);
      });
      this.watchId = newWatchId;
      if (this.destroyed || !this.isTracking) await this.clearWatch(newWatchId);
    } catch (error) {
      this.isTracking = false;
      this.errorMessage = this.describeLocationError(error);
    } finally {
      this.refreshView();
    }
  }

  async stopTracking(): Promise<void> {
    this.isTracking = false;
    const id = this.watchId;
    this.watchId = undefined;
    if (id) await this.clearWatch(id);
    this.refreshView();
  }

  chooseGeofenceOnMap(): void {
    this.isChoosingGeofence = true;
    this.errorMessage = 'Toca el mapa para elegir el centro de la geocerca.';
    this.refreshView();
  }

  useCurrentPositionAsGeofence(): void {
    if (this.latitude === undefined || this.longitude === undefined) {
      this.errorMessage = 'Obtén primero tu ubicación actual para usarla como centro.';
      return;
    }
    this.setGeofencePoint(L.latLng(this.latitude, this.longitude));
    this.errorMessage = 'Centro de geocerca establecido en tu posición actual.';
  }

  async toggleMotion(): Promise<void> {
    if (this.isReadingMotion) {
      await this.stopMotion();
      return;
    }

    try {
      const motionEvent = DeviceMotionEvent as typeof DeviceMotionEvent & {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof motionEvent?.requestPermission === 'function') {
        const permission = await motionEvent.requestPermission();
        if (permission !== 'granted') throw new Error('PERMISSION_DENIED');
      }

      this.motionListener = await Motion.addListener('accel', (event) => {
        const value = event.accelerationIncludingGravity ?? event.acceleration;
        this.acceleration = {
          x: value.x ?? 0,
          y: value.y ?? 0,
          z: value.z ?? 0,
        };
        this.motionMessage = 'Acelerómetro activo. Mueve el teléfono para ver cómo cambian los ejes.';
        this.refreshView();
      });
      this.isReadingMotion = true;
      this.motionMessage = Capacitor.isNativePlatform()
        ? 'Acelerómetro conectado al sensor del teléfono.'
        : 'Acelerómetro del navegador activo si el dispositivo permite sensores.';
    } catch (error) {
      this.motionMessage = this.isPermissionError(error)
        ? 'No se concedió permiso para acceder al movimiento del dispositivo.'
        : 'No se pudo iniciar el acelerómetro. Comprueba que el dispositivo tenga sensor de movimiento.';
    } finally {
      this.refreshView();
    }
  }

  async stopMotion(): Promise<void> {
    const listener = this.motionListener;
    this.motionListener = undefined;
    if (listener) await listener.remove();
    this.isReadingMotion = false;
    this.motionMessage = 'Acelerómetro detenido.';
    this.refreshView();
  }

  private async ensureLocationPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    const current = await Geolocation.checkPermissions();
    if (current.location === 'granted' || current.coarseLocation === 'granted') return;
    const requested = await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
    if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
      throw new Error('PERMISSION_DENIED');
    }
  }

  private updatePosition(position: Position): void {
    this.latitude = position.coords.latitude;
    this.longitude = position.coords.longitude;
    this.accuracy = position.coords.accuracy;
    const here = L.latLng(this.latitude, this.longitude);

    if (this.map) {
      if (!this.userMarker) {
        this.userMarker = L.circleMarker(here, {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: '#7137c7',
          fillOpacity: 1,
        }).addTo(this.map).bindPopup('Tu ubicación actual');
      } else {
        this.userMarker.setLatLng(here);
      }
      if (!this.accuracyCircle) {
        this.accuracyCircle = L.circle(here, {
          radius: this.accuracy,
          color: '#7137c7',
          weight: 1,
          fillColor: '#7137c7',
          fillOpacity: 0.1,
        }).addTo(this.map);
      } else {
        this.accuracyCircle.setLatLng(here).setRadius(this.accuracy);
      }
      this.map.setView(here, Math.max(this.map.getZoom(), 15));
    }
    this.updateGeofenceDistance();
    this.refreshBusinessMarkers();
    this.errorMessage = '';
    this.refreshView();
  }

  private initializeMap(): void {
    const element = document.getElementById('citer-location-map');
    if (!element || this.destroyed || this.map) return;

    this.map = L.map(element, { zoomControl: true }).setView([19.4517, -70.6970], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);
    this.map.on('click', (event: L.LeafletMouseEvent) => {
      if (!this.isChoosingGeofence) return;
      this.setGeofencePoint(event.latlng);
      this.errorMessage = 'Centro de geocerca actualizado. La distancia se calcula con Haversine.';
      this.refreshView();
    });
    if (this.latitude !== undefined && this.longitude !== undefined) {
      this.map.setView([this.latitude, this.longitude], 16);
    }
    this.refreshBusinessMarkers();
    window.setTimeout(() => this.map?.invalidateSize(), 100);
  }

  private refreshBusinessMarkers(): void {
    if (!this.map) return;
    this.businessMarkers.forEach((marker) => marker.remove());
    this.businessMarkers = [];
    for (const business of this.businesses) {
      if (business.latitude === undefined || business.longitude === undefined) continue;
      const marker = L.circleMarker([business.latitude, business.longitude], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#159451',
        fillOpacity: 1,
      }).addTo(this.map);
      marker.bindPopup(`${business.name}${business.demo ? ' · Negocio de demostración' : ''}<br>${business.address}`);
      this.businessMarkers.push(marker);
    }
  }

  private setGeofencePoint(point: L.LatLng): void {
    this.geofencePoint = point;
    this.isChoosingGeofence = false;
    if (!this.map) return;
    if (this.geofenceCircle) this.geofenceCircle.remove();
    this.geofenceCircle = L.circle(point, {
      radius: this.geofenceRadius,
      color: '#159451',
      weight: 2,
      fillColor: '#25c86a',
      fillOpacity: 0.12,
    }).addTo(this.map).bindPopup(`Geocerca de ${this.geofenceRadius} m`);
    this.updateGeofenceDistance();
    this.map.setView(point, Math.max(this.map.getZoom(), 15));
    this.refreshView();
  }

  private updateGeofenceDistance(): void {
    if (!this.geofencePoint || this.latitude === undefined || this.longitude === undefined) {
      this.distanceToGeofence = undefined;
      return;
    }
    this.distanceToGeofence = this.haversineMeters(
      this.latitude,
      this.longitude,
      this.geofencePoint.lat,
      this.geofencePoint.lng,
    );
    this.isInsideGeofence = this.distanceToGeofence <= this.geofenceRadius;
  }

  private haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const earthRadius = 6371000;
    const radians = (degrees: number) => degrees * Math.PI / 180;
    const deltaLat = radians(lat2 - lat1);
    const deltaLon = radians(lon2 - lon1);
    const a = Math.sin(deltaLat / 2) ** 2
      + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(deltaLon / 2) ** 2;
    return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private describeLocationError(error: unknown): string {
    const value = error as { code?: number | string; message?: string };
    const code = String(value?.code ?? '');
    const message = `${value?.message ?? error ?? ''}`.toLowerCase();
    if (code === 'PERMISSION_DENIED' || code === '1' || message.includes('permission') || message.includes('denied')) {
      return 'Permiso de ubicación denegado. Actívalo en Ajustes > Aplicaciones > Citer > Permisos > Ubicación.';
    }
    if (code === 'OS-PLUG-GLOC-0007' || code === 'OS-PLUG-GLOC-0009' || code === 'OS-PLUG-GLOC-0016'
      || message.includes('location services') || message.includes('location is disabled') || message.includes('gps')) {
      return 'La ubicación o el GPS están desactivados. Activa Ubicación en los ajustes rápidos del teléfono y vuelve a intentar.';
    }
    if (code === 'OS-PLUG-GLOC-0010' || code === '3' || message.includes('timeout') || message.includes('timed out')) {
      return 'No llegó una posición a tiempo. Sal a un lugar con mejor señal GPS y vuelve a intentar.';
    }
    return 'No se pudo obtener la ubicación. Comprueba el GPS, los permisos y que estés en un lugar con señal.';
  }

  private isPermissionError(error: unknown): boolean {
    const value = error as { code?: string; message?: string };
    return value?.code === 'PERMISSION_DENIED' || `${value?.message ?? ''}`.includes('denied');
  }

  private async clearWatch(id: string): Promise<void> {
    try {
      await Geolocation.clearWatch({ id });
    } catch {
      // El callback de seguimiento ya pudo finalizar al cambiar de pantalla.
    }
  }

  private refreshView(): void {
    this.changeDetector.detectChanges();
  }
}
