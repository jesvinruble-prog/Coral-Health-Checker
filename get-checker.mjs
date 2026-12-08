// Runs during "npm run build" (on Vercel). Copies the coral checker into public/ai
// so visitors download it from YOUR site, not from huggingface.co or jsdelivr.net.
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, rename } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist';
const MODEL = 'Xenova/clip-vit-base-patch32';
const HF = `https://huggingface.co/${MODEL}/resolve/main`;

const files = [
  ...['transformers.min.js', 'ort-wasm-simd-threaded.jsep.mjs', 'ort-wasm-simd-threaded.jsep.wasm']
    .map((f) => [`${LIB}/${f}`, `public/ai/lib/${f}`]),
  ...['config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx']
    .map((f) => [`${HF}/${f}`, `public/ai/models/${MODEL}/${f}`]),
];

for (const [url, path] of files) {
  if (existsSync(path)) continue;
  console.log('Downloading', url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
  await mkdir(dirname(path), { recursive: true });
  await pipeline(Readable.fromWeb(res.body), createWriteStream(`${path}.part`));
  await rename(`${path}.part`, path);
}
console.log('Coral checker is ready.');
