# <img src="Media/SVG/corebite-mark.svg" width="36" height="36" alt=""> Corebite

Corebite es una aplicación web de mensajería para grupos pequeños que quieren hablar desde el navegador y guardar sus conversaciones en un servidor propio. La desarrollo como proyecto final de Desarrollo de Aplicaciones Web. Tomo Discord como referencia para la navegación y las versiones clásicas de TeamSpeak por su ligereza. Quiero que abrir un chat sea igual de sencillo en el móvil que en el ordenador.

## Estado del proyecto

**Corebite está en fase de prototipo local.** Ya puedes crear una cuenta, editar tu perfil, buscar amigos e intercambiar mensajes privados. El historial se conserva al volver a entrar y cada persona puede ajustar la apariencia de sus chats.

Mi siguiente objetivo es validar la mensajería entre dispositivos y el despliegue en Ubuntu. Las llamadas de voz individuales forman parte del alcance previsto para la beta. Los canales que aparecen en la interfaz son espacios de demostración.

## Puesta en marcha

Desarrollo el prototipo con **PHP, HTML, CSS y JavaScript**. Esta versión guarda cuentas y mensajes en archivos JSON. Para probarla necesitas **PHP 8.2** con las extensiones `mbstring` y `fileinfo`. En Windows utilizo el PHP que incluye XAMPP.

**1. Descarga el proyecto.** Puedes usar **Code → Download ZIP** y extraerlo, o clonarlo con Git:

```sh
git clone https://github.com/CristianGR-DEV/Secure-social-platform.git
cd Secure-social-platform
```

**2. Arranca el servidor desde la carpeta que contiene `Index.html`.** En PowerShell con XAMPP:

```powershell
$env:COREBITE_DATA_DIR = Join-Path $env:LOCALAPPDATA 'Corebite-demo'
& 'C:\xampp\php\php.exe' -S 127.0.0.1:8080 dev-router.php
```

En Linux, con PHP instalado:

```sh
COREBITE_DATA_DIR="$HOME/.local/share/corebite-demo" php -S 127.0.0.1:8080 dev-router.php
```

**3. Abre [Corebite en tu navegador](http://127.0.0.1:8080/) y crea una cuenta.** La carpeta indicada en `COREBITE_DATA_DIR` conserva las cuentas, sesiones e historiales de esta prueba. Puedes detener el servidor con `Ctrl+C` y volver a iniciarlo con el mismo comando.

## Prueba tu primera conversación

1. Crea una segunda cuenta en otro perfil de navegador o en una ventana privada.
2. En esa segunda cuenta, abre **Ajustes de cuenta → Mi perfil → Mostrar datos de la cuenta** para consultar el código de amistad.
3. Desde la primera cuenta, busca el nombre de la segunda y envíale una solicitud con ese código. Acéptala desde **Notificaciones** en la segunda cuenta.
4. Abre el chat, envía un mensaje y recarga la página. El mensaje debe seguir en la conversación.

## Documentación y seguimiento

| Recurso | Qué encontrarás |
| --- | --- |
| [Estudio de viabilidad](ESTUDIO_VIABILIDAD.md) | Mis decisiones sobre tecnología, tiempo y coste. |
| [Análisis de riesgos](ANALISIS_RIESGOS.md) | Los problemas que pueden afectar a la beta y cómo pienso abordarlos. |
| [Tablero del proyecto](https://github.com/users/CristianGR-DEV/projects/1/views/3) | Las tareas pendientes, en curso y terminadas. |

Desarrollo y mantengo Corebite como [CristianGR-DEV](https://github.com/CristianGR-DEV). Si encuentras un fallo, puedes comunicarlo en [Issues](https://github.com/CristianGR-DEV/Secure-social-platform/issues) indicando qué navegador usabas y qué pasos seguiste.
