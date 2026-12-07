import { Events, ChatInputCommandInteraction, Client } from 'discord.js';

const name = Events.InteractionCreate;

interface ExtendedClient extends Client {
  commands: Map<string, { data: { name: string }; execute: (interaction: ChatInputCommandInteraction) => Promise<void> }>;
}

async function execute(interaction: ChatInputCommandInteraction) {
  if (!interaction.isChatInputCommand()) return;

  const client = interaction.client as ExtendedClient;
  const command = client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`No command matching ${interaction.commandName} was found.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
    } else {
      await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
    }
  }
}

export default { name, execute };