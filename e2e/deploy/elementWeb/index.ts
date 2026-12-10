/*
 * Copyright 2022 Nordeck IT + Consulting GmbH
 *
 * NeoBoard Bot is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or (at your
 * option) any later version.
 *
 * NeoBoard Bot is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
 * or FITNESS FOR A PARTICULAR PURPOSE.
 *
 * See the GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with NeoBoard Bot. If not, see <https://www.gnu.org/licenses/>.
 */

import { readFile } from 'fs/promises';
import { GenericContainer, StartedTestContainer, Wait } from 'testcontainers';

let container: StartedTestContainer | undefined;

export async function startElementWeb({
  homeserverUrl,
  containerImage = 'vectorim/element-web:v1.11.46',
}: {
  homeserverUrl: string;
  containerImage?: string;
}): Promise<{ elementWebUrl: string }> {
  console.log(`Starting element web… (${containerImage})`);
  const elementWebConfigTemplate = await readFile(
    require.resolve('./config.json'),
    'utf-8',
  );
  const elementWebConfig = elementWebConfigTemplate.replace(
    /{{HOMESERVER_URL}}/g,
    homeserverUrl,
  );

  container = await new GenericContainer(containerImage)
    .withCopyContentToContainer([
      { target: '/app/config.json', content: elementWebConfig },
    ])
    .withExposedPorts(80)
    .withWaitStrategy(Wait.forHttp('/', 80))
    .start();

  const elementWebUrl = `http://${container.getHost()}:${container.getMappedPort(
    80,
  )}`;

  console.log('Element web running at', elementWebUrl);

  return { elementWebUrl };
}

export async function stopElementWeb() {
  if (container) {
    await container.stop();

    console.log('Stopped element web');
  }
}
