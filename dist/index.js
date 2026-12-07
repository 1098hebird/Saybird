"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const discord_js_1 = require("discord.js");
const fs_1 = require("fs");
const path_1 = require("path");
const client = new discord_js_1.Client({
    intents: [
        discord_js_1.GatewayIntentBits.Guilds,
        discord_js_1.GatewayIntentBits.GuildMessages,
        discord_js_1.GatewayIntentBits.MessageContent,
    ],
});
client.commands = new discord_js_1.Collection();
function loadCommands() {
    const commandsPath = (0, path_1.join)(__dirname, 'commands');
    const commandFiles = (0, fs_1.readdirSync)(commandsPath).filter(file => file.endsWith('.js') && !file.endsWith('.d.js') && !file.endsWith('.map.js'));
    for (const file of commandFiles) {
        const filePath = (0, path_1.join)(commandsPath, file);
        const command = require(filePath).default;
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            console.log(`[COMMAND] Loaded: ${command.data.name}`);
        }
        else {
            console.log(`[WARNING] ${filePath} is missing "data" or "execute".`);
        }
    }
}
function loadEvents() {
    const eventsPath = (0, path_1.join)(__dirname, 'events');
    const eventFiles = (0, fs_1.readdirSync)(eventsPath).filter(file => file.endsWith('.js') && !file.endsWith('.d.js') && !file.endsWith('.map.js'));
    for (const file of eventFiles) {
        const filePath = (0, path_1.join)(eventsPath, file);
        const event = require(filePath).default;
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        }
        else {
            client.on(event.name, (...args) => event.execute(...args));
        }
        console.log(`[EVENT] Loaded: ${event.name}`);
    }
}
loadCommands();
loadEvents();
client.login(process.env.DISCORD_TOKEN);
//# sourceMappingURL=index.js.map