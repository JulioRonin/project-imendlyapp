// Prepara fotos en el teléfono antes de subirlas: las endereza, las achica y
// las convierte a JPEG. Una foto de celular pasa de varios MB a unos 200 KB.

export type Encuadre = 'recortar' | 'completo';

export async function prepararImagen(
  file: File,
  { lado, cuadrada }: { lado: number; cuadrada?: Encuadre },
): Promise<Blob> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('No pudimos leer esa imagen. Usa JPG, PNG o WebP.');
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  if (cuadrada) {
    canvas.width = canvas.height = lado;
    ctx.fillStyle = '#FFFFFF'; // fondo para logos con transparencia
    ctx.fillRect(0, 0, lado, lado);
    const k = cuadrada === 'recortar'
      ? lado / Math.min(bmp.width, bmp.height)
      : (lado * 0.84) / Math.max(bmp.width, bmp.height); // completo, con margen
    const w = bmp.width * k, h = bmp.height * k;
    ctx.drawImage(bmp, (lado - w) / 2, (lado - h) / 2, w, h);
  } else {
    const k = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  }
  bmp.close();
  return new Promise((ok, mal) =>
    canvas.toBlob(b => (b ? ok(b) : mal(new Error('No pudimos procesar la imagen.'))), 'image/jpeg', 0.86));
}

/** Ruta dentro del bucket a partir de la dirección pública, para poder borrar el archivo. */
export const rutaEnBucket = (url: string, bucket: string) => url.split(`/object/public/${bucket}/`)[1]?.split('?')[0] ?? null;
