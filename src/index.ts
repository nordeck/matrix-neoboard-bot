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
  isValidRoomMemberStateEvent,
  isValidStateEvent,
  STATE_EVENT_ROOM_MEMBER,
} from '@matrix-widget-toolkit/events';
import {
  LogLevel,
  LogService,
  MatrixClient,
  SimpleFsStorageProvider,
} from 'matrix-bot-sdk';
import { loadConfiguration } from './configuration';
import {
  isValidRoomMemberStrippedStateEvent,
  isValidStrippedStateEvent,
} from './events';
import { InviteService, MemberService } from './service';

(async () => {
  const configuration = loadConfiguration();
  LogService.setLevel(LogLevel.fromString(configuration.logLevel ?? 'info'));

  LogService.info('index', 'Starting Bot ...');

  const storage = new SimpleFsStorageProvider('storage/bot.json');
  const client = new MatrixClient(
    configuration.homeserverUrl,
    configuration.accessToken,
    storage,
  );
  const memberService = new MemberService(client);
  const botUserId = await client.getUserId();
  const inviteService = new InviteService(client, botUserId);

  const shutdown = (signal: NodeJS.Signals): void => {
    LogService.info('index', `Received ${signal} stopping Bot ...`);
    client.stop();
    process.exit(0);
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  client.on('room.invite', async (roomId: string, event: unknown) => {
    try {
      if (
        isValidStrippedStateEvent(event) &&
        isValidRoomMemberStrippedStateEvent(event)
      ) {
        await inviteService.handleInvite(roomId, event);
      }
    } catch (error: unknown) {
      LogService.error('index', `Failed to process invite to ${roomId}`, error);
    }
  });

  client.on('room.event', async (roomId: string, event: unknown) => {
    try {
      if (typeof event === 'object') {
        event = {
          ...event,
          room_id: roomId,
        };
      }

      if (isValidStateEvent(event) && isValidRoomMemberStateEvent(event)) {
        await memberService.handleMember(event);
      }
    } catch (error: unknown) {
      LogService.error('index', `Failed to process event in ${roomId}`, error);
    }
  });

  const syncFilter = {
    account_data: {
      types: [],
    },
    presence: {
      types: [],
    },
    room: {
      account_data: {
        types: [],
      },
      ephemeral: {
        types: [],
      },
      state: {
        types: [], // empty, use timeline to get member events
        lazy_load_members: false,
      },
      timeline: {
        types: [STATE_EVENT_ROOM_MEMBER],
        limit: 50, // sets a limit to a bigger value
      },
    },
  };

  await client.start(syncFilter);
  LogService.info('index', 'Bot is running');
})().catch((error) => {
  LogService.error('index', 'Bot failed to start', error);
  process.exit(1);
});
