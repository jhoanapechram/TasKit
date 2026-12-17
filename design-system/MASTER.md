# TasKit · Vibra de archivo (dic 2026)

Toda la app se ve como un archivo de carpetas y expedientes, inspirado en las referencias de Jhoa.
- Colores: mesa gris cálido `#d8d2c6`, hojas de papel `#f2eee5` con grano, kraft `#c2a77d`, oliva `#5d6b3f` (hecho), pizarra `#9aa6b5` (en espera), tinta `#1d1c1a`, óxido `#a8432a` (única acción y sello). Noche: cuarto oscuro `#151513` con hojas `#22211e`.
- Tipografía: Archivo expandida (títulos y números), Instrument Sans (texto), Space Mono para códigos (`FILE_01 //`, `TASKIT_DAILY // 17.12.26`).
- Piezas: hojas con pestaña de carpeta (`Card tab`), clips negros, cinta, nota adhesiva, código de barras, menú como etiquetas de archivo.
- Áreas: archivero de carpetas en perspectiva; la carpeta se abre en un expediente.

---

# TasKit · Sistema de diseño (base: Aparta)

> Vigente desde dic 2026. Sustituye al sistema "Washi" (abajo queda como historial).

## Producto
- Qué hace: organiza tareas, entregas, eventos y recordatorios escolares por áreas (materias).
- Quién: estudiantes y sus amigos, cada quien con su propio enlace.
- Dónde: celular entre clases y laptop al estudiar.

## Objeto protagonista: la ficha de tarea
- Ficha horizontal con talón (fecha en Unbounded) y perforación con muescas (`.ficha`, `.lift`). En celular el talón va arriba.
- Momento con autor: el sello "Hecha" cae al completar (`.sello--in`, 420 ms, golpe grave + dos campanitas). Si terminas todo lo de hoy cae "¡Día cumplido!".
- Áreas conserva el librero: el libro que se abre es el momento de esa pantalla.

## Modo de cada pantalla
| Pantalla | Modo |
|---|---|
| Inicio | Operar (la ficha de Hoy es el objeto) |
| Calendario, Tareas | Operar, denso y quieto |
| Áreas (librero) | Operar con un momento animado |
| Tema noche | Azul marino (superficies de Experiencia) |

## Tokens (paleta pastel, dic 2026)
Día: rosa pastel `#f6b9bb` (fondo con nubes), tarjetas blancas `#fffafa`, ciruela `#5b3a52` (marca), azul cielo `#a9dcf2` (en espera),
verde menta `#8fd17a` / `#3f8a3a` (hecho), frambuesa `#c8325a` (único acento de acción y sello), tinta `#2b1f28`.
Noche: azul cielo profundo `#2f6580` con tarjetas `#3b7795`, texto blanco y acento rosa `#ff7f9e`.
Tipografías: Unbounded (títulos, números, sello; size-adjust 72 %) e Instrument Sans (todo lo demás).
Radios: ficha 28 px, tarjetas 20 px, campos 16 px, controles en píldora. Una sola sombra suave; sin borde + sombra.

## Reglas
- Un botón rojo por pantalla ("Agregar actividad"). Lo demás: azul, contorno o fantasma.
- Estados: sólido = hecha, punteado = pronto, rojo con ícono = vencida.
- Sin mayúsculas sostenidas, sin "·" para unir datos, sin barras laterales de color, sin flechas de texto.
- Español de México en segunda persona. Errores dicen qué pasó y qué hacer.

---

# TasKit · Sistema de diseño "Washi"

Minimalismo japonés contemporáneo: papel washi, tinta sumi y un solo sello bermellón (shu). Calma, orden, mucho espacio y jerarquía tipográfica clara. Kit, el gatito, es la identidad.

## Principios
1. **Un acento.** El bermellón marca lo importante (hoy, vencido, marca, acción). Nada más compite.
2. **Ma (間), el espacio.** El aire separa; usar bordes de 1px solo cuando el espacio no basta. Sin sombras salvo en capas flotantes.
3. **Dos voces.** Serif mincho para títulos y números; gótica limpia para la interfaz.
4. **Calendario como centro.** Toda actividad con fecha vive en el calendario y se puede completar o editar desde ahí.
5. **Calma viva.** Movimiento corto y suave; sonidos opcionales y discretos.

## Arquitectura
- **Inicio** (boceto original): avatar, fecha, saludo, resumen; Kit con burbuja; `▷ open chart` (pendientes, hechas en la semana, próxima entrega, avance por área) y `open calendar ◁` (mini calendario + agenda del día). Debajo: **Hoy** (incluye vencidas) y **Próximos 7 días**.
- **Calendario**: Mes (actividades dentro de cada día), Semana (7 columnas), Día (agenda). Panel lateral del día seleccionado con alta rápida. Filtros por tipo. Navegación ‹ Hoy ›.
- **Tareas**: tabla Estado · Actividad · Tipo · Área · Fecha límite · Días restantes; filtros, búsqueda, orden, recuento.
- **Áreas**: tarjetas con avance y próxima fecha; detalle con nombre editable, color, lista, hechas plegables, borrar con confirmación.
- **Navegación**: barra lateral (escritorio 248px; tablet riel de 76px), barra inferior con botón + en móvil. Barra superior: título, `Nueva (N)`, sonido, píldora día/noche.

## Modelo
Actividad = `task` (Tarea, cuadrado) · `deadline` (Entrega, rombo bermellón) · `event` (Evento, círculo índigo) · `reminder` (Recordatorio, anillo kincha). Forma + color, nunca solo color.

## Color (tokens en `src/index.css`)
| Token | Día | Noche | Uso |
|---|---|---|---|
| `paper` | #f6f3ed | #131312 | fondo washi (textura de puntos 2.5%) |
| `panel` | #fbfaf7 | #1a1a18 | tarjetas |
| `surface` | #eeeae2 | #23221f | hover, seleccionado |
| `line` / `line-strong` | #e2ddd3 / #cfc8bb | #2c2b28 / #3b3935 | hilos |
| `muted` | #6b665d | #a39e94 | texto secundario (≥4.5:1) |
| `ink` | #1e1d1b | #ebe7de | sumi: texto, botón principal |
| `accent` / `accent-ink` | #c4472d / #a63a23 | #e0644a / #ee8a73 | shu: hoy, vencido, marca. `accent-ink` para texto |

Áreas (colores tradicionales, orden fijo, validado para daltonismo con etiquetas directas): Shu #c4472d · Ai #3a64a0 · Kincha #b8893b · Fuji #7a5fae · Matcha #5f8c3e · Sakura #cc6f7c · Sora #3b8fb0.

## Tipografía
- **Shippori Mincho B1** 500/600: saludo (42–58px), títulos (18–28px), números grandes.
- **Zen Kaku Gothic New** 400/500/700: interfaz 15px, meta 12–13px.
- `.eyebrow`: 11px, mayúsculas, tracking .18em, `muted`. `tabular-nums` en fechas y cifras.

## Forma
- Radios: tarjetas 16px, controles 10px, píldoras 999px, casillas 7px (tareas/entregas) o círculo (eventos/recordatorios).
- Objetivos táctiles ≥ 40–44px. Escala de 4px.

## Movimiento (ease `cubic-bezier(.22,1,.36,1)`)
- Cambio de vista: fade + 6px, 320ms; listas escalonadas 40ms.
- Paneles plegables (`.expand`): alto 420ms.
- Modal 260ms; en móvil hoja inferior 320ms. Avisos 260ms, se cierran solos (3–5s), con Deshacer al borrar.
- Fecha seleccionada: círculo que aparece 240ms.
- Completar: casilla rebota, onda de tinta, trazo del check, tachado que se dibuja; Kit salta y caen pétalos de sakura.
- Carga: skeleton con brillo. `prefers-reduced-motion` lo apaga todo.

## Sonido (Web Audio, opcional, recordado)
Completar: campanita "rin" · Guardar: toque de madera · Desmarcar/borrar: nota grave breve · Todo listo: dos campanitas.

## Kit
Silueta de tinta con pecho crema (`--kit-body`, `--kit-belly`). Estados: tranquilo (parpadea), feliz (ojos ^ ^, 3 h tras completar o todo al día), celebrando, triste (12 h sin cambios con pendientes). Logo: sello hanko bermellón con la cara de Kit.

## Checklist antes de publicar
Contraste AA · foco visible · labels en todos los campos · iconos SVG (sin emojis) · día y noche · 390 / 900 / 1440px · `npm run build` y `npm run lint` sin avisos.

## Capa de cuento de hadas
- **Librero (Áreas):** cada área es un libro en un estante de madera. El lomo usa el color del área con bandas doradas (#e6c98a), título vertical en mincho, pendientes y un círculo de avance. Al pasar el cursor el libro se asoma.
- **Abrir un libro:** sale del estante (260ms), viaja al centro girando hasta mostrar la portada (700ms), la tapa se abre con destellos (760ms) y se acerca hasta convertirse en el libro abierto. Sonidos: roce + arpa, glissando + página + campanita.
- **Libro abierto (detalle):** dos páginas con renglones; izquierda portadilla (nombre, avance, color de tapa), derecha actividades ("páginas"). La página derecha entra pasando.
- **Transiciones entre pantallas:** View Transitions; la pantalla nueva entra como hoja que pasa (520ms) con sonido de papel.
- **Completar:** destellos dorados desde la casilla + campanitas pentatónicas con reverberación.
- Todo se desactiva con `prefers-reduced-motion`; los sonidos con el botón de sonido.
