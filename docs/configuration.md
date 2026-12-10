# Configuration

Runtime configuration can be performed via environment variables.

- You can configure the environment variables at the container for production
- You can configure an `.env` for local development.

## Environment Variables

```sh
# the base url of the matrix homeserver
HOMESERVER_URL=https://synapse.example.com

# the access token of the matrix user of the bot
ACCESS_TOKEN=syt_...

# optional - the log level (one of trace, debug, info, warn, error)
LOG_LEVEL=info
```
