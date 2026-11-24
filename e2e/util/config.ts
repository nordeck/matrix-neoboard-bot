/*
 * Copyright 2022 Nordeck IT + Consulting GmbH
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

export function getBotUsername(): string {
  if (!process.env.BOT_USERNAME) {
    throw new Error('BOT_USERNAME unavailable');
  }

  return process.env.BOT_USERNAME;
}

export function getBotDisplayName(): string {
  if (!process.env.BOT_DISPLAY_NAME) {
    throw new Error('BOT_DISPLAY_NAME unavailable');
  }

  return process.env.BOT_DISPLAY_NAME;
}

export function getElementWebUrl(): string {
  if (!process.env.ELEMENT_WEB_URL) {
    throw new Error('ELEMENT_WEB_URL unavailable');
  }

  return process.env.ELEMENT_WEB_URL;
}

export function getSynapseUrl(): string {
  if (!process.env.SYNAPSE_URL) {
    throw new Error('SYNAPSE_URL unavailable');
  }

  return process.env.SYNAPSE_URL;
}

export function getSynapseRegistrationSecret(): string {
  if (!process.env.SYNAPSE_REGISTRATION_SECRET) {
    throw new Error('SYNAPSE_REGISTRATION_SECRET unavailable');
  }

  return process.env.SYNAPSE_REGISTRATION_SECRET;
}
