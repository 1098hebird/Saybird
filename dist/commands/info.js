"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const data = new discord_js_1.SlashCommandBuilder()
    .setName('정보')
    .setDescription('봇 정보를 보여줍니다.');
async function execute(interaction) {
    const client = interaction.client;
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    const embed = new discord_js_1.EmbedBuilder()
        .setTitle('🤖 봇 정보')
        .setColor(0x00AE86)
        .addFields({ name: '봇 이름', value: client.user?.username || 'Unknown', inline: true }, { name: '서버 수', value: client.guilds.cache.size.toString(), inline: true }, { name: '사용자 수', value: client.users.cache.size.toString(), inline: true }, { name: '업타임', value: `${days}일 ${hours}시간 ${minutes}분 ${seconds}초`, inline: true }, { name: 'Node.js', value: process.version, inline: true }, { name: 'discord.js', value: require('discord.js').version, inline: true })
        .setTimestamp()
        .setFooter({ text: `요청자: ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });
    await interaction.reply({ embeds: [embed] });
}
exports.default = { data, execute };
//# sourceMappingURL=info.js.map