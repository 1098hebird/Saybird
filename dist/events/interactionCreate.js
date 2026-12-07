"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const name = discord_js_1.Events.InteractionCreate;
async function execute(interaction) {
    if (!interaction.isChatInputCommand())
        return;
    const client = interaction.client;
    const command = client.commands.get(interaction.commandName);
    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }
    try {
        await command.execute(interaction);
    }
    catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: '명령어 실행 중 오류가 발생했습니다!', ephemeral: true });
        }
        else {
            await interaction.reply({ content: '명령어 실행 중 오류가 발생했습니다!', ephemeral: true });
        }
    }
}
exports.default = { name, execute };
//# sourceMappingURL=interactionCreate.js.map