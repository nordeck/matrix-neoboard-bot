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

import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidConfiguration, loadConfiguration } from './Configuration';

describe('isValidConfiguration', () => {
  it.each([
    {
      homeserverUrl: 'https://example.com',
      accessToken: 'abc123',
    },
  ])('should accept valid configuration %j', (configuration) => {
    expect(isValidConfiguration(configuration)).toBe(true);
  });

  it.each([
    {
      homeserverUrl: 'https://example.com',
      accessToken: 'abc123',
      logLevel: 'debug',
    },
  ])('should accept valid configuration %j with log level', (configuration) => {
    expect(isValidConfiguration(configuration)).toBe(true);
  });

  it.each([
    {
      homeserverUrl: 'https://example.com',
      accessToken: 123,
    },
    {
      homeserverUrl: 'example.com',
      accessToken: 'abc123',
    },
    {
      homeserverUrl: 'example.com',
    },
    {
      accessToken: 'abc123',
    },
    {
      logLevel: '123',
    },
  ])('should reject invalid configuration %j', (configuration) => {
    expect(isValidConfiguration(configuration)).toBe(false);
  });
});

describe('loadConfiguration', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('should load configuration from environment', () => {
    vi.stubEnv('HOMESERVER_URL', 'https://example.org');
    vi.stubEnv('ACCESS_TOKEN', 'abc123');

    expect(loadConfiguration()).toEqual({
      homeserverUrl: 'https://example.org',
      accessToken: 'abc123',
    });
  });

  it('should load configuration from environment with log level', () => {
    vi.stubEnv('HOMESERVER_URL', 'https://example.org');
    vi.stubEnv('ACCESS_TOKEN', 'abc123');
    vi.stubEnv('LOG_LEVEL', 'debug');

    expect(loadConfiguration()).toEqual({
      homeserverUrl: 'https://example.org',
      accessToken: 'abc123',
      logLevel: 'debug',
    });
  });

  it('should throw when HOMESERVER_URL is missing', () => {
    vi.stubEnv('ACCESS_TOKEN', 'abc123');
    expect(() => loadConfiguration()).toThrow();
  });

  it('should throw when ACCESS_TOKEN is missing', () => {
    vi.stubEnv('HOMESERVER_URL', 'https://example.org');
    expect(() => loadConfiguration()).toThrow();
  });
});
