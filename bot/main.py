import io
import os
import qrcode
import telebot


bot = telebot.TeleBot(os.getenv("TOKEN"))

# Замените примеры на ваши реальные личные коды и значения для QR-кода.
PERSONAL_CODES = {
    "i3AJ": "RW3VeDek", # Коля
    "K5Up": "nhySyir9", # Алла
    "Bq2f": "M29hbaZ3", # Мама
    "3Mnm": "diiK4Mew", # Ксюша
    "dKb7": "Kow2Fkgd", # Кирилл
    "AYc3": "prjEtE43", # Тетя ната
    "bjX3": "SkoQdM9r", # Бабушка
}


def generate_qr(code: str) -> io.BytesIO:
    data = f"{code}\n{PERSONAL_CODES[code]}"
    img = qrcode.make(data)
    buf = io.BytesIO()
    img.save(buf)
    buf.seek(0)
    buf.name = "qrcode.png"
    return buf


@bot.message_handler(commands=["start"])
def start(message):
    msg = bot.send_message(message.chat.id, "Введите личный код:")
    bot.register_next_step_handler(msg, handle_code)


def handle_code(message):
    if not message.text:
        msg = bot.send_message(message.chat.id, "Пожалуйста, введите личный код текстом:")
        bot.register_next_step_handler(msg, handle_code)
        return

    text = message.text.strip()
    if text.startswith("/start"):
        return start(message)

    code = text
    if code not in PERSONAL_CODES:
        msg = bot.send_message(
            message.chat.id,
            "Неверный личный код. Попробуйте ещё раз или отправьте /start:",
        )
        bot.register_next_step_handler(msg, handle_code)
        return

    qr_image = generate_qr(code)
    bot.send_photo(
        message.chat.id,
        qr_image,
        caption="Пройдите в кухню и отсканируйте свой QR-Code",
    )


bot.polling(none_stop=True)
