# Análisis de riesgos de Corebite

Al probar Corebite en local puedo registrar dos cuentas, añadirlas como amigas y comprobar que el chat conserva los mensajes. El siguiente paso cambia bastante las cosas. Si otras personas van a usar mi servidor, tengo que saber qué pasa cuando crece el historial, falla la conexión o necesito recuperar una copia. Estos son los riesgos que voy a seguir durante el desarrollo.

## Qué voy a atender primero

Valoro cada riesgo del 1 al 3 en dos aspectos: la probabilidad de que ocurra y el impacto que tendría. Multiplico ambos valores para ordenar el trabajo. Una puntuación de 6 a 9 tiene prioridad alta, de 3 a 4 tiene prioridad media y de 1 a 2 tiene prioridad baja. Si un fallo permite leer una conversación ajena o provoca pérdida de datos, detendré la apertura de la beta aunque lo haya considerado poco probable.

| Riesgo | Probabilidad × impacto | Cómo lo detectaré | Qué haré |
| --- | --- | --- | --- |
| El chat se vuelve lento a medida que crece el historial. | 3 × 3 = 9 | Compararé cuánto tarda en abrirse la misma conversación con cientos y con miles de mensajes de prueba. También probaré qué pasa si dos personas escriben a la vez. | Usaré esas medidas para probar la carga por páginas y la migración a PostgreSQL. Mantendré el grupo de pruebas dentro de la capacidad que haya comprobado. |
| Intento abarcar más de lo que puedo terminar para la entrega. | 3 × 3 = 9 | Al cerrar cada sprint compararé las horas que había previsto con las que he necesitado y revisaré qué tareas siguen bloqueadas. | Protegeré primero el recorrido de cuenta, amistad y chat. Si falta tiempo, dejaré por escrito qué función aplazo y cómo afecta a la beta. |
| Alguien consigue ver datos de otra cuenta. | 2 × 3 = 6 | Probaré con dos cuentas amigas y una tercera sin relación. Revisaré también dónde guarda el servidor los historiales y sus copias. | Comprobaré los permisos en el servidor. Si una cuenta ve algo que no le corresponde, restringiré el acceso y repetiré la prueba después de corregirlo. |
| Una copia está incompleta o una migración mezcla o pierde mensajes. | 2 × 3 = 6 | Restauraré la copia en otra instalación y comprobaré los participantes, el número de mensajes y su orden. | Conservaré la versión anterior hasta terminar esa comparación. Si encuentro diferencias, pararé la migración y recuperaré la última copia verificada. |
| La llamada de voz funciona en casa y falla cuando cada persona está en una red distinta. | 2 × 3 = 6 | Haré una llamada entre wifi y datos móviles. Comprobaré si necesita pasar por un servidor TURN y cuánto tráfico consume en ese caso. | Si la conexión propia se queda corta, calcularé el coste de un servidor de apoyo y mantendré la voz en pruebas mientras decido si puedo asumirlo. |
| La beta deja de estar accesible al cambiar mi IP pública. | 2 × 3 = 6 | Tras un cambio de IP o un reinicio, intentaré entrar por HTTPS desde fuera de mi red. | Probaré el DNS dinámico y documentaré cómo recuperar el acceso. Mantendré una copia local preparada para la presentación académica. |
| Los archivos adjuntos llenan el disco o quedan accesibles para otros usuarios. | 2 × 3 = 6 | Mediré el espacio que queda después de varias cargas y comprobaré quién puede descargar cada archivo. | Aplicaré límites de tamaño y permisos de descarga. Si se compromete el historial o sus copias, suspenderé las cargas hasta resolverlo. |
| Al reintentar un envío aparece dos veces, o la fecha del chat cambia antes de tiempo. | 2 × 2 = 4 | Enviaré mensajes a ambos lados de medianoche con dos husos horarios y repetiré un envío tras cortar la conexión. | Comprobaré el identificador de envío y la hora original. Repetiré estos casos cada vez que cambie el almacenamiento. |
| Una personalización dificulta leer o utilizar el chat. | 2 × 2 = 4 | Probaré en móvil con texto grande y en ordenador con teclado. Me fijaré en si se distinguen el nombre, la hora, el mensaje y el control seleccionado. | Corregiré las combinaciones que fallen y volveré a comprobar los estilos de chat afectados. |

## Cómo voy a revisarlo

Llevaré cada incidencia a la tarea correspondiente con la versión que he probado, lo que esperaba y lo que ha ocurrido. Para mí, una copia queda comprobada cuando consigo abrir el chat restaurado con las cuentas correctas. Con ese mismo criterio revisaré el acceso desde otra red y la privacidad de las conversaciones antes de invitar a gente a la beta. [Backlog de Corebite](https://github.com/users/CristianGR-DEV/projects/1/views/1)
