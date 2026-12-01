// Reduce una foto en el navegador antes de subirla: lado mayor de MAX_SIDE px y WebP.
// Una foto de celular de 3 MB queda en ~200–300 KB, y eso es lo que más baja el egress.
const MAX_SIDE = 1600
const WEBP_QUALITY = 0.8
const JPEG_QUALITY = 0.85

export async function shrinkImage(file) {
  // createImageBitmap aplica la orientación EXIF, así que las fotos verticales no salen giradas.
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  // Safari no codifica WebP desde canvas y devuelve PNG sin avisar: en ese caso, JPEG.
  let blob = await toBlob(canvas, 'image/webp', WEBP_QUALITY)
  if (blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', JPEG_QUALITY)

  // Si la original ya pesaba menos (p. ej. un WebP pequeño), se sube tal cual.
  if (blob.size >= file.size && scale === 1) return file
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const name = file.name.replace(/\.[^.]+$/, '') + '.' + ext
  return new File([blob], name, { type: blob.type })
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo procesar la foto'))), type, quality),
  )
}
