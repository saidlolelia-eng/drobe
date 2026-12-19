
/**
 * Removes a roughly uniform background from a clothing photo.
 * Works on web via canvas flood-fill from the corners. On native, returns
 * the original image unchanged (no canvas available).
 */
export async function cropImage(imageDataUrl: string, box: { x: number; y: number; width: number; height: number }): Promise<string> {
  if (typeof document === 'undefined') return imageDataUrl;
  if (!imageDataUrl.startsWith('data:image/')) return imageDataUrl;
  const x = Math.max(0, Math.min(1, box.x));
  const y = Math.max(0, Math.min(1, box.y));
  const w = Math.max(0.01, Math.min(1 - x, box.width));
  const h = Math.max(0.01, Math.min(1 - y, box.height));
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const sx = Math.round(x * img.width);
        const sy = Math.round(y * img.height);
        const sw = Math.max(1, Math.round(w * img.width));
        const sh = Math.max(1, Math.round(h * img.height));
        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageDataUrl);
          return;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(imageDataUrl);
      }
    };
    img.onerror = () => resolve(imageDataUrl);
    img.src = imageDataUrl;
  });
}

export async function removeBackground(imageDataUrl: string): Promise<string> {
  if (typeof document === 'undefined') return imageDataUrl;
  if (!imageDataUrl.startsWith('data:image/')) return imageDataUrl;

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const max = 512;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h);
        const px = data.data;

        // Sample corner colors to estimate background.
        const samples = [
          [0, 0],
          [w - 1, 0],
          [0, h - 1],
          [w - 1, h - 1],
        ];
        let br = 0,
          bg = 0,
          bb = 0;
        for (const [x, y] of samples) {
          const i = (y * w + x) * 4;
          br += px[i];
          bg += px[i + 1];
          bb += px[i + 2];
        }
        br /= samples.length;
        bg /= samples.length;
        bb /= samples.length;

        const threshold = 46;
        const dist = (i: number) => {
          const dr = px[i] - br;
          const dg = px[i + 1] - bg;
          const db = px[i + 2] - bb;
          return Math.sqrt(dr * dr + dg * dg + db * db);
        };

        // Flood fill from corners, removing connected background pixels.
        const visited = new Uint8Array(w * h);
        const queue: number[] = [];
        const enqueue = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          const i = idx * 4;
          if (dist(i) > threshold) return;
          visited[idx] = 1;
          queue.push(idx);
        };
        enqueue(0, 0);
        enqueue(w - 1, 0);
        enqueue(0, h - 1);
        enqueue(w - 1, h - 1);

        while (queue.length) {
          const idx = queue.shift() as number;
          const x = idx % w;
          const y = Math.floor(idx / w);
          enqueue(x + 1, y);
          enqueue(x - 1, y);
          enqueue(x, y + 1);
          enqueue(x, y - 1);
        }

        for (let i = 0; i < w * h; i++) {
          if (visited[i]) {
            px[i * 4 + 3] = 0;
          }
        }
        ctx.putImageData(data, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(imageDataUrl);
      }
    };
    img.onerror = () => resolve(imageDataUrl);
    img.src = imageDataUrl;
  });
}
