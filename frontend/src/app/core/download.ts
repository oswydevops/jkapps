/** Pregunta al servidor si el archivo sigue publicado y lanza un error si no lo está. */
export async function checkDownload(url: string, leaving: AbortSignal): Promise<void> {
  const signal = AbortSignal.any([leaving, AbortSignal.timeout(15_000)]);
  const response = await fetch(`${url}/check`, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('El servidor no ofrece esa descarga');
  const { ready } = (await response.json()) as { ready: boolean };
  if (!ready) throw new Error('El archivo no está publicado');
}

/** Lanza la descarga sin salir de la página. */
export function startDownload(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
}

/**
 * Espera a que el archivo empiece a llegar. El navegador no avisa a la página de que una descarga ha
 * empezado, así que se piden a la vez sus cabeceras por el mismo camino y se espera a que lleguen.
 *
 * Solo sirve para saber cuándo avisar: si algo bloquea esta consulta (una extensión, las reglas de
 * seguridad de la página) la descarga sigue su curso, y se espera lo que suele tardar.
 */
export async function downloadBegan(url: string, leaving: AbortSignal): Promise<void> {
  const signal = AbortSignal.any([leaving, AbortSignal.timeout(30_000)]);
  try {
    // HEAD: pedir el archivo y cortarlo atasca en Chrome la conexión que usa la descarga.
    await fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', signal });
    await pause(400);
  } catch {
    await pause(2500);
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
