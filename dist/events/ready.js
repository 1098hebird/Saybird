"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const name = discord_js_1.Events.ClientReady;
const once = true;
async function execute(client) {
    console.log(`Logged in as ${client.user?.tag}!`);
    try {
        const commands = Array.from(client.commands.values()).map(cmd => cmd.data.toJSON());
        await client.application?.commands.set(commands);
        console.log('Successfully registered application commands.');
    }
    catch (error) {
        console.error('Error registering commands:', error);
    }
}
exports.default = { name, once, execute };
//# sourceMappingURL=ready.js.map