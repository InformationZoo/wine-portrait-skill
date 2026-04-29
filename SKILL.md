---
name: wine-portrait
description: Generate premium 1:1 wine portrait images via img2img. Input a wine name, auto-search reference photo, design visual theme, generate image.
trigger: User says "wine portrait", "形象图", "portrait", or uses `/wine-portrait`.
---

# Wine Portrait — Wine Portrait Generator

> Generate premium 1:1 portrait images for any wine. Input a wine name → auto-search reference → design visual theme → generate image.

## Prerequisites

- **Node.js 18+** (for global `fetch` in the generation script)
- An **img2img capable image generation tool**. Configure one of:

| Option | Setup |
|--------|-------|
| **OpenAI GPT Image** | Set `OPENAI_API_KEY` env var. Uses `scripts/generate.cjs`. |
| **Custom command** | The AI agent will assemble the command. Provide your tool's CLI syntax. |

**Cost estimate**: ~$0.10–0.20 per image (OpenAI GPT Image 2, high quality, 1024×1024).

**Privacy**: Reference images and prompts are sent to the image generation API. Wine names, labels, and branding will be transmitted to the API provider.

## Input

```
/wine-portrait <wine name>
/wine-portrait <wine name> --ref <path to local reference image>
```

- No `--ref`: auto-search for a white-background product photo
- With `--ref`: skip search, use the specified image directly

---

## Process

### Step 1: Get Reference Image

**With `--ref`** → use directly, skip to Step 2.

**Without `--ref`** → search for white-background product photo:

Use WebSearch to find product images:
```
"{wine name} bottle product image white background"
```

**Source priority**: Winery official site > Wine-Searcher/Vivino > Major retailers > CellarTracker

Download the best result:
```bash
curl -sL "{image_url}" -o "./tmp/ref-{slug}.jpg"
```

**Reference image quality checklist** (must pass):
- White or light background, no clutter
- Well-lit, label clearly readable
- Front or slight angle view, complete bottle
- File size < 10MB (base64 encoding will be ~33% larger)
- Fails → try another source. Better no generation than bad reference.

### Step 2: Identify Wine Characteristics

Auto-detect from the wine name:

| Attribute | How to determine |
|-----------|-----------------|
| Type | Champagne / Still White / Still Red / Rosé |
| Region | Burgundy / Champagne / Bordeaux / Rhône / Other |
| Grape | Chardonnay / Pinot Noir / Cabernet / Blend / Other |
| Classification | Grand Cru / Premier Cru / Village / Regional |

**Well-known vineyard name translations** (optional — use when the locale calls for it):

**Burgundy Grand Cru:**
- Le Montrachet → 蒙哈榭
- Chevalier-Montrachet → 骑士-蒙哈榭
- Bâtard-Montrachet → 巴塔-蒙哈榭
- Corton-Charlemagne → 科通-查理曼
- Romanée-Conti → 罗曼尼-康帝
- La Tâche → 拉塔什
- Richebourg → 里奇堡
- Musigny → 慕西尼
- Chambertin → 香贝丹
- Clos de Tart → 塔特园
- Clos de Vougeot → 沃格城堡

**Burgundy Premier Cru (common):**
- Les Pucelles → 少女园
- Les Folatières → 花田园
- Les Suchots → 苏晓园
- Clos Saint-Jean → 圣约翰园
- Malconsorts → 恶邻园

**Champagne sub-regions:**
- Côte des Blancs → 白丘
- Montagne de Reims → 兰斯山
- Vallée de la Marne → 马恩河谷

### Step 3: Design Prompt

**Visual Theme Mapping:**

| Wine Type | Color Palette | Key Props |
|-----------|--------------|-----------|
| Burgundy White | Cool silver + pale gold | Limestone + white flowers + lemon |
| Burgundy Red | Deep ruby + mahogany | Cherry + cinnamon + rose petals |
| Champagne Blanc de Blancs | Cream white + gold | Chalk + white flowers + coupe glass |
| Champagne Blend | Warm white + rose gold | Watercolor tones + berries |
| Champagne Rosé | Rose pink + seashell | Rose petals + strawberry |
| Bordeaux Red | Deep purple + warm gold | Cabernet bunches + cedar |
| Northern Rhône | Deep purple-red + black olive | Lavender + olive + dark berries |
| Southern Rhône | Warm red + ochre | Stones + garrigue + wild berries |
| Other White | Light green + lemon | Green apple + mineral stones |
| Other Red | Deep red + warm brown | Oak + dark berries |

**Tasting Note Keywords** (pick 3 per type):

- **Burgundy White**: Minerality / White flowers / Citrus / Brioche / Honey / Nuts
- **Burgundy Red**: Red berries / Black berries / Floral / Spice / Earth / Mushroom
- **Champagne**: Mineral / White fruit / Yeast / Citrus / Brioche
- **Bordeaux**: Blackcurrant / Cedar / Tobacco / Vanilla / Leather
- **Rhône**: Lavender / Olive / White pepper / Dark fruit / Garrigue

**Prompt Template:**

```
Square 1:1 premium wine portrait. Use the exact bottle from the reference image.
The bottle must be perfectly straight and upright. Bottle standing tall on the right.
{Optional: Left side text in the user's language:}
{Domaine name} {Region/vineyard}
{Description}
{Grape} | {Classification}
{Note 1} | {Note 2} | {Note 3}
Scene: {scene description}.
Background: {background description}.
Color palette: {colors}.
Refined serif for domaine name. {style qualifier}.
Avoid warm gold, champagne bubbles (unless champagne), dark backgrounds, tilted bottles.
```

The text block on the left side is optional and language-adaptable. Include it when the user's context calls for it (e.g. Chinese, French, English). Omit or adapt for other languages.

**Example** (Burgundy Red — Vosne-Romanée, with Chinese text):

```
Square 1:1 premium wine portrait. Use the exact bottle from the reference image.
The bottle must be perfectly straight and upright. Bottle standing tall on the right.
Left side Chinese text:
Domaine Robert Sirugue Vosne-Romanée
沃恩-罗曼尼 勃艮第红葡萄酒之乡
Pinot Noir | Village
红樱桃 | 玫瑰花瓣 | 温暖香料
Scene: A few fresh red cherries and a delicate rose petal on a smooth stone surface.
Background: Deep ruby to mahogany gradient, subtle warmth.
Color palette: Deep ruby, rosewood, cinnamon.
Refined serif for domaine name.
Avoid warm gold, champagne bubbles, dark backgrounds, tilted bottles.
```

**Example** (Champagne Blend — Cumières, with Chinese text):

```
Square 1:1 premium wine portrait. Use the exact bottle from the reference image.
The bottle must be perfectly straight and upright. Bottle standing tall on the right.
Left side Chinese text:
Champagne Georges Laval Cumières Premier Cru
加雷纳园 马恩河谷生物动力法香槟
Meunier · Chardonnay · Pinot Noir | Extra Brut
矿物感 | 苹果梨 | 白花
Scene: A few green apples and delicate white wildflower petals on a smooth chalky stone surface.
Background: Warm cream to rose-gold gradient, subtle luminosity.
Color palette: Warm cream, rose gold, soft sage green.
Refined serif for domaine name. Biodynamic grower champagne aesthetic, natural and understated.
Avoid warm gold, champagne bubbles, dark backgrounds, tilted bottles.
```

**Example** (Bordeaux Red — English only):

```
Square 1:1 premium wine portrait. Use the exact bottle from the reference image.
The bottle must be perfectly straight and upright. Bottle standing tall on the right.
Left side text:
Château Margaux Margaux 2019
Bordeaux Premier Grand Cru Classé
Cabernet Sauvignon Blend | Grand Cru
Blackcurrant | Cedar | Violet
Scene: Fresh blackcurrants and a sprig of cedar on dark oak.
Background: Deep purple to warm gold gradient.
Color palette: Deep purple, warm gold, mahogany.
Refined serif for château name.
Avoid champagne bubbles, dark backgrounds, tilted bottles.
```

### Step 4: Generate Image

Use the provided script:

```bash
node scripts/generate.cjs "{prompt}" --ref "{ref_image}"
# Or with explicit output:
node scripts/generate.cjs "{prompt}" --ref "{ref_image}" --out "./output/{slug}.png"
```

- `{slug}`: wine name lowercase, spaces to hyphens (e.g. `robert-sirugue-vosne-romanee`)
- **Batch ≤3**: generate 3 at a time for stability
- Average ~80–120s per image
- Auto-retries on 429 rate limits and 5xx errors (up to 3 retries)
- 180s timeout per request

For custom image generation tools, the AI agent will construct the appropriate command based on the prompt designed in Step 3.

---

## Batch Mode

Multiple wines can be provided comma-separated:
```
/wine-portrait Wine A, Wine B, Wine C
```

Process 3 at a time, start next batch when previous completes.

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | If using GPT Image | OpenAI API key |
| `OPENAI_API_HOST` | No | API host override. Default: `api.openai.com`. Use for proxies. |
| `WINE_PORTRAIT_OUTDIR` | No | Output directory. Default: `./output` |

### Using an API Proxy

```bash
export OPENAI_API_KEY="your-key"
export OPENAI_API_HOST="your-proxy.example.com"
```

## Known Limitations

| Issue | Note |
|-------|------|
| Reference image quality | Biggest variable — bad reference → bad output |
| Bottle tilt | "perfectly straight and upright" helps but not 100% guaranteed |
| API rate limits | Auto-retries up to 3 times with backoff |
| Text rendering | AI-generated text may have minor inaccuracies |
| Reference image size | Max 10MB. Resize large images before use |

## Platform Compatibility

This skill works with:
- **Claude Code** (Anthropic CLI)
- **Gemini CLI** (Google)
- **Any AI CLI** that supports markdown skill files and Bash tool execution

Dependencies: `curl` (download images), `node` 18+ (if using provided script), WebSearch capability.

## Legal Notice

Reference images downloaded from wine retailers and producers may be subject to copyright.
This skill is intended for **personal and educational use**. If you plan to use generated images
commercially (e.g. wine marketing, social media), ensure you have the right to use the source
reference image or use your own photographs.
