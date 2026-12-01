// Prints the phonemes the voice will speak for each argument. Use it to find
// a spelling for "speak" in src/waas/narration.json that sounds right.
// Usage: npm run voice:probe -- "Wort" "ein ganzer Satz"
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const {voice} = JSON.parse(
  readFileSync(join(root, 'src', 'waas', 'narration.json'), 'utf8'),
);
mkdirSync(join(root, 'out'), {recursive: true});

for (const text of process.argv.slice(2)) {
  const result = spawnSync(
    join(root, 'tools', 'piper', 'piper.exe'),
    [
      '--model',
      join(root, 'tools', 'voices', `${voice}.onnx`),
      '--output_file',
      join(root, 'out', '_probe.wav'),
      '--debug',
    ],
    {input: `${text}\n`, encoding: 'utf8'},
  );
  const phonemes = [...(result.stderr ?? '').matchAll(/to ids: (.*)/g)].map(
    (match) => match[1].trim(),
  );
  console.log(`${text}\n  => ${phonemes.join(' ')}`);
}
