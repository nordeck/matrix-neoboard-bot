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

import { test } from './fixtures';
import { getBotUsername } from './util';

test.describe('Room', () => {
  test('bot joins if is invited into the room', async ({
    aliceElementWebPage,
  }) => {
    await aliceElementWebPage.createRoom('Board', {
      joinRule: 'knock',
    });
    await aliceElementWebPage.inviteUser(getBotUsername());
    await aliceElementWebPage.waitForUserToJoin(getBotUsername());
  });

  test('bot automatically accepts knock requests', async ({
    aliceElementWebPage,
    bobElementWebPage,
  }) => {
    await aliceElementWebPage.createRoom('Board', {
      joinRule: 'knock',
    });
    await aliceElementWebPage.inviteUser(getBotUsername());
    await aliceElementWebPage.waitForUserToJoin(getBotUsername());

    const roomId = aliceElementWebPage.getCurrentRoomId();

    await bobElementWebPage.knockRoom(roomId);

    await bobElementWebPage.navigateToRoomOrInvitation('Board');
    await bobElementWebPage.acceptRoomInvitation();
    await bobElementWebPage.waitForRoom('Board');
  });
});
