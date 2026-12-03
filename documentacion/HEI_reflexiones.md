# HEI · Preparación Semana 4 para Citer

## Dos ventajas de una estrategia offline-first

1. **La tarea del usuario no se pierde si se corta la conexión.** En Citer, una persona puede completar una solicitud de cita y la app conserva sus datos en el almacenamiento local hasta que haya red.
2. **La interfaz sigue disponible y responde mejor.** La app puede mostrar la reserva guardada inmediatamente, sin obligar al usuario a repetir el formulario o esperar a que vuelva Internet.

## Una desventaja

La app debe gestionar la cola pendiente y los posibles conflictos de sincronización. Por ejemplo, el negocio podría ocupar el horario mientras el teléfono sigue offline. Citer debe avisar que la cita quedó guardada en el dispositivo, pero no prometer que el negocio ya la recibió hasta confirmar el servidor.

## ¿Cuándo sería crítico que Citer funcione sin Internet?

Cuando un cliente está en un lugar con Wi-Fi inestable o poca cobertura —por ejemplo, dentro de un local, en transporte o durante una interrupción del servicio— y ya completó el formulario de reserva. Guardar los datos localmente evita perder lo escrito. La confirmación final del negocio debe esperar a que exista un backend y se complete la sincronización remota; el prototipo actual solo demuestra la cola local.

## ¿Por qué Android declara permisos de red?

Android separa las capacidades de cada aplicación. El manifiesto declara qué acceso necesita para que el sistema pueda concederlo y combinarlo con los permisos de los plugins. `ACCESS_NETWORK_STATE` permite consultar si hay una red conectada y su tipo; es un permiso de nivel normal y no presenta un diálogo runtime al usuario. `INTERNET` permite abrir conexiones de red. La app no necesita `ACCESS_WIFI_STATE` para mostrar conectado/desconectado y distinguir Wi-Fi frente a datos celulares con Capacitor Network; tampoco necesita leer el SSID ni pedir ubicación para este flujo.

## Fuentes técnicas

- [Capacitor Network API v8](https://capacitorjs.com/docs/v8/apis/network)
- [Android: gestionar el uso de red y permisos](https://developer.android.com/develop/connectivity/network-ops/managing)
- [Android: permiso ACCESS_NETWORK_STATE](https://developer.android.com/reference/android/Manifest.permission#ACCESS_NETWORK_STATE)
- [Ionic: almacenamiento multiplataforma](https://ionicframework.com/docs/core-concepts/cross-platform#storage)
