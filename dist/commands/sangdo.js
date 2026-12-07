"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const data = new discord_js_1.SlashCommandBuilder()
    .setName('이상도')
    .setDescription('이 곳 서버가 \'이상\' 할 수도 있습니다.')
    .addIntegerOption(option => option.setName('개수')
    .setDescription('분석할 메시지 수 (기본 75, 최대 100)')
    .setMinValue(1)
    .setMaxValue(100)
    .setRequired(false));
function calculateWeirdness(messages) {
    const userMessages = messages.filter(m => !m.author.bot);
    const contents = userMessages.map(m => m.content).filter(c => c.length > 0);
    const analyzedCount = contents.length;
    if (analyzedCount === 0) {
        return { score: 0, grade: '데이터 없음', features: ['분석할 메시지가 없습니다.'], analyzedCount: 0, topWords: [] };
    }
    // 단어 빈도 계산 (특수 키워드 체크 및 TOP 5용)
    const wordCounts = new Map();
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
    // 특수 조건: 메시지 하나에 .이 정확히 67개 또는 69개면 영원한 암흑 (0점)
    const hasSpecialDots = contents.some(c => {
        const dotCount = (c.match(/\./g) || []).length;
        return dotCount === 67 || dotCount === 69;
    });
    if (hasSpecialDots) {
        const topWords = Array.from(wordCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([word, count]) => ({ word, count }));
        return {
            score: 0,
            grade: '🕳️ 영원한 암흑',
            features: ['금기된 점의 개수 감지 → 영원한 암흑 강림'],
            analyzedCount,
            topWords
        };
    }
    let score = 0;
    const features = [];
    // 1. 평균 메시지 길이 분석
    const avgLength = contents.reduce((sum, c) => sum + c.length, 0) / analyzedCount;
    if (avgLength > 50) {
        score += 15;
        features.push('긴 메시지 다수');
    }
    else if (avgLength < 20) {
        score += 10;
        features.push('짧은 메시지 위주');
    }
    // 2. 이모지 사용 빈도
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}]/gu;
    let totalEmojis = 0;
    contents.forEach(c => { const matches = c.match(emojiRegex); if (matches)
        totalEmojis += matches.length; });
    const emojiPerMsg = totalEmojis / analyzedCount;
    if (emojiPerMsg > 1.5) {
        score += 20;
        features.push('이모지 과다 사용');
    }
    else if (emojiPerMsg > 0.5) {
        score += 10;
        features.push('이모지 자주 사용');
    }
    // 3. 반복되는 단어 탐지 (2글자 이상, 2회 이상 등장)
    const repeatedWords = Array.from(wordCounts.entries()).filter(([, count]) => count >= 2);
    if (repeatedWords.length > 3) {
        score += 15;
        features.push(`반복 단어 ${repeatedWords.length}개`);
    }
    else if (repeatedWords.length > 0) {
        score += 8;
        features.push(`반복 단어 ${repeatedWords.length}개`);
    }
    // 상위 5개 단어 추출
    const topWords = Array.from(wordCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([word, count]) => ({ word, count }));
    // 4. 동일/유사 메시지 반복 탐지
    const contentCounts = new Map();
    contents.forEach(c => contentCounts.set(c, (contentCounts.get(c) || 0) + 1));
    const duplicateMessages = Array.from(contentCounts.values()).filter(c => c > 1).length;
    if (duplicateMessages > 2) {
        score += 20;
        features.push('동일 메시지 반복 다수');
    }
    else if (duplicateMessages > 0) {
        score += 10;
        features.push('일부 메시지 반복');
    }
    // 5. 대문자/소리치기 비율
    const shoutMessages = contents.filter(c => c.length > 5 && c === c.toUpperCase() && /[A-Z가-힣]/.test(c)).length;
    const shoutRatio = shoutMessages / analyzedCount;
    if (shoutRatio > 0.2) {
        score += 15;
        features.push('대문자/소리치기 다수');
    }
    // 6. 특수문자/기호 비율
    const specialCharMessages = contents.filter(c => (c.match(/[!@#$%^&*()_+=\-\[\]{}|;':",./<>?`~]/g) || []).length > 2).length;
    const specialRatio = specialCharMessages / analyzedCount;
    if (specialRatio > 0.3) {
        score += 10;
        features.push('특수문자 다용');
    }
    // 7. 질문/감탄문 비율
    const questionCount = contents.filter(c => c.includes('?') || c.includes('？')).length;
    const exclaimCount = contents.filter(c => c.includes('!') || c.includes('！')).length;
    if ((questionCount + exclaimCount) / analyzedCount > 0.3) {
        score += 8;
        features.push('질문/감탄문 위주');
    }
    // 8. 봇 멘션/명령어 사용
    const botMentions = contents.filter(c => c.includes('<@') || c.startsWith('/')).length;
    if (botMentions / analyzedCount > 0.1) {
        score += 5;
        features.push('봇 호출 빈번');
    }
    // 9. URL/링크 공유
    const urlCount = contents.filter(c => /https?:\/\//.test(c)).length;
    if (urlCount / analyzedCount > 0.1) {
        score += 5;
        features.push('링크 공유 다수');
    }
    // 10. 랜덤 요소 (재미용)
    score += Math.floor(Math.random() * 16);
    // 점수 제한 (0-100)
    score = Math.min(100, Math.max(0, score));
    // 등급 결정
    let grade;
    if (score === 100)
        grade = '💥 붕괴된 서버';
    else if (score === 0)
        grade = '🕳️ 영원한 암흑';
    else if (score >= 80)
        grade = '🌌 차원이 다른 세계';
    else if (score >= 65)
        grade = '🌀 혼돈의 카오스';
    else if (score >= 50)
        grade = '🎪 서커스단';
    else if (score >= 35)
        grade = '🎭 평범한 듯 특이한';
    else if (score >= 20)
        grade = '📝 평범한 대화';
    else if (score >= 10)
        grade = '😴 조용한 도서관';
    else
        grade = '🌑 정적의 방';
    // 특징이 없으면 기본 추가
    if (features.length === 0)
        features.push('특이사항 없음');
    return { score, grade, features: features.slice(0, 5), analyzedCount, topWords };
}
async function execute(interaction) {
    await interaction.deferReply();
    const channel = interaction.channel;
    if (!channel || channel.type !== discord_js_1.ChannelType.GuildText) {
        await interaction.editReply('이 명령어는 텍스트 채널에서만 사용 가능합니다.');
        return;
    }
    const textChannel = channel;
    const limit = interaction.options.getInteger('개수') || 75;
    try {
        const messages = await textChannel.messages.fetch({ limit: Math.min(limit, 100) });
        const messageData = messages
            .filter(m => !m.author.bot)
            .map(m => ({ content: m.content, author: { bot: m.author.bot, id: m.author.id } }))
            .slice(0, limit);
        const result = calculateWeirdness(messageData);
        const embed = new discord_js_1.EmbedBuilder()
            .setTitle('📊 서버 이상도 측정 결과')
            .setColor(result.score === 100 ? 0xFF0000 : // 붕괴된 서버 - 진한 빨강
            result.score === 0 ? 0x000000 : // 영원한 암흑 - 순수 검정
                result.score >= 80 ? 0x9900FF : // 차원이 다른 세계 - 보라
                    result.score >= 65 ? 0xFF3300 : // 혼돈의 카오스 - 주황빨강
                        result.score >= 50 ? 0xFF9900 : // 서커스단 - 주황
                            result.score >= 35 ? 0xFFCC00 : // 평범한 듯 특이한 - 노랑
                                result.score >= 20 ? 0x66CC00 : // 평범한 대화 - 연두
                                    result.score >= 10 ? 0x3399FF : // 조용한 도서관 - 파랑
                                        0x111111 // 정적의 방 - 진한 회색
        )
            .addFields({ name: '🎯 이상도 점수', value: `${result.score}/100`, inline: true }, { name: '🏷️ 이상도 등급', value: result.grade, inline: true }, { name: '📝 분석 메시지 수', value: `${result.analyzedCount}개 (봇 제외)`, inline: true }, { name: '🔍 주요 특징', value: result.features.map(f => `• ${f}`).join('\n') || '특이사항 없음' }, { name: '📈 최다 사용 단어 TOP 5', value: result.topWords.length > 0
                ? result.topWords.map((w, i) => `${i + 1}. ${w.word} (${w.count}회)`).join('\n')
                : '데이터 없음', inline: false })
            .setFooter({ text: '※ 재미를 위한 임의 지표입니다. 실제 서버 상태나 구성원 성향을 평가하지 않습니다.', iconURL: interaction.client.user?.displayAvatarURL() })
            .setTimestamp();
        // 0점일 때만 버튼 표시
        const button = new discord_js_1.ButtonBuilder()
            .setCustomId(`sangdo_event_${interaction.user.id}`)
            .setLabel('?')
            .setStyle(discord_js_1.ButtonStyle.Secondary);
        let components = [];
        if (result.score === 0) {
            const row = new discord_js_1.ActionRowBuilder().addComponents(button);
            components = [row];
        }
        const reply = await interaction.editReply({ embeds: [embed], components });
        // 0점일 때만 버튼 인터랙션 수집
        if (result.score === 0) {
            const collector = reply.createMessageComponentCollector({
                componentType: discord_js_1.ComponentType.Button,
                time: 30000
            });
            collector.on('collect', async (i) => {
                if (i.customId !== `sangdo_event_${interaction.user.id}`)
                    return;
                if (i.user.id !== interaction.user.id) {
                    await i.reply({ content: '자신의 측정 결과에서만 사용할 수 있습니다.', ephemeral: true });
                    return;
                }
                // 특수 이벤트 랜덤 결정 (0점 전용)
                const events = [
                    { title: '🕱 크툴루의 부름', desc: '아무것도 없는 어둠 속에서 목소리가 들립니다... "돌아갈 수 없다."', color: 0x000000 },
                    { title: '🌒 영원한 밤의 시작', desc: '마지막 별이 꺼집니다. 빛은 다시 돌아오지 않습니다.', color: 0x111111 },
                    { title: '👑 공허의 왕관', desc: '당신은 무의 왕이 되었습니다. 신민은 없고, 오직 침묵만 남았습니다.', color: 0x222222 },
                    { title: '🧿 잊혀진 예언', desc: '미래가 없습니다. 과거도 없습니다. 오직 지금, 이 어둠뿐.', color: 0x333333 },
                    { title: '🕳️ 무한한 낙하', desc: '바닥 없는 구멍으로 떨어집니다. 끝은 오지 않습니다.', color: 0x000011 },
                ];
                const event = events[Math.floor(Math.random() * events.length)];
                const eventEmbed = new discord_js_1.EmbedBuilder()
                    .setTitle(event.title)
                    .setDescription(event.desc)
                    .setColor(event.color)
                    .setFooter({ text: `이상도 0점 - 영원한 암흑에서 발동된 특수 이벤트`, iconURL: interaction.client.user?.displayAvatarURL() })
                    .setTimestamp();
                const disabledButton = discord_js_1.ButtonBuilder.from(button).setDisabled(true);
                const disabledRow = new discord_js_1.ActionRowBuilder().addComponents(disabledButton);
                await i.update({ embeds: [eventEmbed], components: [disabledRow] });
                collector.stop();
            });
            collector.on('end', async (collected, reason) => {
                if (reason === 'time') {
                    const disabledButton = discord_js_1.ButtonBuilder.from(button).setDisabled(true);
                    const disabledRow = new discord_js_1.ActionRowBuilder().addComponents(disabledButton);
                    try {
                        await interaction.editReply({ components: [disabledRow] });
                    }
                    catch { }
                }
            });
        }
    }
    catch (error) {
        console.error('이상도 측정 오류:', error);
        await interaction.editReply('메시지를 가져오는 중 오류가 발생했습니다. 권한을 확인해 주세요.');
    }
}
exports.default = { data, execute };
//# sourceMappingURL=sangdo.js.map