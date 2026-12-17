# Citer — Unidad VI: Servicios de Localización y Sensores

## Implementación

- `@capacitor/geolocation`: posición actual, permisos, precisión y seguimiento con `watchPosition()`.
- Leaflet con teselas de OpenStreetMap: mapa interactivo, marcador de posición, radio de precisión y punto de geocerca.
- Geocerca de demostración: distancia calculada en metros con Haversine y radio de 300 m.
- `@capacitor/motion`: lectura del acelerómetro en los ejes X, Y y Z.
- Mensajes de error para permiso denegado, ubicación/GPS desactivado y falta de respuesta GPS.

La pantalla se abre desde **Explorar → Mapa, ubicación y sensores** o desde el menú lateral. La ubicación proviene del dispositivo; la app no genera coordenadas de prueba.

## Preparar Android Studio

1. En la raíz del proyecto ejecuta `npm install`.
2. Ejecuta `npm run build`.
3. Ejecuta `npx cap sync android`.
4. Abre la carpeta `android` en Android Studio y ejecuta la aplicación en un teléfono Android.
5. En el teléfono, activa Ubicación/GPS y acepta el permiso de Citer cuando Android lo solicite.

El mapa descarga teselas de OpenStreetMap y necesita acceso a Internet. La ubicación GPS se obtiene del teléfono y el rastreo deja de consumir batería al detenerlo o salir de la pantalla.

## Flujo de demostración

1. Pulsa **Obtener mi ubicación**. Verifica latitud, longitud, precisión y marcador.
2. Pulsa **Iniciar rastreo continuo**. Muévete a otra ubicación o cambia la posición real con el teléfono, observa el marcador y detén el rastreo.
3. Pulsa **Elegir punto en mapa** y toca el mapa. Comprueba el resultado Haversine dentro/fuera de 300 m.
4. Inicia el acelerómetro, mueve el teléfono suavemente y observa X, Y y Z. Detén el sensor al terminar.
5. Para evidenciar errores, desactiva Ubicación o deniega el permiso de Citer y repite la lectura.

## Capturas necesarias para el informe

1. Coordenadas y precisión.
2. Mapa con posición actual.
3. Rastreo continuo activo.
4. Geocerca dentro del radio.
5. Geocerca fuera del radio.
6. Error de permiso denegado o GPS desactivado.
7. Acelerómetro activo.

Graba el video en un teléfono real para cumplir el requisito de ubicación no simulada; debe durar entre 2 y 3 minutos.
