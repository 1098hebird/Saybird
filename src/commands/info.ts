import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';

const data = new SlashCommandBuilder()
  .setName('정보')
  .setDescription('봇 정보를 보여줍니다.');

async function execute(interaction: ChatInputCommandInteraction) {
  const client = interaction.client;
  const uptime = process.uptime();
  const days = Math.floor(uptime / 86400);
  const hours = Math.floor((uptime % 86400) / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  const seconds = Math.floor(uptime % 60);

  const embed = new EmbedBuilder()
    .setTitle('🤖 봇 정보')
    .setColor(0x00AE86)
    .addFields(
      { name: '봇 이름', value: client.user?.username || 'Unknown', inline: true },
      { name: '서버 수', value: client.guilds.cache.size.toString(), inline: true },
      { name: '사용자 수', value: client.users.cache.size.toString(), inline: true },
      { name: '업타임', value: `${days}일 ${hours}시간 ${minutes}분 ${seconds}초`, inline: true },
      { name: 'Node.js', value: process.version, inline: true },
      { name: 'discord.js', value: require('discord.js').version, inline: true },
    )
    .setTimestamp()
    .setFooter({ text: `요청자: ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

  await interaction.reply({ embeds: [embed] });
}

export default { data, execute };