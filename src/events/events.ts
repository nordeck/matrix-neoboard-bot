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

import { StateEvent } from '@matrix-widget-toolkit/events';
import Joi from 'joi';

export type StrippedStateEvent<T = unknown> = Pick<
  StateEvent<T>,
  'content' | 'sender' | 'state_key' | 'type'
>;

export const strippedStateEventSchema = Joi.object<StrippedStateEvent>({
  type: Joi.string().required(),
  content: Joi.object().required(),
  sender: Joi.string().pattern(new RegExp('^@[^\\s:]*:\\S*$')).required(),
  state_key: Joi.string().allow('').required(),
}).unknown();

export function isValidStrippedStateEvent(
  event: unknown,
): event is StrippedStateEvent<unknown> {
  const result = strippedStateEventSchema.validate(event);
  if (result.error) {
    console.warn('Invalid stripped state event:', result.error.details, {
      event,
    });
    return false;
  }
  return true;
}
