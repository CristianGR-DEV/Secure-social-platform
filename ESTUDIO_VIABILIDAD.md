# Estudio de viabilidad de Corebite

**Proyecto Final de Desarrollo de Aplicaciones Web · 4 de diciembre de 2026**

## Dictamen y punto de partida

**Es viable continuar el proyecto académico con el chat privado como recorrido principal. La viabilidad de la beta pública queda condicionada a la capacidad semanal disponible, la conectividad externa y la recuperación de los datos.** Ya se puede demostrar una conversación entre dos cuentas: se registran, se encuentran por nombre, intercambian el código de amistad, se envían mensajes y recuperan el historial al recargar. Falta demostrar ese recorrido en Ubuntu desde redes diferentes, con carga representativa y una copia restaurada.

La población inicial son grupos pequeños que quieren administrar sus propios datos. El valor diferencial que se quiere comprobar es si pueden conversar y personalizar su espacio con poco esfuerzo y con recursos de servidor modestos. La demanda comercial y la capacidad máxima de usuarios siguen sin medirse. [Prototipo y alcance](README.md) · [Código de referencia](https://github.com/CristianGR-DEV/Secure-social-platform/commit/fc69333b8458d9f2ebebc0fb37b927cd27fa314b)

## Viabilidad técnica y elección del stack

| Decisión | Justificación para Corebite | Qué falta contrastar |
| --- | --- | --- |
| Mantener HTML, CSS, JavaScript y PHP | Las páginas de acceso, los ajustes de apariencia y el envío de mensajes ya utilizan este stack. Reutilizar esos flujos concentra el esfuerzo en la mensajería y su operación. | Ejecutar los mismos flujos en Ubuntu y en la matriz de navegadores. Seleccionar un framework PHP solo si resuelve una necesidad medida. |
| Usar el JSON actual como referencia y preparar PostgreSQL para la beta | El JSON permite inspeccionar y restaurar el prototipo con poco montaje. Hoy un envío abre el historial de la conversación y vuelve a escribirlo. Con PostgreSQL se pueden modelar amistades y mensajes, imponer unicidad por envío e indexar la lectura de las últimas páginas. | Comparar latencia, memoria y tamaño con el mismo conjunto de conversaciones. Ensayar migración y restauración conservando participantes, orden e instantes de envío. |
| Desarrollar un servicio propio de mensajería | La beta tiene una identidad por cuenta y conversaciones entre amigos en un único servicio. Matrix ofrece interoperabilidad y federación, pero adoptarlo exigiría integrar identidades, permisos y operación de un servidor adicional. El servicio propio evita esa integración y deja bajo responsabilidad de Corebite la reconexión y los duplicados. | Comparar la consulta periódica actual con un transporte de eventos compatible con PHP. Registrar el tiempo entre envío y recepción en dos clientes antes de elegir. [Arquitectura de Matrix](https://matrix.org/docs/matrix-concepts/elements-of-matrix/) |
| Probar WebRTC para voz individual y TURN cuando haga falta relay | La voz 1:1 forma parte de la beta. Dos usuarios detrás de redes distintas pueden necesitar un intermediario, lo que traslada tráfico al servidor. | Comparar una llamada directa y otra retransmitida. Registrar estabilidad, minutos y bytes de subida en cada caso. [Guía de TURN](https://webrtc.org/getting-started/turn-server) |
| Ensayar el despliegue en el Ubuntu propio | El proyecto dispone de equipo y conexión con IP dinámica. Esto permite medir el coste y el rendimiento reales antes de contratar alojamiento. | Verificar DNS dinámico, HTTPS, acceso desde otra red, reinicio del servicio y restauración en un entorno limpio. |

El flujo reproducible en local y los separadores de fecha por huso horario ya aportan evidencia funcional. La consulta de novedades cada ocho segundos y el historial completo en JSON siguen siendo la referencia de partida para medir mejoras. [Actualización de la bandeja](Media/JS/home-folders.js) · [Almacenamiento del chat](php/chat-storage.php)

## Viabilidad temporal

El calendario comprende seis sprints de cuatro semanas y un cierre de dos semanas, del **1 de noviembre de 2026 al 1 de mayo de 2027**. Las 270 horas incluyen trabajo ya iniciado. La disponibilidad personal y las horas reales pendientes se deben contrastar en el backlog antes de pronosticar la entrega.

| Escenario de planificación | Horas totales | Media semanal en 26 semanas |
| --- | ---: | ---: |
| Estimación de tareas | 270 | 10,4 h |
| Estimación más un 15 % adicional | 310,5 | 11,9 h |
| Estimación más un 20 % adicional | 324 | 12,5 h |

Por ejemplo, **12 horas semanales aportarían 312 horas**. Cubrirían el escenario del 15 % con apenas 1,5 horas libres. La media oculta picos: el sprint de archivos, voz y temas concentra 51 horas en cuatro semanas, unas 12,75 horas semanales antes de imprevistos. Conviene ensayar la conectividad de voz temprano y revisar las horas restantes al final de cada sprint. Si la capacidad real baja, se acuerda un recorte explícito y se protege la demostración de amistad, envío y recuperación del historial. [Plan de sprints](README.md#plan-de-sprints)

## Viabilidad económica

El prototipo utiliza el equipo disponible. Los gastos pendientes de cuantificar para operar la beta son electricidad adicional, dominio, almacenamiento separado de copias y tráfico de relay si se contrata externamente. La dedicación del autor se registra en horas. Para valorar el proyecto profesionalmente, el coste del trabajo se obtiene multiplicando las horas reales por la tarifa acordada.

**Ejemplo de cálculo, con supuestos ilustrativos.** Un consumo adicional de 25 W continuos durante 30 días equivale a 18 kWh. A una tarifa supuesta de 0,25 €/kWh serían **4,50 € al mes solo de electricidad**. Para cerrar el presupuesto se sustituirán ambos supuestos por la medición del equipo y la tarifa de su factura. Al resultado se añaden el dominio anual dividido entre doce, las copias y el relay, si procede. El ancho de banda se estima a partir de los bytes medidos por minuto de llamada retransmitida y los minutos previstos. El presupuesto total queda abierto hasta disponer de estas cifras y de un techo de gasto aprobado.

## Viabilidad operativa y tratamiento de datos

La demostración académica puede realizarse con cuentas ficticias, dos perfiles de navegador y una copia de pruebas. Para un piloto con personas reales, el responsable debe documentar quién administra el servidor, quién puede acceder a mensajes y copias, y cómo se tramitan incidencias y solicitudes sobre los datos. La beta prevé HTTPS y control de acceso. La administración puede leer los mensajes almacenados y esa condición debe explicarse antes del registro. La revisión de privacidad tendrá en cuenta finalidad, minimización, conservación e información a los participantes. [Reglamento General de Protección de Datos, artículos 5 y 13](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679)

## Pruebas que permiten tomar la decisión

| Hito previsto | Evidencia a recoger | Decisión que permite tomar |
| --- | --- | --- |
| Mensajería · 23/01/2027 | Dos amigos en sesiones separadas envían, se desconectan y recuperan los mismos mensajes en orden. Una tercera cuenta carece de acceso. Se registran latencia y memoria en Ubuntu. | Elegir el transporte y confirmar si el historial paginado cabe en el equipo. |
| Multimedia · 20/02/2027 | Llamada entre dos redes externas, con prueba de relay. Adjunto de prueba recuperado únicamente por sus participantes. | Determinar la capacidad de voz y el coste probable del tráfico y del almacenamiento. |
| Despliegue · 17/04/2027 | Acceso HTTPS desde fuera de la LAN y recuperación de una copia en una instalación limpia, con comprobación de cuentas, mensajes y archivos. | Abrir el piloto o mantener la demostración local mientras se resuelve el impedimento. |
| Entrega · 01/05/2027 | Recorrido principal reproducible, resultados registrados y diferencias entre alcance previsto y entregado explicadas en la memoria. | Presentar la versión verificable del Proyecto Final de DAW. |

La próxima decisión técnica es medir el chat actual antes de elegir el transporte definitivo. El registro de riesgos recoge las señales que obligarían a reconsiderar calendario, almacenamiento o apertura pública. [Análisis de riesgos](ANALISIS_RIESGOS.md) · [Backlog oficial](https://github.com/users/CristianGR-DEV/projects/1/views/1)
