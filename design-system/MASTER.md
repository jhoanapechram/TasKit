# Taskit · Sistema de diseño

Fuente de verdad para cualquier pantalla nueva. Estilo: **ilustrado, colorido y juguetón (pero ordenado) + micro-interacciones**, con **Kit** (gatito naranja) como identidad.

## Layout (boceto original)
- Izquierda: lista de áreas (punto de color + nombre), separada por una **línea vertical** fina (`bg-line`).
- Arriba: avatar circular, saludo grande ("Good morning!"), disclosure `▷ open chart`.
- Arriba a la derecha: silencio + píldora **sol | luna**; debajo `open calendar ◁`.
- Contenedor `max-w-6xl`, padding 24px móvil / 56px escritorio. En móvil las áreas pasan a una fila horizontal.

## Kit, la mascota
- Gatito naranja atigrado estilo cartoon (contorno marrón, pecho crema, mejillas rosadas) dibujado en SVG (`src/components/Kit.tsx`); cabecita como logo junto a "Tas**Kit**" (Kit en coral).
- Estados: `calm` (parpadea), `happy` (ojos ^ ^, cola rápida; 3 h después de completar o todo al día), `celebrate` (salta y suelta corazones al completar), `sad` (orejas caídas, cejas tristes y lágrima; 12 h sin cambios con tareas pendientes).
- Siempre con burbuja de texto corta y amable. Kit## Escena del encabezado
- El saludo vive dentro de una tarjeta-paisaje (`HeroScene.tsx`): cielo en degradado, sol (día) o luna con estrellas (noche), nubes que flotan y colinas verdes. Kit se sienta sobre la colina con su burbuja.
- Botones sobre el paisaje: píldoras blancas translúcidas con sombra suave.

## Color (tokens en `src/index.css`)
| Token | Día | Noche | Uso |
|---|---|---|---|
| `paper` | #f6f3ee | #121430 | fondo |
| `panel` | #ffffff | #1c1f42 | tarjetas `rounded-[28px]` + `shadow-soft` |
| `surface` | #f1ede6 | #262a52 | campos, hover |
| `muted` | #5f6378 | #b3b7d6 | texto secundario (≥4.5:1) |
| `ink` | #1f2340 | #f2f3fb | azul marino: texto y botón principal |
| `accent` | #ff7a45 | #ff8a5b | naranja: nombre, hoy, % |
| `sun` | #ffb547 | #ffe08a | sol/luna, píldora de día |

Áreas (cada una con cuadrito de color e inicial): `#ff7a45 #5cb85c #4aa8f0 #8b7cf6 #f5b82e #ef5d8f`.

## Tipografía
- Títulos: **Fredoka** (redondeada). Interfaz: **Nunito** (redondeada, legible). Autoalojadas con @fontsource.
- Saludo 40–54px "Good morning,<br>**Nombre!**" (nombre en naranja). Títulos de tarjeta 24px. Texto 15–16px semibold.

## Forma y espaciado
- Tarjetas `rounded-[28px]`, encabezado `rounded-[32px]`, campos y botones en píldora, chips de fecha/prioridad.
- Filas de tarea como mini-tarjetas con borde de 2px. Objetivos táctiles ≥ 44px.

ctiles ≥ 44px.

## Movimiento
- Micro-interacciones 150–300ms `ease-out`; solo `transform`/`opacity`/colores.
- Completar tarea: rebote del check, onda, trazo del check, confeti pequeño, tachado animado, sonido; la fila baja a "hechas" tras ~900ms.
- Área completa: acorde + confeti grande.
- Todo se apaga con `prefers-reduced-motion`. Sonido silenciable y recordado.

## Accesibilidad
- `:focus-visible` con anillo `accent`. `aria-label` en botones de solo icono. Labels (`sr-only`) en todos los campos.
- Sin emojis como iconos: SVG de trazo 1.75px, 18–24px.
- Probar siempre día y noche, a 375px y 1280px.
