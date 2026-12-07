"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const data = new discord_js_1.SlashCommandBuilder()
    .setName('ping')
    .setDescription('Replies with Pong!');
async function execute(interaction) {
    await interaction.reply('Pong!');
}
exports.default = { data, execute };
//# sourceMappingURL=ping.js.map