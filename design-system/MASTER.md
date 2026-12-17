# Taskit · Sistema de diseño

Fuente de verdad para cualquier pantalla nueva. Estilo: **editorial cálido y profesional + micro-interacciones**, con **Kit** (gatito naranja) como identidad.

## Layout (boceto original)
- Izquierda: lista de áreas (punto de color + nombre), separada por una **línea vertical** fina (`bg-line`).
- Arriba: avatar circular, saludo grande ("Good morning!"), disclosure `▷ open chart`.
- Arriba a la derecha: silencio + píldora **sol | luna**; debajo `open calendar ◁`.
- Contenedor `max-w-6xl`, padding 24px móvil / 56px escritorio. En móvil las áreas pasan a una fila horizontal.

## Kit, la mascota
- Gatito naranja dibujado en SVG (`src/components/Kit.tsx`); cabecita como logo junto a "Tas**Kit**" (Kit en coral).
- Estados: `calm` (parpadea), `happy` (ojos ^ ^, cola rápida; 3 h después de completar o todo al día), `celebrate` (salta y suelta corazones al completar), `sad` (orejas caídas, cejas tristes y lágrima; 12 h sin cambios con tareas pendientes).
- Siempre con burbuja de texto corta y amable. Kit nunca regaña.

## Color (tokens en `src/index.css`)
| Token | Día | Noche | Uso |
|---|---|---|---|
| `paper` | #f3efe7 | #161513 | fondo crema |
| `panel` | #fbf9f5 | #1f1d1a | tarjetas (rounded-[28px], sombra suave) |
| `surface` | #e9e3d8 | #2a2724 | hover |
| `line` | #ddd5c7 | #36322d | bordes, divisor vertical |
| `muted` | #696257 | #aaa397 | texto secundario (≥4.5:1) |
| `ink` | #23211e | #f1ece3 | texto, área activa y botón principal (píldora) |
| `accent` | #e2604f | #f07a68 | coral: hoy, números, corazones. No para texto largo |

Áreas: `#e2604f #4e9a96 #6b8cae #c9a24d #a77ca0 #7c9a82`.

## Tipografía
- Títulos y saludo: **Fraunces** (serif editorial). Interfaz: **Plus Jakarta Sans**. Ambas autoalojadas con @fontsource.
- Saludo 42–52px "Good morning,<br>Nombre". Títulos de tarjeta 28px. Texto 15–16px. Meta 12–14px `text-muted`, `tabular-nums`.

## Forma y espaciado
- Escala de 4px. Botones, campos y áreas en **píldora** (`rounded-full`); tarjetas `rounded-[28px]` en `bg-panel` con sombra muy difusa.
- Objetivos táctiles ≥ 44px.

## Movimiento
- Micro-interacciones 150–300ms `ease-out`; solo `transform`/`opacity`/colores.
- Completar tarea: rebote del check, onda, trazo del check, confeti pequeño, tachado animado, sonido; la fila baja a "hechas" tras ~900ms.
- Área completa: acorde + confeti grande.
- Todo se apaga con `prefers-reduced-motion`. Sonido silenciable y recordado.

## Accesibilidad
- `:focus-visible` con anillo `accent`. `aria-label` en botones de solo icono. Labels (`sr-only`) en todos los campos.
- Sin emojis como iconos: SVG de trazo 1.75px, 18–24px.
- Probar siempre día y noche, a 375px y 1280px.
