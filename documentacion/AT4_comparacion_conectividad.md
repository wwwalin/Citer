# AT4 · Tecnologías de conectividad inalámbrica

| Tecnología | Alcance típico | Velocidad orientativa | Consumo | Uso frecuente en apps móviles |
|---|---|---|---|---|
| Wi-Fi | Decenas de metros en interiores; depende del router, banda y obstáculos | Desde decenas de Mb/s hasta varios Gb/s, según generación y equipo | Medio/alto cuando transfiere datos; puede usar ahorro de energía | Internet local, videollamada, descarga y sincronización de archivos |
| Bluetooth / BLE | De unos metros a más de 1 km en condiciones y modos especializados; comúnmente corto alcance | BLE tradicional: 125 kb/s–2 Mb/s; algunas extensiones recientes ofrecen más | Bajo en BLE, especialmente para mensajes pequeños y esporádicos | Relojes, sensores, audífonos, periféricos y proximidad |
| NFC | Típicamente hasta 2 cm en dispositivos compatibles | Aproximadamente 46 kb/s–1.7 Mb/s según modo/dispositivo | Muy bajo; algunos tags funcionan sin batería propia | Pagos por toque, lectura de etiquetas, acceso y emparejamiento |
| 5G | Cobertura de red móvil de kilómetros; varía por banda, operador y zona | La especificación IMT-2020 fija picos ideales de hasta 20 Gb/s de bajada; la experiencia real es menor y variable | Variable; depende de señal, banda, tráfico y uso | Internet móvil de alta capacidad, streaming, mapas y conexión fuera de Wi-Fi |

## Relación con Citer

La tecnología más relevante para Citer es **Wi-Fi**, porque las reservas y su sincronización con el negocio necesitan acceso a Internet. El módulo AP4 detecta cualquier red de datos disponible (Wi-Fi o celular), guarda temporalmente la cita cuando no hay conexión y reintenta al reconectar. NFC o BLE pueden complementar funciones futuras como abrir el perfil del negocio al acercar el teléfono, pero no resuelven la sincronización de una reserva a distancia.

**Nota:** los alcances, velocidades y consumos reales cambian con la generación, antena, configuración, obstáculos, congestión y señal. Los máximos de los estándares describen condiciones ideales, no una garantía de uso.

## Guion para audio de aproximadamente 2 minutos

En las aplicaciones móviles hay varias tecnologías inalámbricas y cada una sirve para una distancia y una cantidad de datos diferente.

Wi-Fi suele cubrir decenas de metros dentro de un local o una casa, aunque las paredes y el router cambian el alcance. Puede alcanzar velocidades muy altas, desde decenas de megabits hasta varios gigabits por segundo según la generación. Su consumo aumenta cuando se transfieren muchos datos. Se usa para navegar, hacer videollamadas, descargar y sincronizar información.

Bluetooth conecta dispositivos cercanos. Su alcance puede variar desde pocos metros hasta distancias mucho mayores con modos especializados. Bluetooth Low Energy está diseñado para consumir poca energía y enviar datos pequeños; es común en relojes, sensores y audífonos. Su velocidad es menor que la de Wi-Fi, por lo que no es la mejor opción para sincronizar grandes cantidades de información.

NFC funciona prácticamente al tocar o acercar dos dispositivos, normalmente a unos pocos centímetros. Su velocidad y alcance son reducidos, y su consumo es muy bajo. Se utiliza para pagos sin contacto, leer etiquetas y controles de acceso.

Por último, 5G brinda conectividad móvil en áreas de cobertura del operador. El estándar contempla velocidades pico ideales de hasta veinte gigabits por segundo de bajada, pero la velocidad real depende de la señal, la banda y la congestión. Su consumo también varía según esas condiciones. Se usa para Internet móvil de alta capacidad y servicios que requieren conexión mientras la persona se desplaza.

Para Citer, Wi-Fi es la más relevante porque la app necesita enviar y sincronizar reservas con los pequeños negocios. Aun así, también debe funcionar con datos móviles y conservar una cita cuando no hay ninguna red. Por eso AP4 combina la detección de conectividad con almacenamiento local y reintento al reconectar.

## Fuentes consultadas

- [Capacitor Network API](https://capacitorjs.com/docs/apis/network)
- [Ionic Storage](https://ionicframework.com/docs/angular/storage)
- [Bluetooth SIG: alcance de Bluetooth](https://www.bluetooth.com/learn-about-bluetooth/key-attributes/range/)
- [Bluetooth SIG: topologías y velocidades BLE](https://www.bluetooth.com/learn-about-bluetooth/topology-options/)
- [NFC Forum: alcance y velocidad NFC](https://nfc-forum.org/learn/nfc-technology/)
- [ITU: parámetros técnicos 5G IMT-2020](https://www.itu.int/en/ITU-R/Documents/ITU-R-FAQ-IMT_2021.pdf)
