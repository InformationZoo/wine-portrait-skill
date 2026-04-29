#!/usr/bin/env node

/**
 * Wine Portrait Image Generator
 *
 * Generates wine portrait images using OpenAI's Responses API (img2img via GPT Image 2).
 *
 * Usage:
 *   node generate.cjs "prompt text" --ref reference.jpg
 *   node generate.cjs "prompt text" --ref reference.jpg --out output.png
 *
 * Environment:
 *   OPENAI_API_KEY       - Required. Your OpenAI API key.
 *   OPENAI_API_HOST      - Optional. API host. Default: api.openai.com
 *   WINE_PORTRAIT_OUTDIR - Output directory. Default: ./output
 */

const fs = require('fs');
const path = require('path');

const MAX_RETRIES = 3;
const RETRY_DELAYS = [5000, 15000, 30000];
const TIMEOUT_MS = 180_000;
const MAX_REF_SIZE = 10 * 1024 * 1024; // 10MB

function getConfig() {
  const args = process.argv.slice(2);
  const config = { prompt: '', ref: '', out: '' };

  let i = 0;
  while (i < args.length) {
    if (args[i] === '--ref' && args[i + 1]) {
      config.ref = args[++i];
    } else if (args[i] === '--out' && args[i + 1]) {
      config.out = args[++i];
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log('Usage: node generate.cjs "prompt" --ref <image> [--out <output>]');
      console.log('');
      console.log('Env:   OPENAI_API_KEY       - Required');
      console.log('       OPENAI_API_HOST      - Default: api.openai.com');
      console.log('       WINE_PORTRAIT_OUTDIR - Default: ./output');
      process.exit(0);
    } else {
      config.prompt += (config.prompt ? ' ' : '') + args[i];
    }
    i++;
  }

  if (!config.out) {
    const outDir = process.env.WINE_PORTRAIT_OUTDIR || './output';
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    config.out = path.join(outDir, `portrait-${ts}.png`);
  }

  return config;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function buildApiHost() {
  const host = process.env.OPENAI_API_HOST || 'api.openai.com';
  return host.replace(/^https?:\/\//, '');
}

async function generateImage(prompt, refPath, outPath) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('Error: OPENAI_API_KEY environment variable is required');
    process.exitCode = 1;
    return;
  }

  if (!prompt) {
    console.error('Error: prompt text is required');
    process.exitCode = 1;
    return;
  }

  if (!refPath || !fs.existsSync(refPath)) {
    console.error('Error: reference image not found:', refPath || '(empty)');
    process.exitCode = 1;
    return;
  }

  const refStats = fs.statSync(refPath);
  if (refStats.size > MAX_REF_SIZE) {
    console.error(`Error: reference image too large (${Math.round(refStats.size / 1024 / 1024)}MB, max 10MB)`);
    console.error('Tip: resize the image to ~1024px before using as reference');
    process.exitCode = 1;
    return;
  }

  const outDir = path.dirname(outPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // Build content array for Responses API
  const content = [];

  // Add reference image
  const refImage = fs.readFileSync(refPath);
  const refBase64 = refImage.toString('base64');
  const refExt = path.extname(refPath).slice(1).toLowerCase() || 'png';
  const mime = refExt === 'jpg' || refExt === 'jpeg' ? 'jpeg' : refExt === 'webp' ? 'webp' : 'png';
  content.push({ type: 'input_image', image_url: `data:image/${mime};base64,${refBase64}` });

  // Add text prompt
  content.push({ type: 'input_text', text: prompt });

  const body = {
    model: 'gpt-image-2',
    input: [{ role: 'user', content }],
    tools: [{ type: 'image_generation' }]
  };

  const apiHost = buildApiHost();
  const start = Date.now();
  process.stdout.write('Generating... (img2img)\n');

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      const delay = RETRY_DELAYS[attempt - 1] || 30000;
      process.stdout.write(`Retry ${attempt}/${MAX_RETRIES} in ${delay / 1000}s...\n`);
      await sleep(delay);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    let response;
    try {
      response = await fetch(`https://${apiHost}/v1/responses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        lastError = new Error(`Request timed out after ${TIMEOUT_MS / 1000}s`);
        continue;
      }
      lastError = err;
      continue;
    }
    clearTimeout(timer);

    if (response.status === 429 || response.status >= 500) {
      const retryAfter = response.headers.get('retry-after');
      lastError = new Error(`API ${response.status}${retryAfter ? ` (retry-after: ${retryAfter}s)` : ''}`);
      continue;
    }

    if (!response.ok) {
      const error = await response.text();
      console.error(`API error (${response.status}): ${error}`);
      process.exitCode = 1;
      return;
    }

    const data = await response.json();

    // Handle API-level errors
    if (data.error) {
      console.error(`API error: ${data.error.message}`);
      if (data.error.resets_in_seconds) {
        const h = Math.floor(data.error.resets_in_seconds / 3600);
        const m = Math.floor((data.error.resets_in_seconds % 3600) / 60);
        console.error(`Rate limit resets in: ${h}h ${m}m`);
      }
      process.exitCode = 1;
      return;
    }

    // Parse Responses API output
    const imgItem = data.output?.find(item => item.type === 'image_generation_call' && item.result);
    if (!imgItem) {
      console.error('No image in response');
      process.exitCode = 1;
      return;
    }

    fs.writeFileSync(outPath, Buffer.from(imgItem.result, 'base64'));

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    const sizeKB = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`Done in ${elapsed}s | ${sizeKB}KB`);
    console.log(`Saved: ${path.resolve(outPath)}`);
    return;
  }

  console.error(`Failed after ${MAX_RETRIES} retries: ${lastError?.message}`);
  process.exitCode = 1;
}

const config = getConfig();
generateImage(config.prompt, config.ref, config.out).catch(err => {
  console.error('Fatal error:', err.message);
  process.exitCode = 1;
});
