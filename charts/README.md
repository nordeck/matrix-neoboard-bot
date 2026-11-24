# Matrix NeoBoard Charts

This repository contains Helm charts for deploying.

## Charts

### matrix-neoboard-bot

#### Requirements for the bot

The bot requires the following environment variables to work:

- `HOMESERVER_URL`: The URL of the Matrix homeserver.
- `ACCESS_TOKEN`: The access token of the Matrix user for the bot.

You can also use the `init` section to automatically create and log in a bot user if you provide a secret named "neoboard-bot-credentials" with the key "password" present.

To set the required values, you need to customize the `values.yaml` file of the charts. Here is an example of how to set the required values:

```yaml
settings:
  homeserverUrl: 'https://matrix-client.matrix.org'

  additionalEnv:
    - name: ACCESS_TOKEN
      valueFrom:
        secretKeyRef:
          name: matrix-credentials
          key: access-token
```

For more details, please check the values.yaml file of the charts.
