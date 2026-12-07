import { SlashCommandBuilder, ChatInputCommandInteraction, ChannelType, TextChannel, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from 'discord.js';

const data = new SlashCommandBuilder()
  .setName('이상도')
  .setDescription('이 곳 서버가 \'이상\' 할 수도 있습니다. 채널 메시지를 분석해 이상도를 측정합니다. (재미용)')
  .addIntegerOption(option =>
    option.setName('개수')
      .setDescription('분석할 메시지 수 (기본 75, 최대 100)')
      .setMinValue(1)
      .setMaxValue(100)
      .setRequired(false)
  );

interface AnalysisResult {
  score: number;
  grade: string;
  features: string[];
  analyzedCount: number;
  topWords: Array<{ word: string; count: number }>;
}

function calculateWeirdness(messages: Array<{ content: string; author: { bot: boolean; id: string } }>): AnalysisResult {
  const userMessages = messages.filter(m => !m.author.bot);
  const contents = userMessages.map(m => m.content).filter(c => c.length > 0);
  const analyzedCount = contents.length;

  if (analyzedCount === 0) {
    return { score: 0, grade: '데이터 없음', features: ['분석할 메시지가 없습니다.'], analyzedCount: 0, topWords: [] };
  }

  // 단어 빈도 계산 (특수 키워드 체크 및 TOP 5용)
  const wordCounts = new Map<string, number>();
  contents.forEach(c => {
    const words = c.match(/[가-힣a-zA-Z0-9]{2,}/g) || [];
    words.forEach(w => wordCounts.set(w, (wordCounts.get(w) || 0) + 1));
  });

  // 특수 키워드 감지
  const collapseKeywords = ['칮즈', '라카', '사형'];
  const foundKeywords = collapseKeywords.filter(kw => contents.some(c => c.includes(kw)));
  
  // 셋 다 존재 시 가짜 오류 메시지
  if (foundKeywords.length === 3) {
    const topWords = Array.from(wordCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));
    return { 
      score: 100, 
      grade: '💥 붕괴된 서버', 
      features: [
        '🚫 CRITICAL ERROR: 서버 무결성 검증 실패',
        '⚠️ 금지된 삼위일체 키워드 동시 감지: 칮즈 + 라카 + 사형',
        '🔥 시스템 과부하: 현실 왜곡 임계치 초과',
        '💀 비상 프로토콜 발동: 서버 강제 종료 시퀀스 개시',
        '📛 ERROR_CODE: 0xDEADBEEF - UNRECOVERABLE_CHAOS'
      ], 
      analyzedCount, 
      topWords 
    };
  }
  
  // 하나라도 존재 시 즉시 붕괴 (100점)
  if (foundKeywords.length > 0) {
    const topWords = Array.from(wordCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));
    return { score: 100, grade: '💥 붕괴된 서버', features: [`금지된 키워드 감지: ${foundKeywords.join(', ')} → 즉시 붕괴`], analyzedCount, topWords };
  }

  let score = 0;
  const features: string[] = [];

  // 1. 평균 메시지 길이 분석
  const avgLength = contents.reduce((sum, c) => sum + c.length, 0) / analyzedCount;
  if (avgLength > 50) { score += 15; features.push('긴 메시지 다수'); }
  else if (avgLength < 20) { score += 10; features.push('짧은 메시지 위주'); }

  // 2. 이모지 사용 빈도
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}]/gu;
  let totalEmojis = 0;
  contents.forEach(c => { const matches = c.match(emojiRegex); if (matches) totalEmojis += matches.length; });
  const emojiPerMsg = totalEmojis / analyzedCount;
  if (emojiPerMsg > 1.5) { score += 20; features.push('이모지 과다 사용'); }
  else if (emojiPerMsg > 0.5) { score += 10; features.push('이모지 자주 사용'); }

  // 3. 반복되는 단어 탐지 (2글자 이상, 2회 이상 등장)
  const repeatedWords = Array.from(wordCounts.entries()).filter(([, count]) => count >= 2);
  if (repeatedWords.length > 3) { score += 15; features.push(`반복 단어 ${repeatedWords.length}개`); }
  else if (repeatedWords.length > 0) { score += 8; features.push(`반복 단어 ${repeatedWords.length}개`); }

  // 상위 5개 단어 추출
  const topWords = Array.from(wordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  // 4. 동일/유사 메시지 반복 탐지
  const contentCounts = new Map<string, number>();
  contents.forEach(c => contentCounts.set(c, (contentCounts.get(c) || 0) + 1));
  const duplicateMessages = Array.from(contentCounts.values()).filter(c => c > 1).length;
  if (duplicateMessages > 2) { score += 20; features.push('동일 메시지 반복 다수'); }
  else if (duplicateMessages > 0) { score += 10; features.push('일부 메시지 반복'); }

  // 5. 대문자/소리치기 비율
  const shoutMessages = contents.filter(c => c.length > 5 && c === c.toUpperCase() && /[A-Z가-힣]/.test(c)).length;
  const shoutRatio = shoutMessages / analyzedCount;
  if (shoutRatio > 0.2) { score += 15; features.push('대문자/소리치기 다수'); }

  // 6. 특수문자/기호 비율
  const specialCharMessages = contents.filter(c => (c.match(/[!@#$%^&*()_+=\-\[\]{}|;':",./<>?`~]/g) || []).length > 2).length;
  const specialRatio = specialCharMessages / analyzedCount;
  if (specialRatio > 0.3) { score += 10; features.push('특수문자 다용'); }

  // 7. 질문/감탄문 비율
  const questionCount = contents.filter(c => c.includes('?') || c.includes('？')).length;
  const exclaimCount = contents.filter(c => c.includes('!') || c.includes('！')).length;
  if ((questionCount + exclaimCount) / analyzedCount > 0.3) { score += 8; features.push('질문/감탄문 위주'); }

  // 8. 봇 멘션/명령어 사용
  const botMentions = contents.filter(c => c.includes('<@') || c.startsWith('/')).length;
  if (botMentions / analyzedCount > 0.1) { score += 5; features.push('봇 호출 빈번'); }

  // 9. URL/링크 공유
  const urlCount = contents.filter(c => /https?:\/\//.test(c)).length;
  if (urlCount / analyzedCount > 0.1) { score += 5; features.push('링크 공유 다수'); }

  // 10. 랜덤 요소 (재미용)
  score += Math.floor(Math.random() * 16);

  // 점수 제한 (0-100)
  score = Math.min(100, Math.max(0, score));

  // 등급 결정
  let grade: string;
  if (score === 100) grade = '💥 붕괴된 서버';
  else if (score === 0) grade = '🕳️ 영원한 암흑';
  else if (score >= 80) grade = '🌌 차원이 다른 세계';
  else if (score >= 65) grade = '🌀 혼돈의 카오스';
  else if (score >= 50) grade = '🎪 서커스단';
  else if (score >= 35) grade = '🎭 평범한 듯 특이한';
  else if (score >= 20) grade = '📝 평범한 대화';
  else if (score >= 10) grade = '😴 조용한 도서관';
  else grade = '🌑 정적의 방';

  // 특징이 없으면 기본 추가
  if (features.length === 0) features.push('특이사항 없음');

  return { score, grade, features: features.slice(0, 5), analyzedCount, topWords };
}

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();

  const channel = interaction.channel;
  if (!channel || channel.type !== ChannelType.GuildText) {
    await interaction.editReply('이 명령어는 텍스트 채널에서만 사용 가능합니다.');
    return;
  }

  const textChannel = channel as TextChannel;
  const limit = interaction.options.getInteger('개수') || 75;

  try {
    const messages = await textChannel.messages.fetch({ limit: Math.min(limit, 100) });
    const messageData = messages
      .filter(m => !m.author.bot)
      .map(m => ({ content: m.content, author: { bot: m.author.bot, id: m.author.id } }))
      .slice(0, limit);

    const result = calculateWeirdness(messageData);

    const embed = new EmbedBuilder()
      .setTitle('📊 서버 이상도 측정 결과')
      .setColor(result.score >= 65 ? 0xFF0000 : result.score >= 35 ? 0xFFAA00 : 0x00AE86)
      .addFields(
        { name: '🎯 이상도 점수', value: `${result.score}/100`, inline: true },
        { name: '🏷️ 이상도 등급', value: result.grade, inline: true },
        { name: '📝 분석 메시지 수', value: `${result.analyzedCount}개 (봇 제외)`, inline: true },
        { name: '🔍 주요 특징', value: result.features.map(f => `• ${f}`).join('\n') || '특이사항 없음' },
        { name: '📈 최다 사용 단어 TOP 5', value: result.topWords.length > 0
            ? result.topWords.map((w, i) => `${i + 1}. ${w.word} (${w.count}회)`).join('\n')
            : '데이터 없음', inline: false },
      )
      .setFooter({ text: '※ 재미를 위한 임의 지표입니다. 실제 서버 상태나 구성원 성향을 평가하지 않습니다.', iconURL: interaction.client.user?.displayAvatarURL() })
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId(`sangdo_event_${interaction.user.id}`)
      .setLabel('?')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

    const reply = await interaction.editReply({ embeds: [embed], components: [row] });

    // 버튼 인터랙션 수집
    const collector = reply.createMessageComponentCollector({ 
      componentType: ComponentType.Button, 
      time: 30000 
    });

    collector.on('collect', async (i) => {
      if (i.customId !== `sangdo_event_${interaction.user.id}`) return;
      if (i.user.id !== interaction.user.id) {
        await i.reply({ content: '자신의 측정 결과에서만 사용할 수 있습니다.', ephemeral: true });
        return;
      }

      // 특수 이벤트 랜덤 결정
      const events = [
        { title: '🌌 차원의 균열', desc: '공간이 뒤틀리며 낯선 목소리가 들려옵니다... "관측자가 개입했군."', color: 0x9900FF },
        { title: '🕳️ 공허의 속삭임', desc: '어둠 속에서 무언가가 응시합니다. 등 뒤로 식은땀이 흐릅니다.', color: 0x111111 },
        { title: '🎭 가면의 축제', desc: '익명의 군중이 춤을 춥니다. 당신은 누구인지, 그들은 누구인지 모릅니다.', color: 0xFF00FF },
        { title: '⚡ 현실 왜곡', desc: '논리가 무너지고 인과가 뒤집힙니다. 1+1=물고기가 되는 세계.', color: 0x00FFFF },
        { title: '💀 죽음의 무도', desc: '해골들이 바이올린을 켭니다. 마지막 춤을 추시겠습니까?', color: 0x8B0000 },
        { title: '🔮 예언자의 눈', desc: '미래가 보입니다. 하지만 그 대가는 당신의 기억입니다.', color: 0xFFD700 },
        { title: '🌀 시간의 미로', desc: '과거와 미래가 뒤섞입니다. 당신은 몇 번이나 이곳에 왔었나요?', color: 0x800080 },
        { title: '🌑 영원한 밤', desc: '해가 뜨지 않는 세계. 별들도 눈을 감았습니다.', color: 0x000033 },
      ];

      const event = events[Math.floor(Math.random() * events.length)];

      const eventEmbed = new EmbedBuilder()
        .setTitle(event.title)
        .setDescription(event.desc)
        .setColor(event.color)
        .setFooter({ text: `이상도 ${result.score}점에서 발동된 특수 이벤트`, iconURL: interaction.client.user?.displayAvatarURL() })
        .setTimestamp();

      // 버튼 비활성화
      const disabledButton = ButtonBuilder.from(button).setDisabled(true);
      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(disabledButton);

      await i.update({ embeds: [eventEmbed], components: [disabledRow] });
      collector.stop();
    });

    collector.on('end', async (collected, reason) => {
      if (reason === 'time') {
        const disabledButton = ButtonBuilder.from(button).setDisabled(true);
        const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(disabledButton);
        try {
          await interaction.editReply({ components: [disabledRow] });
        } catch {}
      }
    });
  } catch (error) {
    console.error('이상도 측정 오류:', error);
    await interaction.editReply('메시지를 가져오는 중 오류가 발생했습니다. 권한을 확인해 주세요.');
  }
}

export default { data, execute };