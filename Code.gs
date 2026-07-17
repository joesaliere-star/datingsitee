/**
 * Google Apps Script: принимает ответ, пишет строку в таблицу и шлёт письмо.
 *
 * Установка:
 * 1. Создай Google-таблицу. В ней: Расширения → Apps Script.
 * 2. Удали пример, вставь этот код. Поменяй EMAIL, если нужно.
 * 3. Сохрани. Затем: Развернуть → Новое развёртывание → тип «Веб-приложение».
 *    - Запуск от имени: «Я»
 *    - Доступ: «Все» (Anyone)
 * 4. Скопируй URL вида https://script.google.com/macros/s/.../exec
 *    и положи его в переменную SHEETS_WEBHOOK_URL на Railway.
 */

const EMAIL = "joesaliere@gmail.com"; // ← почта из прошлого проекта, поменяй при необходимости
const SHEET_NAME = "Ответы";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        "Время", "Ждёшь встречи", "Соскучилась", "Купить цветы", "Бриться", "Устройство", "IP",
      ]);
    }

    sheet.appendRow([
      new Date(),
      data.waiting || "",
      data.missed || "",
      data.flowers || "",
      data.shave || "",
      data.userAgent || "",
      data.ip || "",
    ]);

    if (EMAIL && EMAIL.indexOf("@") > 0) {
      MailApp.sendEmail({
        to: EMAIL,
        subject: "💌 Ответы со страницы-вопросника",
        body:
          "Ждёшь встречи: " + (data.waiting || "") + "\n" +
          "Соскучилась: " + (data.missed || "") + "\n" +
          "Купить цветы: " + (data.flowers || "") + "\n" +
          "Бриться: " + (data.shave || "") + "\n" +
          "Когда заполнено: " + new Date() + "\n" +
          "Устройство: " + (data.userAgent || ""),
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Проверка, что веб-приложение живо (открой /exec в браузере — увидишь OK).
function doGet() {
  return ContentService.createTextOutput("OK");
}
