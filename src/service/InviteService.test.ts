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

import { LogService, MatrixClient } from 'matrix-bot-sdk';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockStrippedRoomMember } from '../lib/testUtils';
import { InviteService } from './InviteService';

const roomId = '!room-id:example.com';
const botUserId = '@bot:example.com';

describe('InviteService', () => {
  let matrixClient: MatrixClient;
  let inviteService: InviteService;

  beforeEach(() => {
    matrixClient = {
      joinRoom: vi.fn().mockResolvedValue(roomId),
      leaveRoom: vi.fn().mockResolvedValue({}),
    } as unknown as MatrixClient;
    inviteService = new InviteService(matrixClient, botUserId);
    vi.spyOn(LogService, 'info').mockImplementation(() => {});
    vi.spyOn(LogService, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should join if invited by a user of the same homeserver', async () => {
    await inviteService.handleInvite(
      roomId,
      mockStrippedRoomMember({
        content: { membership: 'invite' },
      }),
    );

    expect(matrixClient.joinRoom).toHaveBeenCalledWith(roomId);
    expect(matrixClient.leaveRoom).not.toHaveBeenCalled();
  });

  it('should not join if membership is not invite', async () => {
    await inviteService.handleInvite(
      roomId,
      mockStrippedRoomMember({
        content: { membership: 'leave' },
      }),
    );

    expect(matrixClient.joinRoom).not.toHaveBeenCalled();
    expect(matrixClient.leaveRoom).not.toHaveBeenCalled();
  });

  it.each(['@user-id:test.com', '@user-id:test'])(
    'should reject invite from user %s',
    async (sender) => {
      await inviteService.handleInvite(
        roomId,
        mockStrippedRoomMember({
          sender,
          content: { membership: 'invite' },
        }),
      );

      expect(matrixClient.joinRoom).not.toHaveBeenCalled();
      expect(matrixClient.leaveRoom).toHaveBeenCalledWith(roomId);
    },
  );
});
