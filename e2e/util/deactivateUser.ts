/*
 * Copyright 2023 Nordeck IT + Consulting GmbH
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

import { getSynapseUrl } from './config';
import { User } from './registerUser';

export async function deactivateUser(user: User): Promise<void> {
  const url = `${getSynapseUrl()}/_matrix/client/v3/account/deactivate`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${user.credentials.accessToken}`,
    },
    body: JSON.stringify({
      auth: {
        password: user.password,
        type: 'm.login.password',
        user: user.username,
      },
    }),
  });

  if (resp.status !== 200) {
    throw new Error('Cannot deactivate user');
  }
}
