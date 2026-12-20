const fs = require('node:fs/promises');
const path = require('node:path');
const { dataFile } = require('./config');

let queue = Promise.resolve();

async function readAll() {
  try {
    const content = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, '[]\n', 'utf8');
    return [];
  }
}

async function writeAll(records) {
  const tmpFile = `${dataFile}.tmp`;
  await fs.writeFile(tmpFile, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
  await fs.rename(tmpFile, dataFile);
}

function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

module.exports = { readAll, writeAll, runExclusive };
