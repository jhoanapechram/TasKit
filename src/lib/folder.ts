/** Color de cartulina: el color del área mezclado con papel */
export const folderPaper = (c: string, k = 42) => `color-mix(in srgb, ${c} ${Math.round(k * 0.7)}%, #cfc3ac)`
/** Código de la pestaña: ÁREA_01 // */
export const code = (i: number) => `ÁREA_${String(i + 1).padStart(2, '0')} //`
