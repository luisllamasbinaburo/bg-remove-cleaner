# bg-remove-cleaner

Small CLI tool to remove image backgrounds in batch and export real transparent PNGs locally.

It uses [`@huggingface/transformers`](https://www.npmjs.com/package/@huggingface/transformers) with the `background-removal` pipeline and the model [`briaai/RMBG-1.4`](https://huggingface.co/briaai/RMBG-1.4), following the same local-first approach popularized by [`addyosmani/bg-remove`](https://github.com/addyosmani/bg-remove).

## Why this project exists

This script is handy when you need to clean up a whole folder of images without uploading them to an external service.

- Local execution: images stay on your machine
- Batch processing: handles all supported files in one go
- Transparent output: exports `.png` files ready for reuse
- Simple CLI: works well in quick personal or production workflows

## Features

- Processes `.png`, `.jpg`, `.jpeg`, and `.webp`
- Reads from one folder and writes results to another
- Skips existing files unless `--overwrite` is used
- Downloads the model once and reuses it from the local cache
- Keeps output filenames aligned with the original input names

## Requirements

- Node.js `18+`
- Internet connection on the first run to download the model

## Installation

```powershell
git clone <your-repo-url>
cd bg-remove-cleaner
npm install
```

If you are just using the local folder you already have:

```powershell
cd .\bg-remove-cleaner
npm install
```

## Quick start

By default, the script reads images from `../output` and writes transparent PNGs to `../output_final`.

```powershell
npm run clean -- --input ..\output --output ..\output_final
```

To overwrite already generated files:

```powershell
npm run clean -- --input ..\output --output ..\output_final --overwrite
```

## CLI options

```text
--input <path>      Input folder. Default: ../output
--output <path>     Output folder. Default: ../output_final
--model <id>        Hugging Face model ID. Default: briaai/RMBG-1.4
--overwrite         Overwrite PNG files that already exist in the output folder
--help, -h          Show help
```

## Example workflow

1. Put your source images into a folder.
2. Run the script against that folder.
3. Collect the generated transparent PNGs from the output directory.

Example:

```powershell
npm run clean -- --input C:\images\source --output C:\images\clean --overwrite
```

## How it works

The script:

1. Resolves the input and output directories
2. Scans the input folder for supported image formats
3. Loads the background-removal pipeline
4. Processes each file one by one
5. Saves the result as `.png`

The model cache is stored in `.cache/`, which is ignored by git.

## Limitations

- The first run is slower because the model must be downloaded
- Results depend on image quality and subject separation
- Complex edges such as hair, smoke, or transparent objects may need manual touch-up
- Processing is sequential, so very large batches can take time

## Project structure

```text
bg-remove-cleaner/
├─ remove-backgrounds.mjs
├─ package.json
├─ README.md
├─ LICENSE
└─ .cache/            # generated locally, not committed
```

## Development

Run the built-in help:

```powershell
node .\remove-backgrounds.mjs --help
```

## Acknowledgements

- [`addyosmani/bg-remove`](https://github.com/addyosmani/bg-remove) for the local-first inspiration
- [`@huggingface/transformers`](https://github.com/huggingface/transformers.js)
- [`briaai/RMBG-1.4`](https://huggingface.co/briaai/RMBG-1.4)

## License

MIT. See [LICENSE](LICENSE).
