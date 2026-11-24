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
} from '@matrix-widget-toolkit/events';
import { StrippedStateEvent } from './events';

function isStringUndefinedOrNull(value: unknown): boolean {
  return value === undefined || value === null || typeof value === 'string';
}

/**
 * Validates that stripped `event` has a valid structure for a
 * {@link RoomMemberStateEventContent}.
 * @param event - The event to validate.
 * @returns True, if the event is valid.
 */
export function isValidRoomMemberStrippedStateEvent(
  event: StrippedStateEvent<unknown>,
): event is StrippedStateEvent<RoomMemberStateEventContent> {
  if (
    event.type !== STATE_EVENT_ROOM_MEMBER ||
    typeof event.content !== 'object'
  ) {
    return false;
  }

  const content = event.content as Partial<RoomMemberStateEventContent>;

  if (typeof content.membership !== 'string') {
    return false;
  }

  if (!isStringUndefinedOrNull(content.displayname)) {
    return false;
  }

  // the avatar_url shouldn't be null, but some implementations
  // set it as a valid value
  if (!isStringUndefinedOrNull(content.avatar_url)) {
    return false;
  }

  return true;
}
