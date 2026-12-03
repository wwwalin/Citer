# Modo offline de Citer

El código implementado está en `offline-booking.service.ts`. Guarda las citas en Ionic Storage antes de mostrar la confirmación. Sin conexión muestra el aviso solicitado y conserva la cita en una cola persistente; al volver la conectividad, procesa automáticamente la cola y la mueve al historial local de sincronización de demostración.

## Prueba de demostración

1. Ejecuta Citer y avanza a elegir fecha y hora.
2. Activa el modo avión y confirma una cita con nombre, teléfono y correo de prueba.
3. Verifica el aviso **Estás sin conexión, tus datos se guardarán localmente** y la confirmación de la cita.
4. Desactiva el modo avión. Citer procesa la cola y muestra un toast con la cantidad procesada; el banner vuelve a **En línea**.
5. Guarda una captura del aviso y otra del toast de sincronización en `modo_offline/capturas/`.

## Alcance de esta versión

Como el proyecto todavía no tiene API ni servidor de citas, el paso de sincronización se simula de forma transparente: los registros pendientes se mueven en Ionic Storage a `citer.synced-appointments-demo.v1`. El flujo offline y la persistencia son reales en el dispositivo, pero la cita aún no se transmite a un negocio o backend. Para una sincronización remota, se debe sustituir ese movimiento local por un `POST` a la API y vaciar la cola solo cuando el servidor responda correctamente.

Las citas incluyen nombre, teléfono y correo; en esta demostración se guardan en el almacenamiento local de la app. Usa datos ficticios al grabar la evidencia.
