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

import Joi, { ValidationResult } from 'joi';

export type Configuration = {
  homeserverUrl: string;
  accessToken: string;
  logLevel?: string;
};

const configurationSchema = Joi.object<Configuration, true>({
  homeserverUrl: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  accessToken: Joi.string().required(),
  logLevel: Joi.string().valid('trace', 'debug', 'info', 'warn', 'error'),
});

function validateConfiguration(
  configuration: unknown,
): ValidationResult<Configuration> {
  return configurationSchema.validate(configuration);
}

export function isValidConfiguration(
  configuration: unknown,
): configuration is Configuration {
  return validateConfiguration(configuration).error === undefined;
}

export function loadConfiguration(): Configuration {
  const configuration = {
    homeserverUrl: process.env.HOMESERVER_URL,
    accessToken: process.env.ACCESS_TOKEN,
    logLevel: process.env.LOG_LEVEL,
  };

  const validationResult = validateConfiguration(configuration);

  if (validationResult.error) {
    throw new Error(
      `Configuration is invalid: ${validationResult.error.message}`,
    );
  }

  return validationResult.value;
}
