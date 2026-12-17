/** Color de cartulina: el color del área mezclado con papel */
export const folderPaper = (c: string, k = 42) => `color-mix(in srgb, ${c} ${k}%, #efe8dc)`
/** Código de la pestaña: ÁREA_01 // */
export const code = (i: number) => `ÁREA_${String(i + 1).padStart(2, '0')} //`
