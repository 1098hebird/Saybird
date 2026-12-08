"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const data = new discord_js_1.SlashCommandBuilder()
    .setName('ping')
    .setDescription('Replies with Pong!');
async function execute(interaction) {
    const sent = await interaction.reply({ content: '🏓 Pong!', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(interaction.client.ws.ping);
    await interaction.editReply(`🏓 Pong! **${latency}ms** (API: ${apiLatency}ms)`);
}
exports.default = { data, execute };
//# sourceMappingURL=ping.js.map