# Taskit · Sistema de diseño

Fuente de verdad para cualquier pantalla nueva. Estilo: **minimalista cálido + micro-interacciones**.

## Layout (boceto original)
- Izquierda: lista de áreas (punto de color + nombre), separada por una **línea vertical** fina (`bg-line`).
- Arriba: avatar circular, saludo grande ("Good morning!"), disclosure `▷ open chart`.
- Arriba a la derecha: silencio + píldora **sol | luna**; debajo `open calendar ◁`.
- Contenedor `max-w-6xl`, padding 24px móvil / 56px escritorio. En móvil las áreas pasan a una fila horizontal.

## Color (tokens en `src/index.css`)
| Token | Día | Noche | Uso |
|---|---|---|---|
| `paper` | #fafaf7 | #121211 | fondo |
| `surface` | #f2f1ec | #1c1b1a | hover, área activa |
| `line` | #e4e2db | #2c2b29 | bordes, divisores, pista de progreso |
| `muted` | #6b6862 | #a19e97 | texto secundario (≥4.5:1) |
| `ink` | #1c1b19 | #ecebe6 | texto, botón primario |
| `accent` | #4e7d6f | #8cbfae | foco, hoy en el calendario |

Áreas: `#4e9a96 #c4836a #6b8cae #c9a24d #a77ca0 #7c9a82` (suaves, sirven en ambos temas). El color del área es el **único** color fuerte de la pantalla.

## Tipografía
- Plus Jakarta Sans (variable, autoalojada con @fontsource). Una sola familia.
- Saludo 40–48px semibold, `tracking-tight`. Títulos 20px semibold. Texto 15–16px. Meta 12–14px `text-muted`, `tabular-nums` en números.

## Forma y espaciado
- Escala de 4px. Radios: 12px (`rounded-xl`) en campos/botones/filas; círculos para avatar, check y píldora.
- Sin sombras. Bordes de 1px `border-line`. Botón primario = `bg-ink text-paper`.
- Objetivos táctiles ≥ 44px (`h-11`, `min-h-11`).

## Movimiento
- Micro-interacciones 150–300ms `ease-out`; solo `transform`/`opacity`/colores.
- Completar tarea: rebote del check, onda, trazo del check, confeti pequeño, tachado animado, sonido; la fila baja a "hechas" tras ~900ms.
- Área completa: acorde + confeti grande.
- Todo se apaga con `prefers-reduced-motion`. Sonido silenciable y recordado.

## Accesibilidad
- `:focus-visible` con anillo `accent`. `aria-label` en botones de solo icono. Labels (`sr-only`) en todos los campos.
- Sin emojis como iconos: SVG de trazo 1.75px, 18–24px.
- Probar siempre día y noche, a 375px y 1280px.
