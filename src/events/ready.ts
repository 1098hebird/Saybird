import { Events, Client, Collection } from 'discord.js';

const name = Events.ClientReady;
const once = true;

interface Command {
  data: { name: string; toJSON(): any };
  execute: (interaction: any) => Promise<void>;
}

interface ExtendedClient extends Client {
  commands: Collection<string, Command>;
}

async function execute(client: ExtendedClient) {
  console.log(`Logged in as ${client.user?.tag}!`);
  
  try {
    const commands = Array.from(client.commands.values()).map(cmd => cmd.data.toJSON());
    await client.application?.commands.set(commands);
    console.log('Successfully registered application commands.');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
}

export default { name, once, execute };