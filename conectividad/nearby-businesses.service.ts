import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BleClient, ScanMode } from '@capacitor-community/bluetooth-le';

export interface NearbyBeacon {
  businessId: string;
  deviceId: string;
}

const CITER_BEACON_PREFIX = 'CITER:';
const SCAN_DURATION_MS = 12_000;
const KNOWN_BUSINESS_IDS = new Set([
  'studio-nova',
  'casa-del-cabello',
  'barberia-central',
  'luna-nails',
  'salon-aurora',
]);

/**
 * Accept both Citer's stable beacon id (CITER:studio-nova) and the
 * human-readable local name that nRF Connect may broadcast (Studio Nova).
 */
function businessIdFromAdvertisedName(name: string): string | undefined {
  const trimmedName = name.trim();
  const withoutPrefix = trimmedName.toLocaleUpperCase().startsWith(CITER_BEACON_PREFIX)
    ? trimmedName.slice(CITER_BEACON_PREFIX.length)
    : trimmedName;
  const normalizedId = withoutPrefix
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return KNOWN_BUSINESS_IDS.has(normalizedId) ? normalizedId : undefined;
}

/** Reads the BLE Complete/Shortened Local Name directly from the AD records. */
function localNameFromAdvertisement(raw?: DataView): string | undefined {
  if (!raw) return undefined;

  let offset = 0;
  while (offset < raw.byteLength) {
    const recordLength = raw.getUint8(offset);
    if (recordLength === 0) break;

    const recordTypeOffset = offset + 1;
    const recordEnd = offset + 1 + recordLength;
    if (recordEnd > raw.byteLength) break;

    const recordType = raw.getUint8(recordTypeOffset);
    // 0x08 = Shortened Local Name, 0x09 = Complete Local Name.
    if (recordType === 0x08 || recordType === 0x09) {
      const bytes = new Uint8Array(raw.buffer, raw.byteOffset + recordTypeOffset + 1, recordLength - 1);
      return new TextDecoder().decode(bytes).trim();
    }

    offset = recordEnd;
  }

  return undefined;
}

@Injectable({ providedIn: 'root' })
export class NearbyBusinessesService {
  private scanning = false;
  private stopTimer?: ReturnType<typeof setTimeout>;

  async scan(onBeaconFound: (beacon: NearbyBeacon) => void, onScanFinished: () => void): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') throw new Error('ANDROID_ONLY');

    await BleClient.initialize();
    if (!(await BleClient.isEnabled())) await BleClient.requestEnable();

    await BleClient.requestLEScan(
      {
        // Do not filter in Android by its cached BluetoothDevice.name. Some
        // advertisers expose the Complete Local Name only in the scan record.
        allowDuplicates: true,
        scanMode: ScanMode.SCAN_MODE_LOW_LATENCY,
      },
      (result) => {
        // Android's plugin version may populate localName from the cached
        // BluetoothDevice name. Prefer the name in the actual BLE packet.
        const advertisedName = localNameFromAdvertisement(result.rawAdvertisement)
          || result.localName?.trim()
          || result.device.name?.trim()
          || '';
        const businessId = businessIdFromAdvertisedName(advertisedName);
        if (businessId) onBeaconFound({ businessId, deviceId: result.device.deviceId });
      },
    );

    this.scanning = true;
    this.stopTimer = setTimeout(() => { void this.stop().finally(onScanFinished); }, SCAN_DURATION_MS);
  }

  async stop(): Promise<void> {
    if (this.stopTimer) clearTimeout(this.stopTimer);
    this.stopTimer = undefined;
    if (!this.scanning) return;
    this.scanning = false;
    await BleClient.stopLEScan();
  }
}
