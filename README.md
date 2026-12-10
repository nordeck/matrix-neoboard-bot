# NeoBoard Bot

A Matrix bot that assists in rooms created by NeoBoard Standalone.

The bot automatically handles knock requests by inviting users who knock, allowing them to join the room.

## How to use

The bot has to be invited to the room. It then joins and starts listening for knocks.
Currently, only invites from users on the bot's homeserver are accepted.

The rooms must have `m.room.join_rules` set to `knock` or `knock_restricted` for users to be able to knock.

It should be ensured that appropriate rate limits are configured on the homeserver so the bot can join rooms and send invitations without being throttled.

## Getting Started

Development on the bot happens at [GitHub](https://github.com/nordeck/matrix-neoboard-bot).

### Requirements

You need to install Node.js (`>= 24`, prefer using an LTS version) and run
`yarn` to work on this package.

### Installation

After checkout, run `yarn install` to download the required dependencies

> **Warning** Do not use `npm install` when working with this package.

### Configuration

Rename the provided `.env.default` to `.env` and fill it with your configuration.
For a list of available options, see [Configuration](./docs/configuration.md).

### Available Scripts

In the project directory, you can run:

- `yarn dev`: Start the bot for development.
- `yarn build`: Build the production version of the bot.
- `yarn test`: Watch all files for changes and run tests.
- `yarn tsc`: Check TypeScript types for errors in the bot.
- `yarn lint`: Run eslint on the bot.
- `yarn depcheck`: Check for missing or unused dependencies.
- `yarn generate-disclaimer`: Generates license disclaimer and include it in the build output.
- `yarn docker:build`: Builds a container from the output of `yarn build` and `yarn generate-disclaimer`.
- `yarn e2e`: Runs the end-to-end tests in a single browser.

### Versioning

This package uses automated versioning.
Each change should be accompanied by a specification of the impact (`patch`, `minor`, or `major`) and a description of the change.
Use `yarn changeset` to generate a new changeset for a pull request.
Learn more in the [`.changeset` folder](./.changeset).

Once the change is merged to `main`, a “Version Packages” pull request will be created.
As soon as the project maintainers merged it, the package will be released and the container is published.

## Deployment

You can run the bot using Docker providing correct environment variables:

```sh
docker run --rm -e HOMESERVER_URL=https://example.matrix.org -e ACCESS_TOKEN=mct_example ghcr.io/nordeck/matrix-neoboard-bot:latest
```

We also provide [HELM charts](./charts/).

Install via OCI Registry for the bot:

```sh
helm install matrix-neoboard-bot oci://ghcr.io/nordeck/charts/matrix-neoboard-bot
```

## Supply Chain Security

To ensure transparency and security in our software supply chain, we provide comprehensive Software Bill of Materials (SBOM) reports for this project and signed container images.

### SBOM Reports

We provide SBOM reports within the bot container and as a release artifact.

- For the bot container, you will find the SBOM at `/usr/local/share/doc/matrix-neoboard-bot.sbom.spdx.json`
- Each GitHub release has a corresponding image SBOM scan report file attached as a release asset

### Signed Container Images

The container images releases are signed by [cosign](https://github.com/sigstore/cosign) using identity-based ("keyless") signing and transparency.
Execute the following command to verify the signature of the container images:

```sh
cosign verify \
--certificate-identity-regexp https://github.com/nordeck/matrix-neoboard-bot/.github/workflows/publish-release.yml@refs/tags/v \
--certificate-oidc-issuer https://token.actions.githubusercontent.com \
ghcr.io/nordeck/matrix-neoboard-bot:0.1.0 | jq
```

Execute the following command to verify the signature of a chart container image for the bot (example for version: `@nordeck/helm-matrix-neoboard-bot-0.1.0`):

```sh
cosign verify \
--certificate-identity-regexp https://github.com/nordeck/matrix-neoboard-bot/.github/workflows/helm-release.yml@refs/tags/@nordeck/helm-matrix-neoboard-bot-0.1.0 \
--certificate-oidc-issuer https://token.actions.githubusercontent.com \
ghcr.io/nordeck/charts/matrix-neoboard-bot:0.1.0 | jq
```

## License

This project is licensed under [GNU Affero General Public License (AGPL), v3.0 or later](./LICENSE).

The list of dependencies and their licenses are also available in a machine readable format at `/usr/share/nginx/html/licenses.json` in the container image.
