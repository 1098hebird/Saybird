import { Events, Client, Collection, TextChannel } from 'discord.js';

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

  const testChannelId = process.env.TEST_CHANNEL_ID;
  if (testChannelId) {
    try {
      const channel = await client.channels.fetch(testChannelId);
      if (channel && channel.isTextBased()) {
        await (channel as TextChannel).send('테스트 메시지: 봇이 정상적으로 시작되었습니다!');
        console.log('테스트 채널에 메시지 전송 완료');
      }
    } catch (error) {
      console.error('테스트 채널 메시지 전송 실패:', error);
    }
  }
}

export default { name, once, execute };