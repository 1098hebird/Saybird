import 'dotenv/config';
import { Client, GatewayIntentBits, Collection, Events } from 'discord.js';
import { readdirSync } from 'fs';
import { join } from 'path';

interface Command {
  data: { name: string; toJSON(): any };
  execute: (interaction: any) => Promise<void>;
}

interface Event {
  name: string;
  once?: boolean;
  execute: (...args: any[]) => Promise<void>;
}

interface ExtendedClient extends Client {
  commands: Collection<string, Command>;
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
}) as ExtendedClient;

client.commands = new Collection<string, Command>();

function loadCommands() {
  const commandsPath = join(__dirname, 'commands');
  const commandFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js') && !file.endsWith('.d.js') && !file.endsWith('.map.js'));

  for (const file of commandFiles) {
    const filePath = join(commandsPath, file);
    const command = require(filePath).default as Command;
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      console.log(`[COMMAND] Loaded: ${command.data.name}`);
    } else {
      console.log(`[WARNING] ${filePath} is missing "data" or "execute".`);
    }
  }
}

function loadEvents() {
  const eventsPath = join(__dirname, 'events');
  const eventFiles = readdirSync(eventsPath).filter(file => file.endsWith('.js') && !file.endsWith('.d.js') && !file.endsWith('.map.js'));

  for (const file of eventFiles) {
    const filePath = join(eventsPath, file);
    const event = require(filePath).default as Event;
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }
    console.log(`[EVENT] Loaded: ${event.name}`);
  }
}

loadCommands();
loadEvents();

client.login(process.env.DISCORD_TOKEN);