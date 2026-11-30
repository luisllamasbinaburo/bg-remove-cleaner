<h1 align="center">bg-remove-cleaner</h1>

<p align="center">
  <strong>Remove the background from a whole folder of images with one command.<br>
  100% local. No uploads, no API keys, no subscriptions.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Node.js 18+" src="https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white">
  <img alt="Model: RMBG-1.4" src="https://img.shields.io/badge/model-briaai%2FRMBG--1.4-ffcc4d?logo=huggingface&logoColor=black">
  <img alt="Runs offline" src="https://img.shields.io/badge/runs-offline-8957e5">
</p>

<p align="center">
  <img src="docs/before-after.png" alt="Before and after: three images with busy backgrounds turned into clean transparent PNGs" width="820">
</p>

---

Got a folder full of product shots, icons, illustrations or AI-generated images and need them all as **transparent PNGs**? Point `bg-remove-cleaner` at the folder, grab a coffee, and collect clean cut-outs on the other side.

It runs the [`briaai/RMBG-1.4`](https://huggingface.co/briaai/RMBG-1.4) segmentation model on your own machine through [Transformers.js](https://github.com/huggingface/transformers.js), so your images never leave your computer.

## ✨ Why you'll like it

|  |  |
|---|---|
| 🔒 **Private by design** | Everything runs locally. Nothing is uploaded anywhere. |
| 📁 **Batch, not one by one** | Processes every `.png`, `.jpg`, `.jpeg` and `.webp` in a folder in a single run. |
| 🪄 **Real transparency** | Outputs proper alpha-channel `.png` files, ready for web, slides, stores or design tools. |
| ⏭️ **Safe to re-run** | Already processed files are skipped, so you can stop and resume a big batch anytime. |
| 💸 **Free forever** | No API keys, no credits, no rate limits. Just Node.js. |
| 🔁 **Swappable model** | Use any compatible Hugging Face background-removal model with `--model`. |

## 🚀 Quick start

```powershell
git clone https://github.com/luisllamasbinaburo/bg-remove-cleaner.git
cd bg-remove-cleaner
npm install

npm run clean -- --input C:\images\photos --output C:\images\clean
```

That's it. The first run downloads the model (~170 MB) into a local `.cache/` folder; every run after that works fully offline.

<p align="center">
  <img src="docs/terminal.svg" alt="Terminal output of a batch run: two images processed, one skipped because it already existed" width="680">
</p>

> **Requirements:** Node.js 18 or newer, and an internet connection for the very first run only.

## ⚙️ Options

| Option | Description | Default |
|---|---|---|
| `--input <path>` | Folder with the source images | `../output` |
| `--output <path>` | Folder where the transparent PNGs are written (created if missing) | `../output_final` |
| `--model <id>` | Hugging Face model ID | `briaai/RMBG-1.4` |
| `--overwrite` | Re-process images whose `.png` already exists in the output folder | off |
| `--help`, `-h` | Show help | |

> [!TIP]
> Relative paths are resolved from the project folder (where `remove-backgrounds.mjs` lives), not from your current directory. When in doubt, use absolute paths.

### Examples

Process a folder and keep everything that was already done:

```powershell
npm run clean -- --input C:\images\photos --output C:\images\clean
```

Start from scratch and regenerate every file:

```powershell
npm run clean -- --input C:\images\photos --output C:\images\clean --overwrite
```

Run the script directly with Node:

```powershell
node remove-backgrounds.mjs --input C:\images\photos --output C:\images\clean
```

## 🧠 How it works

```text
input folder ──► scan for .png/.jpg/.jpeg/.webp ──► RMBG-1.4 (Transformers.js, CPU)
                                                          │
output folder ◄── <same-name>.png with alpha channel ◄────┘
```

1. Finds every supported image in the input folder (sorted by name).
2. Loads the `background-removal` pipeline once, caching the model in `.cache/`.
3. Processes each image in turn and saves it as `<original-name>.png`.
4. Skips images that already have an output, unless you pass `--overwrite`.

## 💡 Good to know

- **Best results** come from images with a clear main subject: products, objects, people, characters, logos.
- **Tricky edges** like hair, smoke, glass or semi-transparent objects may need a manual touch-up.
- **Scenes without a clear subject** (landscapes, rooms, busy collages) may keep parts of the background.
- **Speed:** images are processed one after another on the CPU. Large batches take a while, but you can stop and resume thanks to the skip logic.

## 🗂️ Project structure

```text
bg-remove-cleaner/
├─ remove-backgrounds.mjs   # the whole CLI, a single file
├─ package.json
├─ docs/                    # README images
└─ .cache/                  # downloaded model (created on first run, git-ignored)
```

## 🙏 Acknowledgements

- [`addyosmani/bg-remove`](https://github.com/addyosmani/bg-remove) for the local-first idea this tool builds on.
- [Transformers.js](https://github.com/huggingface/transformers.js) by Hugging Face.
- [`briaai/RMBG-1.4`](https://huggingface.co/briaai/RMBG-1.4) by BRIA AI. Check the model card for its own license terms, especially before commercial use.

## 📄 License

The code in this repository is released under the [MIT License](LICENSE).

---

<p align="center">If this saved you some time, consider giving it a ⭐</p>
