import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env, pipeline } from "@huggingface/transformers";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const defaultInputDirectory = path.resolve(scriptDirectory, "..", "output");
const defaultOutputDirectory = path.resolve(scriptDirectory, "..", "output_final");
const defaultModel = "briaai/RMBG-1.4";
const supportedExtensions = new Set([".png", ".jpg", ".jpeg", ".webp"]);

env.cacheDir = path.join(scriptDirectory, ".cache");

async function main() {
  const options = parseArguments(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  const inputDirectory = path.resolve(scriptDirectory, options.input ?? defaultInputDirectory);
  const outputDirectory = path.resolve(scriptDirectory, options.output ?? defaultOutputDirectory);
  const overwrite = options.overwrite ?? false;
  const modelId = options.model ?? defaultModel;

  await ensureDirectoryExists(inputDirectory, "input");
  await fs.mkdir(outputDirectory, { recursive: true });

  const entries = await fs.readdir(inputDirectory, { withFileTypes: true });
  const sourceFiles = entries
    .filter((entry) => entry.isFile() && supportedExtensions.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, "es", { sensitivity: "base" }));

  if (sourceFiles.length === 0) {
    console.log(`No se han encontrado imágenes compatibles en ${inputDirectory}.`);
    return;
  }

  console.log(`Cargando modelo ${modelId}...`);
  const remover = await pipeline("background-removal", modelId);

  let processedCount = 0;
  let skippedCount = 0;

  for (const fileName of sourceFiles) {
    const inputPath = path.join(inputDirectory, fileName);
    const outputPath = path.join(outputDirectory, `${path.parse(fileName).name}.png`);

    if (!overwrite && (await exists(outputPath))) {
      console.log(`Saltando ${fileName} porque ${path.basename(outputPath)} ya existe.`);
      skippedCount += 1;
      continue;
    }

    console.log(`Procesando ${fileName}...`);
    const result = await remover(inputPath);
    const image = Array.isArray(result) ? result[0] : result;

    if (!image || typeof image.save !== "function") {
      throw new Error(`La salida del pipeline para ${fileName} no se puede guardar como imagen.`);
    }

    await image.save(outputPath);
    console.log(`Guardado ${path.basename(outputPath)}.`);
    processedCount += 1;
  }

  console.log(`Terminado. Procesadas: ${processedCount}. Saltadas: ${skippedCount}.`);
}

function parseArguments(argumentsList) {
  const options = {
    overwrite: false,
    help: false,
  };

  for (let index = 0; index < argumentsList.length; index += 1) {
    const argument = argumentsList[index];

    switch (argument) {
      case "--input":
        options.input = requireValue(argument, argumentsList[index + 1]);
        index += 1;
        break;
      case "--output":
        options.output = requireValue(argument, argumentsList[index + 1]);
        index += 1;
        break;
      case "--model":
        options.model = requireValue(argument, argumentsList[index + 1]);
        index += 1;
        break;
      case "--overwrite":
        options.overwrite = true;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        throw new Error(`Argumento no reconocido: ${argument}`);
    }
  }

  return options;
}

function requireValue(optionName, value) {
  if (!value || value.startsWith("--")) {
    throw new Error(`Falta un valor para ${optionName}.`);
  }

  return value;
}

async function ensureDirectoryExists(directoryPath, label) {
  try {
    const stats = await fs.stat(directoryPath);
    if (!stats.isDirectory()) {
      throw new Error(`${directoryPath} existe pero no es una carpeta.`);
    }
  } catch (error) {
    if (error && error.code === "ENOENT") {
      throw new Error(`No existe la carpeta ${label}: ${directoryPath}`);
    }

    throw error;
  }
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function printHelp() {
  console.log(`Uso:
  node remove-backgrounds.mjs --input ..\\output --output ..\\output_final --overwrite

Opciones:
  --input <ruta>    Carpeta origen. Por defecto: ../output
  --output <ruta>   Carpeta destino. Por defecto: ../output_final
  --model <id>      Modelo HF. Por defecto: briaai/RMBG-1.4
  --overwrite       Sobrescribe PNG ya existentes en destino
  --help            Muestra esta ayuda
`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
