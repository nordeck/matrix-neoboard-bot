/*
 * Copyright 2026 Nordeck IT + Consulting GmbH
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

import { GenericContainer, StartedTestContainer, Wait } from 'testcontainers';
import { registerUser } from '../../util';

let container: StartedTestContainer | undefined;

export async function startMatrixNeoBoardBot({
  homeserverUrl,
  containerImage = 'nordeck/matrix-neoboard-bot',
}: {
  homeserverUrl: string;
  containerImage?: string;
}): Promise<{
  botUsername: string;
  botDisplayName: string;
}> {
  console.log(`Starting NeoBoard bot… (${containerImage})`);

  const botDisplayName = 'Bot';
  const user = await registerUser(botDisplayName);

  container = await new GenericContainer(containerImage)
    .withEnvironment({
      HOMESERVER_URL: homeserverUrl,
      ACCESS_TOKEN: user.credentials.accessToken,
    })
    .withWaitStrategy(Wait.forLogMessage(/Bot is running/))
    .start();

  console.log('NeoBoard bot running');

  return { botUsername: user.username, botDisplayName };
}

export async function stopMatrixNeoBoardBot() {
  if (container) {
    await container.stop();

    console.log('Stopped NeoBoard bot');
  }
}
