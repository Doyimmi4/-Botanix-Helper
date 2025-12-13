# Botanix Helper

**Botanix Helper** is a Discord bot focused on moderation and ticket management, featuring internationalization (i18n) support and an interaction-based architecture (buttons, select menus, and modals).
The project follows a **modular architecture** to ensure maintainability, scalability, and easy extensibility.

## Features

* Complete Ticket System (open, rename, prioritize, transfer, close, reopen, transcripts)
* Basic moderation tools (warn, blacklist)
* Multi-language support via i18n (`locales/en.json`)
* Command and interaction handlers (slash commands, buttons, menus, modals)
* Structured and standardized logging

## Project Structure

```
src/
  commands/           # Slash commands (e.g. warn, blacklist, ticket)
  config/             # Runtime configuration (config.js, example)
  events/             # Discord event listeners (ready, interactionCreate)
  handlers/           # Command and interaction loaders/registrars
  interactions/       # Buttons, Menus, and Modals (ticket workflows)
  locales/            # Translations (en.json by default)
  utils/              # Utilities (auth, i18n, logger, stores, transcript)
  index.js            # Bot entrypoint
  registerCommands.js # Slash command registration
```

## Requirements

* Node.js **18+** (LTS recommended)
* npm or Yarn
* A Discord application/bot with a valid token

## Setup

1. Install dependencies:

   * npm: `npm install`
   * yarn: `yarn install`

2. Environment variables:

   * Copy `.env.example` to `.env` and fill in the required values.
   * Alternatively, configure `src/config/config.js` or `src/config/config.example.js` as needed.

3. Bot Permissions and Intents:

   * Enable the required intents in the Discord Developer Portal (Guilds, GuildMembers, GuildMessages, MessageContent if applicable).
   * Generate an invite link with the appropriate scopes and permissions for your commands.

## Running the Bot

* Development: `npm run dev` (if using nodemon) or `node src/index.js`
* Production: `node src/index.js`

Ensure that the bot token and other configuration values are correctly set in `.env` and/or `src/config/config.js`.

## Slash Command Registration

Some setups require manual command registration. If applicable in this repository:

```bash
node src/registerCommands.js
```

This will register or update slash commands either globally or per guild, depending on the configuration.

## Persistent Data

* `data/tickets.json`: simple ticket storage
* `data/moderation.json`: simple moderation storage

For production environments, consider migrating to a database (e.g. PostgreSQL, MongoDB) for improved reliability and scalability.

## Internationalization (i18n)

* Translation files are located in `src/locales/` (`en.json` by default).
* Add new language JSON files and update the loader in `src/utils/i18n.js` accordingly.

## Logging

* Centralized logging utility available at `src/utils/logger.js` to ensure consistent and structured log output.

## Common Scripts

* `npm start` – starts the bot
* `npm run register` – registers slash commands (if defined in `package.json`)

Check `package.json` for all available scripts.

## Contributing

1. Fork the repository and create a feature or fix branch
2. Follow the project’s coding standards (linting, style, modular structure)
3. Add tests when possible
4. Open a Pull Request clearly describing your changes

## License

This project is licensed under the terms specified in the `LICENSE` file.

## Support

Open issues for bugs and feature requests.
For security vulnerabilities, **do NOT open public issues** — please follow the process described in `SECURITY.md`.