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

import { Page, test as base } from '@playwright/test';
import { ElementWebPage } from './pages';
import { User, deactivateUser, registerUser } from './util';

type Fixtures = {
  alice: User;
  alicePage: Page;
  aliceElementWebPage: ElementWebPage;
  bob: User;
  bobPage: Page;
  bobElementWebPage: ElementWebPage;
};

export const test = base.extend<Fixtures>({
  alice: async ({ page: _ }, use) => {
    const user = await registerUser('Alice');

    await use(user);
  },

  alicePage: async ({ page }, use) => {
    // Just an alias for page
    await use(page);
  },

  aliceElementWebPage: async ({ alicePage, alice }, use) => {
    const elementWebPage = new ElementWebPage(alicePage);
    await elementWebPage.login(alice.username, alice.password);

    await use(elementWebPage);
  },

  bob: async ({ page: _ }, use) => {
    const user = await registerUser('Bob');

    await use(user);

    await deactivateUser(user);
  },

  bobPage: async ({ browser, contextOptions }, use) => {
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();

    try {
      await use(page);
    } finally {
      await context.close();
    }
  },

  bobElementWebPage: async ({ bobPage, bob }, use) => {
    const elementWebPage = new ElementWebPage(bobPage);
    await elementWebPage.login(bob.username, bob.password);

    await use(elementWebPage);
  },
});
