# Citer: búsqueda cercana mediante Bluetooth Low Energy

## Qué hace

En la pantalla **Explorar**, el botón **Buscar** inicia una búsqueda BLE de 12 segundos mientras Citer está en primer plano. La app lee el nombre local directamente del paquete BLE (para no depender del nombre Bluetooth almacenado en caché por Android), reconoce nombres con el formato `CITER:<id-del-negocio>` (por ejemplo `CITER:studio-nova`) y nombres de demostración como `Studio Nova`. Al tocar un negocio detectado, se abre el flujo de servicio y reserva que ya existe en Citer.

El escaneo requiere permiso de dispositivos cercanos/Bluetooth en Android y que Bluetooth esté activo. La búsqueda se puede detener desde la misma tarjeta. La app no mantiene el escaneo en segundo plano ni lee datos personales del emisor.

## Emisores que reconoce la versión de avance

| Nombre local aceptado | Negocio de demostración |
| --- | --- |
| `CITER:studio-nova` o `Studio Nova` | Studio Nova |
| `CITER:casa-del-cabello` o `Casa del Cabello` | Casa del Cabello |
| `CITER:barberia-central` o `Barbería Central` | Barbería Central |
| `CITER:luna-nails` o `Luna Nails` | Luna Nails |
| `CITER:salon-aurora` o `Salón Aurora` | Salón Aurora |

El dispositivo emisor (beacon BLE o teléfono Android configurado como periférico con una herramienta de publicidad BLE) debe transmitir el nombre local anunciado. Para la demostración no se deben usar nombres, teléfonos ni otros datos personales.

## Cómo comprobarlo

### Preparar el teléfono emisor con nRF Connect

Se necesitan dos teléfonos Android: uno ejecuta Citer como escáner y el otro anuncia el beacon de prueba. En el teléfono emisor:

1. Instalar **nRF Connect for Mobile** desde Google Play y activar Bluetooth.
2. Abrir la sección **Advertiser** (anunciante) y crear un anuncio nuevo.
3. En los datos del anuncio, agregar **Complete Local Name** con `Studio Nova` o `CITER:studio-nova`. Citer acepta ambos nombres para esta demostración.
4. Iniciar el anuncio y dejar nRF Connect en primer plano durante la prueba.

La interfaz de nRF Connect puede variar entre versiones. Si no permite cambiar el nombre anunciado, ese teléfono/app no sirve como emisor para esta prueba; se puede usar un beacon BLE o un teléfono compatible con la función Advertiser.

### Probar Citer

1. Abrir el proyecto en Android Studio y compilarlo con un JDK compatible (JDK 21 recomendado para este proyecto).
2. Instalar y abrir Citer en el teléfono escáner con Bluetooth LE.
3. Conceder el permiso de dispositivos cercanos/Bluetooth cuando Android lo solicite.
4. En Citer, abrir **Explorar** y tocar **Buscar**. La búsqueda dura 12 segundos.
5. Confirmar que aparece **Studio Nova** y tocarlo para abrir su ficha.
6. Repetir sin el emisor para mostrar el mensaje de que no se encontraron señales.

Mantener los dos teléfonos cerca para la demostración. El emulador puede no exponer una radio BLE utilizable, así que no sustituye a esta prueba con hardware real.

El emulador puede no exponer una radio BLE utilizable. La prueba completa requiere hardware BLE real y un periférico anunciante; el emulador solo sirve para comprobar el resto de pantallas.

## Alcance y limitaciones

- Esta integración detecta emisores en rol periférico; el plugin Capacitor empleado usa Citer como central BLE. No convierte un teléfono con Citer en un emisor.
- La señal anuncia solo un identificador público del negocio. No se transmiten ni sincronizan citas, clientes, teléfonos o correos por Bluetooth.
- El escaneo dura 12 segundos y solo se inicia tras tocar el botón.
- Los resultados se limitan al catálogo de demostración incluido. Una versión de producción debe asociar los identificadores con un catálogo verificado, obtener consentimiento del negocio y definir autenticación del beacon.
- La intensidad RSSI no se presenta como distancia exacta, porque paredes, posición y antena la alteran.

## Dependencia

Se añadió `@capacitor-community/bluetooth-le` 8.x, cuya rama 8 es compatible con Capacitor 8. Después de instalar dependencias, ejecutar `npx cap sync android` y reconstruir el proyecto Android en Android Studio.
