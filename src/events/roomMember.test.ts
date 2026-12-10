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

import { describe, expect, it } from 'vitest';
import { StrippedStateEvent } from './events';
import { isValidRoomMemberStrippedStateEvent } from './roomMember';

describe('isValidRoomMemberStrippedStateEvent', () => {
  it('should permit valid stripped event', () => {
    const event: StrippedStateEvent = {
      content: {
        membership: 'join',
        displayname: 'Max Mustermann',
        avatar_url: '…',
      },
      sender: 'user-id',
      state_key: '',
      type: 'm.room.member',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(true);
  });

  it('should permit null values', () => {
    const event: StrippedStateEvent = {
      content: {
        membership: 'join',
        displayname: null,
        avatar_url: null,
      },
      sender: 'user-id',
      state_key: '',
      type: 'm.room.member',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(true);
  });

  it('should permit additional properties', () => {
    const event: StrippedStateEvent = {
      content: {
        membership: 'join',
        displayname: 'Max Mustermann',
        avatar_url: '…',
        additionalProperty: true,
      },
      sender: 'user-id',
      state_key: '',
      type: 'm.room.member',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(true);
  });

  it('should deny wrong event type', () => {
    const event: StrippedStateEvent = {
      content: {},
      sender: 'user-id',
      state_key: '',
      type: 'another-type',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(false);
  });

  it('should deny wrong event structure (missing membership)', () => {
    const event: StrippedStateEvent = {
      content: {
        displayname: 'Max Mustermann',
      },
      sender: 'user-id',
      state_key: '',
      type: 'm.room.member',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(false);
  });

  it('should deny wrong event structure (wrong type for displayname)', () => {
    const event: StrippedStateEvent = {
      content: {
        membership: 'join',
        displayname: false,
      },
      sender: 'user-id',
      state_key: '',
      type: 'm.room.member',
    };

    expect(isValidRoomMemberStrippedStateEvent(event)).toEqual(false);
  });
});
