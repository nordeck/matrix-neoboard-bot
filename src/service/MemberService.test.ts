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

import { MembershipState } from '@matrix-widget-toolkit/events';
import { LogService, MatrixClient, MatrixError } from 'matrix-bot-sdk';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockRoomMember } from '../lib/testUtils';
import { MemberService } from './MemberService';

const roomId = '!room-id:example.com';
const userId = '@user-alice:example.com';

describe('MemberService', () => {
  let matrixClient: MatrixClient;
  let memberService: MemberService;

  beforeEach(() => {
    const inviteUser = vi.fn().mockResolvedValue({});
    const getRoomStateEventContent = vi
      .fn()
      .mockResolvedValue(
        mockRoomMember({ content: { membership: 'knock' } }).content,
      );
    matrixClient = {
      inviteUser,
      getRoomStateEventContent,
    } as unknown as MatrixClient;
    memberService = new MemberService(matrixClient);
    vi.spyOn(LogService, 'info').mockImplementation(() => {});
    vi.spyOn(LogService, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should invite user with knock membership', async () => {
    await memberService.handleMember(
      mockRoomMember({ content: { membership: 'knock' } }),
    );

    expect(matrixClient.getRoomStateEventContent).toHaveBeenCalledWith(
      roomId,
      'm.room.member',
      userId,
    );
    expect(matrixClient.inviteUser).toHaveBeenCalledWith(userId, roomId);
  });

  it('should invite user with knock membership and log error if invite fails', async () => {
    const error = new Error('Generic error');
    vi.mocked(matrixClient.inviteUser).mockRejectedValue(error);

    await memberService.handleMember(
      mockRoomMember({ content: { membership: 'knock' } }),
    );

    expect(matrixClient.getRoomStateEventContent).toHaveBeenCalledWith(
      roomId,
      'm.room.member',
      userId,
    );
    expect(LogService.error).toHaveBeenCalledWith(
      'MemberService',
      `Failed to invite ${userId} to ${roomId}`,
      error,
    );
  });

  it('should not invite user with knock membership if user has a non knock membership in the room', async () => {
    vi.mocked(matrixClient.getRoomStateEventContent).mockResolvedValue(
      mockRoomMember({ content: { membership: 'leave' } }).content,
    );

    await memberService.handleMember(
      mockRoomMember({ content: { membership: 'knock' } }),
    );

    expect(matrixClient.getRoomStateEventContent).toHaveBeenCalledWith(
      roomId,
      'm.room.member',
      userId,
    );
    expect(matrixClient.inviteUser).not.toHaveBeenCalled();
    expect(LogService.info).toHaveBeenCalledWith(
      'MemberService',
      `Skipping invite for ${userId} in ${roomId}, current membership is leave`,
    );
  });

  it('should not invite user with knock membership if cannot get user membership event content', async () => {
    vi.mocked(matrixClient.getRoomStateEventContent).mockRejectedValue(
      new MatrixError(
        { errcode: 'M_FORBIDDEN', error: 'Not in room' },
        403,
        {},
      ),
    );

    await memberService.handleMember(
      mockRoomMember({ content: { membership: 'knock' } }),
    );

    expect(matrixClient.getRoomStateEventContent).toHaveBeenCalledWith(
      roomId,
      'm.room.member',
      userId,
    );
    expect(matrixClient.inviteUser).not.toHaveBeenCalled();
    expect(LogService.info).toHaveBeenCalledWith(
      'MemberService',
      `Skipping invite for ${userId} in ${roomId}, current membership is undefined`,
    );
  });

  it.each<MembershipState>(['join', 'invite', 'leave', 'ban'])(
    'should not invite user with %s membership',
    async (membership) => {
      await memberService.handleMember(
        mockRoomMember({ content: { membership } }),
      );

      expect(matrixClient.getRoomStateEventContent).not.toHaveBeenCalled();
      expect(matrixClient.inviteUser).not.toHaveBeenCalled();
    },
  );
});
