import { Events, Client } from 'discord.js';

const name = Events.ClientReady;
const once = true;

interface ExtendedClient extends Client {
  commands: Map<string, { data: { toJSON(): any } }>;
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