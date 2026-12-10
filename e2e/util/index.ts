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

export {
  getBotDisplayName,
  getBotUsername,
  getElementWebUrl,
  getSynapseUrl,
} from './config';
export { deactivateUser } from './deactivateUser';
export { registerUser } from './registerUser';
export type { Credentials, User } from './registerUser';
