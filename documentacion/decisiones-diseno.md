# Decisiones de diseño AP4

Citer centraliza la detección de conectividad en `NetworkService`, para que el banner global y el flujo de reservas lean el mismo estado. Al iniciar se consulta `Network.getStatus()` para representar la situación presente; después se escucha `networkStatusChange` para reaccionar sin que el usuario tenga que recargar. El indicador comunica únicamente conectividad de red, porque estar conectado a Wi-Fi o datos móviles no demuestra que Internet o el servidor estén disponibles.

La reserva se escribe primero en Ionic Storage antes de mostrar la confirmación. Así la acción principal puede completarse en modo avión y el aviso aparece junto al botón de confirmación. Se conserva el dato local incluso después de cerrar y volver a abrir la app; el contador del banner permite ver cuántas citas siguen pendientes.

Al recuperar la red, el servicio procesa automáticamente las citas pendientes y actualiza la lista local mediante claves versionadas. La operación es idempotente por código de reserva, para evitar duplicados si el proceso se reintenta. Como Citer aún no dispone de backend, el destino de sincronización es un archivo local de demostración; al conectar una API, la cola debe limpiarse solo tras una respuesta exitosa del servidor.

Se declara `ACCESS_NETWORK_STATE` junto a `INTERNET` en Android. El detector necesita consultar la disponibilidad de red; la app no solicita ubicación ni inspecciona credenciales o el nombre del punto Wi-Fi. Los datos del cliente se guardan en el espacio privado de la app para esta práctica, por lo que la evidencia debe usar datos ficticios.
