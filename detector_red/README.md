# Detector de red de Citer

El código implementado está en `network.service.ts`. Lee el estado inicial con `Network.getStatus()` y escucha los cambios con `Network.addListener('networkStatusChange', ...)`. El banner compartido de la app está en `src/app/app.component.html` y `src/app/app.component.scss`.

## Instalar y sincronizar

Desde la raíz de Citer:

```bash
npm install
npx cap sync android
```

Android declara `INTERNET` y `ACCESS_NETWORK_STATE` en `android/app/src/main/AndroidManifest.xml`. El permiso de red permite que el sistema entregue el estado de conectividad; no se pide permiso de ubicación ni se lee el nombre de la red Wi-Fi.

## Prueba de demostración

1. Ejecuta Citer en un emulador Android o teléfono.
2. Con internet, captura el banner verde **En línea**.
3. Activa el modo avión del emulador/teléfono y espera el evento; captura **Sin conexión**.
4. Desactiva modo avión y captura el regreso a **En línea**.

Guarda las capturas de estos dos estados en `detector_red/capturas/`. En el emulador de Android Studio, el botón de tres puntos abre **Extended controls → Cellular**; allí puedes desactivar los datos móviles. También se puede usar el panel rápido de Android para el modo avión.

> El plugin detecta conexión a una red, no garantiza que esa red tenga acceso a Internet o que un servidor específico responda.
