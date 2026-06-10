const { Bot, Keyboard } = require("grammy");

// Вставь сюда Token, который тебе дал @BotFather
const BOT_TOKEN = "8960758222:AAGRB4WsUal89jvjS1sCy-nZuS7XT4MbQtc";
const bot = new Bot(BOT_TOKEN);

// Обработка команды /start
bot.command("start", async (ctx) => {
    // Создаем специальную кнопку, которая запрашивает телефон
    const keyboard = new Keyboard()
        .requestContact("📱 Поделиться номером телефона")
        .resized();

    await ctx.reply(
        `Привет, ${ctx.from.first_name}! 👋\n\nДобро пожаловать в фитнес-клуб PULSE.\nЧтобы завершить регистрацию и получить доступ к личному кабинету и абонементам, подтверди свой номер телефона.`,
        { reply_markup: keyboard }
    );
});

// Обработка получения контакта
bot.on("message:contact", async (ctx) => {
    const phoneNumber = ctx.message.contact.phone_number;
    const firstName = ctx.message.contact.first_name;
    const userId = ctx.message.contact.user_id;

    // Выводим в консоль данные (в будущем здесь будет запись в базу данных)
    console.log(`НОВЫЙ КЛИЕНТ: ${firstName} | Тел: ${phoneNumber} | ID: ${userId}`);

    // Убираем кнопку запроса телефона
    await ctx.reply(
        `🎉 Регистрация успешно завершена!\n\nТвой номер телефона **${phoneNumber}** подтвержден.\n\nПокажи это сообщение на рецепции клуба, чтобы активировать свой первый визит!`,
        { reply_markup: { remove_keyboard: true }, parse_mode: "Markdown" }
    );
});

// Запуск бота
bot.start();
console.log("Бот успешно запущен и готов к регистрации пользователей!");
