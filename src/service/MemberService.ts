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

import {
  RoomMemberStateEventContent,
  STATE_EVENT_ROOM_MEMBER,
  StateEvent,
} from '@matrix-widget-toolkit/events';
import { LogService, MatrixClient } from 'matrix-bot-sdk';

export class MemberService {
  constructor(private readonly matrixClient: MatrixClient) {}

  /**
   * Handles `m.room.member` state event with membership `knock`
   * and invites user.
   *
   * Checks that the user's current membership is actually `knock`
   * by reading a room state. The member event could be stale or resynced
   * the user may be joined or left already.
   *
   * @param event - The `m.room.member` state event to process.
   * @returns A promise that resolves once the event has been handled.
   */
  public async handleMember(
    event: StateEvent<RoomMemberStateEventContent>,
  ): Promise<void> {
    const {
      room_id: roomId,
      state_key: userId,
      content: { membership },
    } = event;

    if (membership !== 'knock') return;

    const roomMembership = await this.getRoomMembership(roomId, userId);
    if (roomMembership !== 'knock') {
      LogService.info(
        'MemberService',
        `Skipping invite for ${userId} in ${roomId}, current membership is ${roomMembership}`,
      );
      return;
    }

    try {
      await this.matrixClient.inviteUser(userId, roomId);
      LogService.info('MemberService', `Invited ${userId} to ${roomId}`);
    } catch (error: unknown) {
      LogService.error(
        'MemberService',
        `Failed to invite ${userId} to ${roomId}`,
        error,
      );
    }
  }

  private async getRoomMembership(
    roomId: string,
    userId: string,
  ): Promise<string | undefined> {
    let content: Record<string, unknown> | undefined;
    try {
      content = await this.matrixClient.getRoomStateEventContent(
        roomId,
        STATE_EVENT_ROOM_MEMBER,
        userId,
      );
    } catch (error: unknown) {
      LogService.error(
        'MemberService',
        `Failed to get member event for ${userId} in room ${roomId}`,
        error,
      );
    }

    if (typeof content?.membership !== 'string') {
      return undefined;
    }

    return content.membership;
  }
}
