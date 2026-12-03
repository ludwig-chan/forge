import { copyFile } from 'node:fs/promises';
import { constants } from 'node:fs';

for (const directory of ['.', 'apps/hello-api', 'apps/hello-web', 'apps/hello-mobile']) {
  const source = new URL(`../${directory}/.env.example`, import.meta.url);
  const destination = new URL(`../${directory}/.env`, import.meta.url);
  try {
    await copyFile(source, destination, constants.COPYFILE_EXCL);
    console.log(`Created ${directory}/.env`);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    console.log(`Kept existing ${directory}/.env`);
  }
}
