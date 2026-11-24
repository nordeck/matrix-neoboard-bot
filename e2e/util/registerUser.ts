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

import { createHmac } from 'crypto';
import { getSynapseRegistrationSecret, getSynapseUrl } from './config';

export type Credentials = {
  accessToken: string;
  userId: string;
  deviceId: string;
  homeServer: string;
};

export type User = {
  credentials: Credentials;
  username: string;
  password: string;
  displayName: string;
};

export async function registerUser(displayName: string): Promise<User> {
  const url = `${getSynapseUrl()}/_synapse/admin/v1/register`;
  const usernamePrefix = displayName.toLowerCase();
  const id = Math.round(Math.random() * 100000);
  const username = `${usernamePrefix}-${id}`;
  const password = 'Pl4ywr1ght';

  const nonceResp = await fetch(url);
  const { nonce } = (await nonceResp.json()) as { nonce: string };
  const mac = createHmac('sha1', getSynapseRegistrationSecret())
    .update(`${nonce}\0${username}\0${password}\0notadmin`)
    .digest('hex');

  const createResp = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      nonce,
      username,
      password,
      mac,
      admin: false,
      displayname: displayName,
    }),
  });
  const credentials = (await createResp.json()) as {
    access_token: string;
    user_id: string;
    device_id: string;
    home_server: string;
  };
  return {
    credentials: {
      accessToken: credentials.access_token,
      userId: credentials.user_id,
      deviceId: credentials.device_id,
      homeServer: credentials.home_server,
    },
    username,
    password,
    displayName,
  };
}
