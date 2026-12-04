# Estudio de viabilidad de Corebite

Mi primera meta con Corebite es que dos personas puedan encontrarse, agregarse y mantener una conversación desde el móvil o el ordenador. Ese recorrido ya funciona en el prototipo local, incluido volver a abrir el chat y encontrar los mensajes anteriores. Por eso veo viable el proyecto para la entrega de DAW. Para abrirlo a más gente todavía tengo que comprobar cómo responde el servidor fuera de mi red y cuánto trabajo me va a llevar mantenerlo.

## Por qué he elegido estas tecnologías

Estoy desarrollando la interfaz con HTML, CSS y JavaScript, y uso PHP en el servidor. Con esta base ya tengo las cuentas, los perfiles y el chat. Me permite seguir trabajando con XAMPP y dedicar tiempo a lo que más me importa de la aplicación: que se entienda bien, que responda rápido y que se adapte al dispositivo desde el que se usa.

Ahora guardo las cuentas y las conversaciones en archivos JSON. Para el prototipo me resulta cómodo porque puedo revisar qué se ha guardado después de una prueba. El problema aparece cuando una conversación crece, ya que cada envío vuelve a escribir su historial. Para la beta tengo previsto usar PostgreSQL y cargar los mensajes por páginas. Antes de hacer el cambio mediré cuánto tarda en abrirse y actualizarse un chat largo. Después repetiré la prueba con las mismas conversaciones y comprobaré que se mantienen los autores, las fechas y el orden.

He elegido trabajar en una mensajería propia. Para la primera versión me basta con comunicar a usuarios de una misma instalación. Matrix tendría más sentido si quisiera conectar comunidades alojadas en servidores distintos. Con mi elección soy yo quien tiene que resolver la recepción de mensajes, los reintentos y la reconexión. A día de hoy el navegador consulta las novedades periódicamente. El siguiente paso es medir el retraso entre dos cuentas y probar cómo reducirlo. [Arquitectura de Matrix](https://matrix.org/docs/matrix-concepts/elements-of-matrix/)

## Tiempo disponible

Mi planificación inicial abarca 26 semanas y suma **270 horas** entre desarrollo, pruebas, documentación y entrega. Son unas 10,4 horas semanales de media. Si añado el margen del 15 al 20 % que he previsto para imprevistos, la dedicación sube a unas **12–12,5 horas por semana**. Es una estimación del proyecto completo, incluido el trabajo que ya he hecho.

La fecha que me he marcado es el **1 de mayo de 2027**. La parte más ajustada junta archivos, llamadas y personalización en cuatro semanas. Voy a probar pronto una llamada desde dos redes distintas para averiguar si necesito más tiempo o infraestructura. Al terminar cada sprint revisaré lo que me queda con las horas reales delante. Si tengo que reducir alcance, mi prioridad será entregar un chat que pueda demostrar de principio a fin. [Planificación del proyecto](https://github.com/users/CristianGR-DEV/projects/1/views/2)

## Equipo y presupuesto

Ya dispongo de un equipo para desarrollar y de un servidor Ubuntu para las pruebas. Empezaré con ellos. Para calcular lo que costaría mantener la beta abierta tendré en cuenta la electricidad adicional, el dominio, un lugar separado para las copias y el tráfico de las llamadas que necesiten un intermediario.

Por ejemplo, **si** el servidor consumiera 25 W adicionales de forma continua durante 30 días, gastaría 18 kWh. Con una tarifa de ejemplo de 0,25 €/kWh serían 4,50 € ese mes solo en electricidad. Para preparar mi presupuesto usaré el consumo medido y el precio de mi factura. Haré lo mismo con la voz: mediré cuántos datos pasan por TURN durante una llamada antes de decidir si me compensa contratar ese servicio. [Guía de TURN para WebRTC](https://webrtc.org/getting-started/turn-server)

## Qué necesito comprobar antes de abrir la beta

1. **Que el chat funcione desde fuera de casa.** Probaré con dos cuentas en redes distintas. Como mi IP es dinámica, comprobaré también si se puede volver a entrar por HTTPS después de que cambie.
2. **Que cada persona vea solo lo que le corresponde.** Usaré una tercera cuenta para revisar el acceso a conversaciones y adjuntos. Antes del registro explicaré qué datos guardo, para qué los uso y quién puede acceder a ellos. En esta beta la administración del servidor puede leer los mensajes almacenados.
3. **Que pueda recuperar el servicio.** Restauraré una copia en una instalación limpia, iniciaré sesión y comprobaré que cada conversación conserva sus participantes y sus mensajes.
4. **Que voz y texto puedan convivir en el mismo equipo.** Mientras dos personas hablan, probaré el chat y mediré el consumo del servidor y de la conexión de subida. Esos datos me servirán para decidir con cuántas personas puedo empezar.

Puedo seguir desarrollando Corebite con los medios que tengo. La decisión de abrir la beta la tomaré cuando haya probado el acceso externo, los permisos y la restauración, y tenga una cifra de coste basada en mi propio servidor. [Análisis de riesgos](ANALISIS_RIESGOS.md)
