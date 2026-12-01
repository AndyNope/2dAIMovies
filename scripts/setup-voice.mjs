// Downloads the local neural text-to-speech engine (Piper) and a German voice
// into tools/. Nothing is sent anywhere; speech is synthesized offline.
import {execFileSync} from 'node:child_process';
import {createWriteStream, existsSync, mkdirSync, rmSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const toolsDir = join(root, 'tools');
const voiceDir = join(toolsDir, 'voices');
const voiceBase =
  'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high';

const download = async (url, target) => {
  if (existsSync(target)) {
    console.log(`ok       ${target}`);
    return;
  }
  console.log(`download ${url}`);
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Download failed (${response.status}): ${url}`);
  }
  const partial = `${target}.part`;
  await pipeline(Readable.fromWeb(response.body), createWriteStream(partial));
  execFileSync('cmd', ['/c', 'move', '/y', partial, target]);
};

mkdirSync(voiceDir, {recursive: true});

if (!existsSync(join(toolsDir, 'piper', 'piper.exe'))) {
  const zip = join(toolsDir, 'piper_windows_amd64.zip');
  await download(
    'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip',
    zip,
  );
  execFileSync('tar', ['-xf', zip, '-C', toolsDir]);
  rmSync(zip);
}

await download(
  `${voiceBase}/de_DE-thorsten-high.onnx.json`,
  join(voiceDir, 'de_DE-thorsten-high.onnx.json'),
);
await download(
  `${voiceBase}/de_DE-thorsten-high.onnx`,
  join(voiceDir, 'de_DE-thorsten-high.onnx'),
);

console.log('Voice engine ready.');
