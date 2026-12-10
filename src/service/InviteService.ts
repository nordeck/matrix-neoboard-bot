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

import { RoomMemberStateEventContent } from '@matrix-widget-toolkit/events';
import { LogService, MatrixClient } from 'matrix-bot-sdk';
import { StrippedStateEvent } from '../events';
import { getServerNameFromUserId } from '../lib';

export class InviteService {
  private readonly serverName: string;

  constructor(
    private readonly matrixClient: MatrixClient,
    botUserId: string,
  ) {
    this.serverName = getServerNameFromUserId(botUserId);
  }

  /**
   * Handles an invite of the bot into a room.
   *
   * The bot joins if the sender is from the same
   * homeserver as the bot.
   *
   * @param roomId - The room the bot was invited to.
   * @param event - The `m.room.member` event.
   */
  public async handleInvite(
    roomId: string,
    event: StrippedStateEvent<RoomMemberStateEventContent>,
  ): Promise<void> {
    const {
      sender,
      content: { membership },
    } = event;

    if (membership !== 'invite') return;

    if (this.serverName === getServerNameFromUserId(sender)) {
      await this.matrixClient.joinRoom(roomId);

      LogService.info(
        'InviteService',
        `Joined ${roomId} using invite from ${sender}`,
      );
    } else {
      await this.matrixClient.leaveRoom(roomId);

      LogService.info(
        'InviteService',
        `Rejected invite to ${roomId} from ${sender}`,
      );
    }
  }
}
