"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const canvas_1 = require("canvas");
const discord_js_1 = require("discord.js");
const crypto_1 = require("crypto");
const GRID_COLS = 3;
const GRID_ROWS = 5;
const CELL_SIZE = 64;
const CANVAS_WIDTH = GRID_COLS * CELL_SIZE;
const CANVAS_HEIGHT = GRID_ROWS * CELL_SIZE;
const POTATO_COUNT_MIN = 2;
const POTATO_COUNT_MAX = 3;
const FALL_SPEED_MS = 800;
const MERGE_DISPLAY_MS = 500;
const FRAME_RATE = 20;
const FRAME_MS = 1000 / FRAME_RATE;
let potatoImg = null;
let cheeseImg = null;
let cheeseGamgaImg = null;
async function loadAssets() {
    if (!potatoImg)
        potatoImg = await (0, canvas_1.loadImage)('C:/Users/huanz/Desktop/Saybird/Asset/Gamga.png');
    if (!cheeseImg)
        cheeseImg = await (0, canvas_1.loadImage)('C:/Users/huanz/Desktop/Saybird/Asset/Cheese.png');
    if (!cheeseGamgaImg)
        cheeseGamgaImg = await (0, canvas_1.loadImage)('C:/Users/huanz/Desktop/Saybird/Asset/CheeseGamga.png');
}
function shuffleArray(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = (0, crypto_1.randomInt)(0, i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
function generatePotatoPositions(count) {
    const positions = [];
    const availablePositions = [];
    for (let row = 2; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
            availablePositions.push({ row, col });
        }
    }
    const shuffled = shuffleArray(availablePositions);
    for (let i = 0; i < count; i++) {
        positions.push(shuffled[i]);
    }
    return positions;
}
function createInitialState(potatoCount) {
    const count = potatoCount ?? (0, crypto_1.randomInt)(POTATO_COUNT_MIN, POTATO_COUNT_MAX + 1);
    const potatoPositions = generatePotatoPositions(count);
    const potatoCols = [...new Set(potatoPositions.map(p => p.col))];
    const cheeseOrder = shuffleArray([...potatoCols]);
    const potatoes = potatoPositions.map(pos => ({
        pos,
        merged: false,
        mergeTimer: 0,
    }));
    return {
        potatoes,
        fallingCheese: [],
        cheeseOrder,
        currentCheeseIndex: 0,
        completedCount: 0,
        totalPotatoes: count,
        gameOver: false,
        startTime: Date.now(),
        lastFrameTime: Date.now(),
    };
}
function getPotatoAt(state, col, row) {
    return state.potatoes.find(p => p.pos.col === col && p.pos.row === row);
}
function drawGrid(ctx) {
    ctx.strokeStyle = '#888888';
    ctx.lineWidth = 1;
    for (let col = 0; col <= GRID_COLS; col++) {
        const x = col * CELL_SIZE;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    for (let row = 0; row <= GRID_ROWS; row++) {
        const y = row * CELL_SIZE;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }
}
function drawPotato(ctx, potato) {
    if (!potatoImg)
        return;
    const x = potato.pos.col * CELL_SIZE + (CELL_SIZE - 48) / 2;
    const y = potato.pos.row * CELL_SIZE + (CELL_SIZE - 48) / 2;
    if (potato.merged && cheeseGamgaImg) {
        ctx.drawImage(cheeseGamgaImg, x, y, 48, 48);
    }
    else {
        ctx.drawImage(potatoImg, x, y, 48, 48);
    }
}
function drawCheese(ctx, cheese) {
    if (!cheeseImg)
        return;
    const x = cheese.col * CELL_SIZE + (CELL_SIZE - 40) / 2;
    const y = cheese.row * CELL_SIZE + (CELL_SIZE - 40) / 2;
    ctx.drawImage(cheeseImg, x, y, 40, 40);
}
function drawProgress(ctx, state) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = `${state.completedCount}/${state.totalPotatoes}`;
    const x = CANVAS_WIDTH / 2;
    const y = CANVAS_HEIGHT - 20;
    ctx.fillText(text, x, y);
}
function renderFrame(state) {
    const canvas = (0, canvas_1.createCanvas)(CANVAS_WIDTH, CANVAS_HEIGHT);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2C2F33';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawGrid(ctx);
    for (const potato of state.potatoes) {
        drawPotato(ctx, potato);
    }
    for (const cheese of state.fallingCheese) {
        drawCheese(ctx, cheese);
    }
    drawProgress(ctx, state);
    return canvas.toBuffer('image/png');
}
function updateState(state, deltaTime) {
    const now = Date.now();
    if (state.fallingCheese.length === 0 && state.currentCheeseIndex < state.cheeseOrder.length) {
        const col = state.cheeseOrder[state.currentCheeseIndex];
        state.fallingCheese.push({
            col,
            row: 0,
            startTime: now,
            merged: false,
            mergeTimer: 0,
        });
        state.currentCheeseIndex++;
    }
    for (const cheese of state.fallingCheese) {
        if (cheese.merged) {
            cheese.mergeTimer += deltaTime;
            if (cheese.mergeTimer >= MERGE_DISPLAY_MS) {
                cheese.merged = false;
                const potato = getPotatoAt(state, cheese.col, Math.floor(cheese.row) + 1);
                if (potato) {
                    potato.merged = true;
                    potato.mergeTimer = MERGE_DISPLAY_MS;
                    state.completedCount++;
                }
                state.fallingCheese = state.fallingCheese.filter(c => c !== cheese);
            }
            continue;
        }
        const targetRow = Math.floor(cheese.row) + 1;
        const potato = getPotatoAt(state, cheese.col, targetRow);
        if (potato && !potato.merged && cheese.row >= targetRow - 0.1) {
            cheese.merged = true;
            cheese.mergeTimer = 0;
        }
        else {
            cheese.row += (deltaTime / FALL_SPEED_MS);
        }
    }
    for (const potato of state.potatoes) {
        if (potato.merged) {
            potato.mergeTimer -= deltaTime;
            if (potato.mergeTimer <= 0) {
                potato.merged = false;
            }
        }
    }
    if (state.completedCount >= state.totalPotatoes) {
        state.gameOver = true;
    }
}
const CUSTOM_EMOJI_ID = '1579784956643643433';
const CUSTOM_EMOJI = `<:cheese_potato:${CUSTOM_EMOJI_ID}>`;
const data = new discord_js_1.SlashCommandBuilder()
    .setName('chepo')
    .setDescription('치즈 감자 미니게임: 1단계 - 치즈 얹기')
    .addIntegerOption(option => option.setName('감자수')
    .setDescription('감자 개수 (2~3, 기본값: 랜덤)')
    .setMinValue(2)
    .setMaxValue(3)
    .setRequired(false));
async function execute(interaction) {
    await interaction.deferReply();
    try {
        await loadAssets();
        const potatoCount = interaction.options.getInteger('감자수') ?? undefined;
        let state = createInitialState(potatoCount);
        const startEmbed = new discord_js_1.EmbedBuilder()
            .setTitle(`${CUSTOM_EMOJI} 치즈 감자 미니게임`)
            .setDescription('치즈가 떨어질 때 **완벽한 타이밍**에 버튼을 눌러 감자에 얹으세요!\n\n' +
            `🎯 목표: ${state.totalPotatoes}개 감자 모두 완성\n` +
            '⚡ 퍼펙트: 0.15 이내 | 굿: 0.3 이내\n\n' +
            '준비되면 **치즈 얹기** 버튼을 누르세요!')
            .setColor(0xFFD700)
            .setFooter({ text: '치즈 감자 • 1단계: 치즈 얹기' });
        const startButton = new discord_js_1.ButtonBuilder()
            .setCustomId(`chepo_start_${interaction.user.id}`)
            .setLabel('게임 시작')
            .setStyle(discord_js_1.ButtonStyle.Success)
            .setEmoji(CUSTOM_EMOJI);
        const startRow = new discord_js_1.ActionRowBuilder().addComponents(startButton);
        await interaction.editReply({
            embeds: [startEmbed],
            components: [startRow]
        });
        const startCollector = interaction.channel?.createMessageComponentCollector({
            componentType: discord_js_1.ComponentType.Button,
            time: 30000,
        });
        if (!startCollector) {
            await interaction.editReply({ content: '오류가 발생했습니다.', components: [] });
            return;
        }
        let gameStarted = false;
        startCollector.on('collect', async (i) => {
            if (i.customId !== `chepo_start_${interaction.user.id}`)
                return;
            if (i.user.id !== interaction.user.id) {
                await i.reply({ content: '자신의 게임에서만 시작할 수 있습니다.', ephemeral: true });
                return;
            }
            gameStarted = true;
            startCollector.stop();
            await startGame(i);
        });
        startCollector.on('end', async (collected, reason) => {
            if (!gameStarted && reason === 'time') {
                const timeoutEmbed = discord_js_1.EmbedBuilder.from(startEmbed)
                    .setTitle('⏰ 시작 시간 초과')
                    .setDescription('게임 시작 대기 시간이 초과되었습니다.')
                    .setColor(0xFF0000);
                try {
                    await interaction.editReply({ embeds: [timeoutEmbed], components: [] });
                }
                catch { }
            }
        });
        async function startGame(startInteraction) {
            const initialFrame = renderFrame(state);
            const attachment = new discord_js_1.AttachmentBuilder(initialFrame, { name: 'cheese-potato.png' });
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle('🧀🥔 치즈 감자 - 1단계: 치즈 얹기')
                .setDescription(`${state.completedCount}/${state.totalPotatoes} 완료`)
                .setColor(0xFFD700)
                .setImage('attachment://cheese-potato.png')
                .setFooter({ text: '치즈가 감자에 닿는 순간 버튼을 누르세요!' });
            const button = new discord_js_1.ButtonBuilder()
                .setCustomId(`chepo_${interaction.user.id}`)
                .setLabel('치즈 얹기')
                .setStyle(discord_js_1.ButtonStyle.Primary)
                .setEmoji('🧀');
            const row = new discord_js_1.ActionRowBuilder().addComponents(button);
            const reply = await startInteraction.update({
                embeds: [embed],
                files: [attachment],
                components: [row]
            });
            const collector = reply.createMessageComponentCollector({
                componentType: discord_js_1.ComponentType.Button,
                time: 120000,
            });
            let lastUpdate = Date.now();
            let animationFrame = 0;
            const maxFrames = 180;
            let gameLoopRunning = true;
            const gameLoop = async () => {
                while (gameLoopRunning && !state.gameOver && animationFrame < maxFrames) {
                    const now = Date.now();
                    const deltaTime = now - lastUpdate;
                    lastUpdate = now;
                    updateState(state, deltaTime);
                    if (animationFrame % 2 === 0) {
                        const frame = renderFrame(state);
                        const newAttachment = new discord_js_1.AttachmentBuilder(frame, { name: 'cheese-potato.png' });
                        const newEmbed = discord_js_1.EmbedBuilder.from(embed)
                            .setDescription(`${state.completedCount}/${state.totalPotatoes} 완료`)
                            .setImage('attachment://cheese-potato.png');
                        try {
                            await startInteraction.editReply({
                                embeds: [newEmbed],
                                files: [newAttachment]
                            });
                        }
                        catch (e) {
                            gameLoopRunning = false;
                            break;
                        }
                    }
                    animationFrame++;
                    await new Promise(r => setTimeout(r, FRAME_MS));
                }
                if (state.gameOver && gameLoopRunning) {
                    const finalFrame = renderFrame(state);
                    const finalAttachment = new discord_js_1.AttachmentBuilder(finalFrame, { name: 'cheese-potato.png' });
                    const finalEmbed = discord_js_1.EmbedBuilder.from(embed)
                        .setTitle('🎉 치즈 감자 완성!')
                        .setDescription(`${state.completedCount}/${state.totalPotatoes} - 모든 감자에 치즈를 얹었습니다!`)
                        .setColor(0x00FF00)
                        .setImage('attachment://cheese-potato.png');
                    const disabledButton = discord_js_1.ButtonBuilder.from(button).setDisabled(true);
                    const disabledRow = new discord_js_1.ActionRowBuilder().addComponents(disabledButton);
                    try {
                        await startInteraction.editReply({
                            embeds: [finalEmbed],
                            files: [finalAttachment],
                            components: [disabledRow]
                        });
                    }
                    catch { }
                }
                collector.stop();
            };
            collector.on('collect', async (i) => {
                if (i.customId !== `chepo_${interaction.user.id}`)
                    return;
                if (i.user.id !== interaction.user.id) {
                    await i.reply({ content: '자신의 게임에서만 플레이할 수 있습니다.', ephemeral: true });
                    return;
                }
                let hit = false;
                for (const cheese of state.fallingCheese) {
                    if (!cheese.merged) {
                        const targetRow = Math.floor(cheese.row) + 1;
                        const potato = getPotatoAt(state, cheese.col, targetRow);
                        if (potato && !potato.merged) {
                            const distance = Math.abs(cheese.row - targetRow);
                            if (distance <= 0.15) {
                                await i.reply({ content: '✨ 퍼펙트! 완벽한 타이밍!', ephemeral: true });
                            }
                            else if (distance <= 0.3) {
                                await i.reply({ content: '✅ 굿! 나이스 타이밍!', ephemeral: true });
                            }
                            else {
                                await i.reply({ content: '❌ 미스... 타이밍이 맞지 않았어요.', ephemeral: true });
                            }
                            cheese.merged = true;
                            cheese.mergeTimer = 0;
                            hit = true;
                            break;
                        }
                    }
                }
                if (!hit) {
                    await i.reply({ content: '❌ 지금 누를 치즈가 없습니다!', ephemeral: true });
                }
                await i.deferUpdate();
            });
            collector.on('end', async (collected, reason) => {
                gameLoopRunning = false;
                if (reason === 'time') {
                    const disabledButton = discord_js_1.ButtonBuilder.from(button).setDisabled(true);
                    const disabledRow = new discord_js_1.ActionRowBuilder().addComponents(disabledButton);
                    const timeoutEmbed = discord_js_1.EmbedBuilder.from(embed)
                        .setTitle('⏰ 시간 초과')
                        .setDescription('게임 시간이 초과되었습니다.')
                        .setColor(0xFF0000);
                    try {
                        await startInteraction.editReply({ components: [disabledRow], embeds: [timeoutEmbed] });
                    }
                    catch { }
                }
            });
            gameLoop();
        }
    }
    catch (error) {
        console.error('치즈 감자 게임 오류:', error);
        await interaction.editReply('게임 실행 중 오류가 발생했습니다.');
    }
}
exports.default = { data, execute };
//# sourceMappingURL=chepo.js.map