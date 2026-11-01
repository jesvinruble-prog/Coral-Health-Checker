/**
 * Generates sample coral images on an in-memory canvas and returns data URLs.
 * This guarantees zero CORS issues and gives instant test cases for Healthy and Bleached corals.
 */

export interface SampleCoral {
  id: string;
  name: string;
  type: 'healthy' | 'bleached' | 'blurry';
  description: string;
  dataUrl: string;
}

export function createSampleCorals(): SampleCoral[] {
  if (typeof document === 'undefined') return [];

  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  // 1. Healthy Coral: Vibrant pinks, purples, greens, thriving underwater textures
  ctx.clearRect(0, 0, 400, 400);
  const gradH = ctx.createLinearGradient(0, 0, 400, 400);
  gradH.addColorStop(0, '#023e8a');
  gradH.addColorStop(1, '#0077b6');
  ctx.fillStyle = gradH;
  ctx.fillRect(0, 0, 400, 400);

  // Healthy coral branches (vibrant pink & purple staghorn)
  ctx.save();
  ctx.translate(200, 360);
  const drawBranch = (len: number, angle: number, width: number, color: string) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-width / 2, -len, width, len, [width / 2, width / 2, 0, 0]);
    ctx.fill();

    // Coral polyps
    ctx.fillStyle = '#f43f5e';
    for (let y = -len + 15; y < 0; y += 22) {
      ctx.beginPath();
      ctx.arc(-width / 2 - 3, y, 4, 0, Math.PI * 2);
      ctx.arc(width / 2 + 3, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (len > 35) {
      ctx.translate(0, -len + 10);
      drawBranch(len * 0.72, -0.32, width * 0.75, '#ec4899');
      drawBranch(len * 0.72, 0.32, width * 0.75, '#f43f5e');
    }
    ctx.restore();
  };

  drawBranch(120, -0.05, 34, '#db2777');
  drawBranch(105, -0.38, 28, '#e11d48');
  drawBranch(105, 0.35, 28, '#d946ef');
  ctx.restore();
  const healthyDataUrl = canvas.toDataURL('image/jpeg', 0.92);

  // 2. Bleached Coral: Ghostly white, chalky pale grey/yellow, translucent
  ctx.clearRect(0, 0, 400, 400);
  const gradB = ctx.createLinearGradient(0, 0, 400, 400);
  gradB.addColorStop(0, '#1e293b');
  gradB.addColorStop(1, '#334155');
  ctx.fillStyle = gradB;
  ctx.fillRect(0, 0, 400, 400);

  // Bleached coral branches (chalky pure white & pale beige skeleton)
  ctx.save();
  ctx.translate(200, 360);
  const drawBleachedBranch = (len: number, angle: number, width: number) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-width / 2, -len, width, len, [width / 2, width / 2, 0, 0]);
    ctx.fill();

    // Bare porous skeleton dots
    ctx.fillStyle = '#cbd5e1';
    for (let y = -len + 12; y < 0; y += 18) {
      ctx.beginPath();
      ctx.arc(0, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (len > 35) {
      ctx.translate(0, -len + 10);
      drawBleachedBranch(len * 0.72, -0.32, width * 0.75);
      drawBleachedBranch(len * 0.72, 0.32, width * 0.75);
    }
    ctx.restore();
  };

  drawBleachedBranch(120, -0.05, 34);
  drawBleachedBranch(105, -0.38, 28);
  drawBleachedBranch(105, 0.35, 28);
  ctx.restore();
  const bleachedDataUrl = canvas.toDataURL('image/jpeg', 0.92);

  // 3. Blurry / Non-coral test sample (low-confidence triggering)
  ctx.clearRect(0, 0, 400, 400);
  const gradLow = ctx.createRadialGradient(200, 200, 20, 200, 200, 220);
  gradLow.addColorStop(0, '#94a3b8');
  gradLow.addColorStop(0.5, '#64748b');
  gradLow.addColorStop(1, '#334155');
  ctx.fillStyle = gradLow;
  ctx.fillRect(0, 0, 400, 400);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.arc(150, 150, 80, 0, Math.PI * 2);
  ctx.arc(280, 260, 110, 0, Math.PI * 2);
  ctx.fill();
  const blurryDataUrl = canvas.toDataURL('image/jpeg', 0.85);

  return [
    {
      id: 'sample-healthy',
      name: 'Vibrant Staghorn (Healthy)',
      type: 'healthy',
      description: 'Living coral with active pigmentation and healthy polyps',
      dataUrl: healthyDataUrl,
    },
    {
      id: 'sample-bleached',
      name: 'Ghost Reef (Bleached)',
      type: 'bleached',
      description: 'Stressed coral with expelled zooxanthellae algae, pale skeleton',
      dataUrl: bleachedDataUrl,
    },
    {
      id: 'sample-blurry',
      name: 'Turbid / Murky Water',
      type: 'blurry',
      description: 'Unclear sample to test the < 60% confidence safety warning',
      dataUrl: blurryDataUrl,
    },
  ];
}
