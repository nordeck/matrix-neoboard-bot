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

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidStrippedStateEvent, StrippedStateEvent } from './events';

// Mock console.warn for tests
const originalConsoleWarn = console.warn;
beforeEach(() => {
  console.warn = vi.fn();
});

afterEach(() => {
  console.warn = originalConsoleWarn;
});

const strippedStateEvent: StrippedStateEvent = {
  type: 'm.room.name',
  sender: '@user:example.com',
  content: {
    name: 'The room name',
  },
  state_key: '',
};

describe('isValidStrippedStateEvent', () => {
  it('should accept stripped state event', () => {
    expect(isValidStrippedStateEvent(strippedStateEvent)).toBe(true);
  });

  it.each<object>([
    { type: undefined },
    { sender: undefined },
    { content: undefined },
    { state_key: undefined },
    { type: 23 },
    { sender: 23 },
    { content: 23 },
    { state_key: 23 },
  ])('should reject stripped state event with patch %j', (patch: object) => {
    expect(
      isValidStrippedStateEvent({
        ...strippedStateEvent,
        ...patch,
      }),
    ).toBe(false);
  });

  it('should log warning when validation fails', () => {
    const invalidEvent = { ...strippedStateEvent, type: undefined };
    expect(isValidStrippedStateEvent(invalidEvent)).toBe(false);
    expect(console.warn).toHaveBeenCalledWith(
      'Invalid stripped state event:',
      expect.any(Array),
      { event: invalidEvent },
    );
  });
});
