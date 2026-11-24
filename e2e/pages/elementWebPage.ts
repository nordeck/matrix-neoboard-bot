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

import { expect, Locator, Page } from '@playwright/test';
import { Credentials, getElementWebUrl, getSynapseUrl } from '../util';

export type OpenIdToken = {
  matrix_server_name: string;
  access_token: string;
};

export class ElementWebPage {
  private readonly sidebarRegion: Locator;
  private readonly navigationRegion: Locator;
  private readonly headerRegion: Locator;
  private readonly sendMessageTextbox: Locator;
  public readonly noChatPermissionText: Locator;
  public readonly roomNameText: Locator;
  public readonly roomTopicText: Locator;
  public readonly roomInviteHeader: Locator;
  public readonly userKickMessageHeader: Locator;

  constructor(private readonly page: Page) {
    this.navigationRegion = page.getByRole('navigation');
    this.sidebarRegion = page.getByRole('complementary');
    this.headerRegion = page.getByRole('main').locator('header');
    this.sendMessageTextbox = page.getByRole('textbox', { name: /message…/ });
    this.noChatPermissionText = page.getByText(
      'You do not have permission to post to this room',
    );
    this.roomNameText = this.headerRegion.getByRole('heading');
    this.roomTopicText = this.headerRegion.locator('.mx_RoomTopic');
    this.roomInviteHeader = this.page.getByRole('heading', {
      name: /Do you want to join/,
    });
    this.userKickMessageHeader = this.page.getByRole('heading', {
      name: /You were removed from/,
    });
  }

  public getCurrentRoomId(): string {
    const m = this.page.url().match(/#\/room\/(.*)/);
    const roomId = m && m[1];

    if (!roomId) {
      throw new Error('Unknown room');
    }

    return roomId;
  }

  async createRoom(
    name: string,
    {
      encrypted = false,
      joinRule,
    }: { encrypted?: boolean; joinRule?: string } = {},
  ) {
    // Instead of controling the UI, we use the matrix client as it is faster.
    await this.page.evaluate(
      async ({ name, encrypted, joinRule }) => {
        const client = (window as any).mxMatrixClientPeg.get();

        let initialState: any[] = [];

        if (encrypted) {
          initialState = [
            {
              type: 'm.room.encryption',
              state_key: '',
              content: {
                algorithm: 'm.megolm.v1.aes-sha2',
              },
            },
          ];
        }

        if (joinRule) {
          initialState.push({
            type: 'm.room.join_rules',
            state_key: '',
            content: {
              join_rule: joinRule,
            },
          });
        }

        await client.createRoom({
          name,
          initial_state: initialState,
        });
      },
      { name, encrypted, joinRule },
    );

    await this.switchToRoom(name);
  }

  async navigateToRoomOrInvitation(name: string) {
    await this.page
      .getByRole('tree', { name: 'Rooms' })
      .getByRole('treeitem', {
        name: new RegExp(`^${name}( Unread messages\\.)?`),
      })
      .click();
  }

  async waitForRoom(name: string) {
    await this.page
      .getByRole('tree', { name: 'Rooms' })
      .getByRole('treeitem', {
        name: new RegExp(`^${name}( Unread messages\\.)?`),
      })
      .click();

    await this.roomNameText.getByText(name).waitFor();
  }

  async switchToRoom(name: string) {
    await this.navigateToRoomOrInvitation(name);
    await this.waitForRoom(name);
  }

  async acceptRoomInvitation() {
    await this.page.getByRole('button', { name: 'Accept' }).click();
  }

  async inviteUser(username: string) {
    const roomId = this.getCurrentRoomId();

    // Instead of controling the UI, we use the matrix client as it is faster.
    await this.page.evaluate(
      async ({ roomId, username }) => {
        const client = (window as any).mxMatrixClientPeg.get();

        await client.invite(roomId, `@${username}:localhost`);
      },
      { roomId, username },
    );
  }

  async knockRoom(roomId: string) {
    await this.page.evaluate(
      async ({ roomId }) => {
        const client = (window as any).mxMatrixClientPeg.get();

        await client.knockRoom(roomId);
      },
      { roomId },
    );
  }

  async waitForUserToJoin(username: string) {
    await this.waitForUserMembership(username, 'join');
  }

  async waitForUserMembership(
    username: string,
    membership: 'join' | 'leave' | 'ban' | 'invite',
  ) {
    // Instead of controling the UI, we use the matrix client as it is faster.
    await expect
      .poll(async () => {
        const roomId = this.getCurrentRoomId();

        return await this.page.evaluate(
          async ({ roomId, username }) => {
            const client = (window as any).mxMatrixClientPeg.get();

            try {
              const memberEvent = await client.getStateEvent(
                roomId,
                'm.room.member',
                `@${username}:localhost`,
              );

              return memberEvent.membership;
            } catch (err) {
              return undefined;
            }
          },
          { roomId, username },
        );
      })
      .toEqual(membership);
  }

  async login(username: string, password: string): Promise<Credentials> {
    const synapseUrl = getSynapseUrl();
    const url = `${synapseUrl}/_matrix/client/r0/login`;
    const createResp = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        type: 'm.login.password',
        identifier: {
          type: 'm.id.user',
          user: username,
        },
        password,
      }),
    });
    const credentials = (await createResp.json()) as {
      access_token: string;
      user_id: string;
      device_id: string;
      home_server: string;
    };

    // To set the credentials, we have to be on the correct origin. But loading
    // element full is expensive, so we load something else.
    await this.page.goto(`${getElementWebUrl()}/welcome/images/logo.svg`);

    // Seed the localStorage with the required credentials
    await this.page.evaluate(
      ({ synapseUrl, credentials }) => {
        window.localStorage.setItem('mx_hs_url', synapseUrl);
        window.localStorage.setItem('mx_user_id', credentials.user_id);
        window.localStorage.setItem(
          'mx_access_token',
          credentials.access_token,
        );
        window.localStorage.setItem('mx_device_id', credentials.device_id);
        window.localStorage.setItem('mx_is_guest', 'false');
        window.localStorage.setItem('mx_has_pickle_key', 'false');
        window.localStorage.setItem('mx_has_access_token', 'true');
        window.localStorage.setItem(
          'mx_local_settings',
          JSON.stringify({
            // Disable opt-ins and cookie headers
            analyticsOptIn: false,
            showCookieBar: false,
            // Set language to en instead of using the current locale
            language: 'en',
            // Always test in high contrast mode
            theme: 'light-high-contrast',
          }),
        );
        // Don't ask the user if he wants to enable notifications
        window.localStorage.setItem('notifications_hidden', 'true');
        // Disable audio notifications, they can be annoying during tests
        window.localStorage.setItem('audio_notifications_enabled', 'false');
      },
      { synapseUrl, credentials },
    );

    // Reload and use the credentials
    await this.page.goto(getElementWebUrl());

    // Wait for Element to be ready
    await this.navigationRegion
      .getByRole('button', { name: 'Add', exact: true })
      .waitFor();

    return {
      accessToken: credentials.access_token,
      userId: credentials.user_id,
      deviceId: credentials.device_id,
      homeServer: credentials.home_server,
    };
  }
}
