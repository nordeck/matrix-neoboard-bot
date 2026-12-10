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
  StateEvent,
} from '@matrix-widget-toolkit/events';
import { StrippedStateEvent } from '../events';

/**
 * Create a matrix room member event with known test data.
 *
 * @remarks Only use for tests
 */
export function mockRoomMember({
  sender = '@user-id:example.com',
  state_key = '@user-alice:example.com',
  event_id = '$event-id-0',
  content = {},
}: {
  sender?: string;
  state_key?: string;
  event_id?: string;
  content?: Partial<RoomMemberStateEventContent>;
} = {}): StateEvent<RoomMemberStateEventContent> {
  return {
    type: 'm.room.member',
    sender,
    content: {
      membership: 'join',
      displayname: 'Alice',
      avatar_url: 'mxc://alice.png',
      ...content,
    },
    state_key,
    origin_server_ts: 0,
    event_id,
    room_id: '!room-id:example.com',
  };
}

/**
 * Create a matrix room member stripped event with known test data.
 *
 * @remarks Only use for tests
 */
export function mockStrippedRoomMember({
  sender = '@user-id:example.com',
  state_key = '@user-alice:example.com',
  content = {},
}: {
  sender?: string;
  state_key?: string;
  content?: Partial<RoomMemberStateEventContent>;
} = {}): StrippedStateEvent<RoomMemberStateEventContent> {
  return {
    type: 'm.room.member',
    sender,
    content: {
      membership: 'join',
      displayname: 'Alice',
      avatar_url: 'mxc://alice.png',
      ...content,
    },
    state_key,
  };
}
