# Wine Portrait Skill

AI-powered wine portrait image generator. Input any wine name, get a premium 1:1 portrait image.

## What It Does

1. **Searches** for a white-background product photo of the wine bottle
2. **Identifies** wine characteristics (type, region, grape, classification)
3. **Designs** a visual theme with matched colors, props, and tasting notes
4. **Generates** a 1:1 portrait image using img2img

## Quick Start

### 1. Prerequisites

- **Node.js 18+** (for global `fetch` in the generation script)
- OpenAI API key (or another img2img-capable API)

### 2. Install

**Claude Code** — copy the skill file to your skills directory:

```bash
# Option A: Copy SKILL.md directly
cp SKILL.md ~/.claude/skills/wine-portrait.md

# Option B: Symlink for development
ln -s "$(pwd)/SKILL.md" ~/.claude/skills/wine-portrait.md
```

**Gemini CLI** — add to your project's `GEMINI.md` or skills directory per your configuration.

### 3. Set Environment Variable

```bash
export OPENAI_API_KEY="sk-..."
```

### 4. Use

```
/wine-portrait Robert Sirugue Vosne-Romanée
/wine-portrait Philippe Chavy Puligny-Montrachet --ref ./my-ref-photo.jpg
```

Batch mode (3 at a time):

```
/wine-portrait Wine A, Wine B, Wine C
```

## Cost Estimate

| Provider | Quality | Size | Cost per Image |
|----------|---------|------|---------------|
| OpenAI GPT Image 2 | High | 1024×1024 | ~$0.10–0.20 |

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `OPENAI_API_HOST` | No | API host override (for proxies). Default: `api.openai.com` |
| `WINE_PORTRAIT_OUTDIR` | No | Output directory. Default: `./output` |

### Using an API Proxy

```bash
export OPENAI_API_KEY="your-key"
export OPENAI_API_HOST="your-proxy.example.com"
```

### Generation Script Features

The provided `scripts/generate.cjs` includes:
- OpenAI **Responses API** format (`/v1/responses` with `image_generation` tool)
- Auto-retry on 429 (rate limit) and 5xx errors (up to 3 retries with backoff)
- 180s timeout per request
- Reference image size check (max 10MB)
- Default output path with timestamp
- API host override for proxy support

## What's Inside

### Visual Theme Knowledge

The skill includes a curated mapping of wine types to visual themes:

| Wine Type | Color Palette | Key Props |
|-----------|--------------|-----------|
| Burgundy White | Cool silver + pale gold | Limestone, white flowers, lemon |
| Burgundy Red | Deep ruby + mahogany | Cherry, cinnamon, rose petals |
| Champagne Blanc de Blancs | Cream white + gold | Chalk, white flowers, coupe |
| Champagne Blend | Warm white + rose gold | Watercolor tones, berries |
| Bordeaux Red | Deep purple + warm gold | Cabernet bunches, cedar |
| Northern Rhône | Deep purple-red + black olive | Lavender, olive, dark berries |
| Southern Rhône | Warm red + ochre | Stones, garrigue, wild berries |

### Vineyard Name Translations

Common French vineyard names mapped to Chinese for the prompt text (Grand Cru, Premier Cru, Champagne sub-regions).

### Tasting Note Keywords

Curated pools of tasting descriptors per wine type, used to add contextual text to the portrait.

### Prompt Templates

3 complete prompt examples:
- Burgundy Red (with Chinese text)
- Champagne Blend (with Chinese text)
- Bordeaux Red (English only — demonstrates language flexibility)

## Platform Support

| Platform | Status |
|----------|--------|
| Claude Code (CLI) | Supported |
| Claude Code (Desktop) | Supported |
| Gemini CLI | Supported (via skill loading) |
| Other AI CLIs | Should work if they support markdown skills + Bash |

## Privacy

Reference images and prompts are sent to the configured image generation API.
Wine names, labels, and branding information will be transmitted to the API provider.

## Legal Notice

Reference images downloaded from wine retailers and producers may be subject to copyright.
This tool is intended for **personal and educational use**. For commercial use (e.g. wine marketing),
ensure you have the right to use the source reference image or use your own photographs.

## Examples

See `examples/` for sample outputs.

## License

MIT
