// 1. НАСТРОЙКИ
const { Bot, Keyboard } = require("grammy");

// 1. НАСТРОЙКИ
// Теперь бот безопасно берет токен из скрытых настроек сервера Render
const BOT_TOKEN = process.env.BOT_TOKEN; 
// ВСТАВЬ СЮДА СВОЮ ССЫЛКУ ИЗ GOOGLE APPS SCRIPT (которую скопировал на этапе публикации)
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8EGNvTRH9-6_BDnq2M0ZcZ-I9cON5hn_QITV5k_8QVsFk1GcpFLSKG57O1BpqWRsnWg/exec"; 

const bot = new Bot(BOT_TOKEN);

// 2. ФУНКЦИЯ ОТПРАВКИ ДАННЫХ В ТАБЛИЦУ
async function saveClientToGoogleSheets(clientData) {
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(clientData)
        });
        
        const result = await response.json();
        if (result.status === "success") {
            console.log("Данные успешно улетели в Google Таблицу!");
        } else {
            console.error("Ошибка скрипта таблицы:", result.message);
        }
    } catch (error) {
        console.error("Не удалось отправить запрос в Google:", error);
    }
}

// 3. ЛОГИКА БОТА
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

// Обработка отправки контакта
bot.on("message:contact", async (ctx) => {
    const phoneNumber = ctx.message.contact.phone_number;
    const firstName = ctx.message.contact.first_name;
    const username = ctx.from.username ? `@${ctx.from.username}` : "—";
    
    // Генерируем ID клиента (берём последние 6 цифр его Telegram ID)
    const accountID = "PLS-" + ctx.from.id.toString().slice(-6); 
    
    // Форматируем текущую дату и время
    const regDate = new Date().toLocaleDateString("ru-RU", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
    });

    // Упаковываем данные (они полетят в Google Apps Script)
    const newClient = {
        id: accountID,
        name: firstName,
        phone: phoneNumber,
        telegram: username,
        date: regDate
    };

    // ВЫЗЫВАЕМ ФУНКЦИЮ ОТПРАВКИ (передаем туда нашего клиента)
    await saveClientToGoogleSheets(newClient);

    // Красивый ответ пользователю в Telegram
    await ctx.reply(
        `💳 **ЛИЧНЫЙ КАБИНЕТ СОЗДАН**\n\n` +
        `Добро пожаловать в клуб, ${firstName}! Твоя учетная запись успешно активирована.\n\n` +
        `📋 **Данные твоего профиля:**\n` +
        `▪️ **ID клиента:** \`${accountID}\` (используй его на входе)\n` +
        `▪️ **Статус:** Активен\n` +
        `▪️ **Привязанный телефон:** ${phoneNumber}\n` +
        `▪️ **Дата регистрации:** ${regDate}\n\n` +
        `💪 Твой первый гостевой визит уже начислен! Просто покажи этот электронный билет администратору на рецепции.`,
        { 
            reply_markup: { remove_keyboard: true }, 
            parse_mode: "Markdown" 
        }
    );
});

// 4. ЗАПУСК
bot.start();
console.log("Бот успешно запущен и готов к регистрации пользователей!");
