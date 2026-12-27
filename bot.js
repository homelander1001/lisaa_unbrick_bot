const FLASH_TOOL_URL = "https://t.me/RealmeGTNeo3discussion/190948";
const PENUMBRA_URL   = "https://github.com/almightygodthor/penumbra/releases";
const FIRMWARE_URL   = "https://archive.org/download/firmware.-7z_202612/FIRMWARE.7z";

// REPLACE WITH YOUR EXACT BOT USERNAME (without @)
const BOT_USERNAME   = "lisaa_unbrick_bot";

const TOKEN = process.env.BOT_TOKEN;
const API   = `https://api.telegram.org/bot${TOKEN}`;

// Run for 5 hours 45 minutes, then exit cleanly so GitHub Actions restarts it
const MAX_RUNTIME_MS = 5 * 60 * 60 * 1000 + 45 * 60 * 1000;
const START_TIME = Date.now();

if (!TOKEN) {
  console.error("Missing BOT_TOKEN environment variable.");
  process.exit(1);
}

function isBotMentioned(msg, lowerText) {
  const target = BOT_USERNAME.replace(/^@/, "").trim().toLowerCase();
  if (!target) return false;

  if (Array.isArray(msg.entities)) {
    const hasEntity = msg.entities.some((entity) => {
      if (entity.type !== "mention") return false;
      const mentioned = msg.text.slice(entity.offset, entity.offset + entity.length).toLowerCase();
      return mentioned === `@${target}`;
    });
    if (hasEntity) return true;
  }

  return lowerText.includes(`@${target}`);
}

function pickViewFromText(text) {
  const t = text.toLowerCase();

  if (t.includes("official") || t.includes("unofficial")) return null;

  if (
    t.includes("connected") ||
    t.includes("detect") ||
    t.includes("cable") ||
    t.includes("da)") ||
    t.includes("da mode") ||
    t.includes("driver")
  ) {
    return "da_fix";
  }

  if (
    t.includes("black screen") ||
    t.includes("hard brick") ||
    t.includes("hardbrick") ||
    t.includes("penumbra") ||
    t.includes("no bootloader") ||
    t.includes("can't enter fastboot") ||
    t.includes("cant enter fastboot") ||
    t.includes("not turning on") ||
    t.includes("won't turn on") ||
    t.includes("wont turn on") ||
    t.includes("dead")
  ) {
    return "no_bootloader";
  }

  if (
    t.includes("fastboot") ||
    t.includes("bootloader") ||
    t.includes("flash tool") ||
    t.includes("flashtool") ||
    t.includes("recovery")
  ) {
    return "yes_bootloader";
  }

  return "menu_start";
}

async function sendGuide(method, target, view) {
  let text = "";
  let reply_markup = {};

  if (view === "menu_start") {
    text =
      "🛠️ <b>Realme GT Neo 3 Unbrick Assistant</b>\n\n" +
      "Let's check your device state first. Hold <b>Vol Down + Power</b> for 10 seconds.\n\n" +
      "Can you get into <b>Bootloader / Fastboot Mode</b>?";
    reply_markup = {
      inline_keyboard: [
        [{ text: "✅ Yes, Bootloader works (Use Flash Tool)", callback_data: "yes_bootloader" }],
        [{ text: "❌ No, stuck / black screen (Use Penumbra)", callback_data: "no_bootloader" }]
      ]
    };
  } else if (view === "yes_bootloader") {
    text =
      "✅ <b>Bootloader Accessible — No Penumbra Needed!</b>\n\n" +
      "Since Bootloader works, restore your recovery directly using the <b>Flash Tool</b>:\n\n" +
      "1. Keep your Realme GT Neo 3 in <b>Bootloader / Fastboot Mode</b> and connect it to your PC.\n" +
      "2. Download and extract the <b>Flash Tool</b> and firmware package.\n" +
      "3. Open the Flash Tool, load the firmware, and restore recovery.\n" +
      "4. Wait for the flash to complete and reboot.";
    reply_markup = {
      inline_keyboard: [
        [{ text: "⬇️ Download Flash Tool & Firmware", url: FLASH_TOOL_URL }],
        [{ text: "⬅️ Back", callback_data: "menu_start" }]
      ]
    };
  } else if (view === "no_bootloader") {
    text =
      "⚡ <b>Hard Bricked — Penumbra TUI Unbrick Guide</b>\n\n" +
      "1. Download and extract our <b>Penumbra TUI Unbrick Tool</b> and firmware package.\n" +
      "2. Open the <b>Penumbra TUI</b> tool first.\n" +
      "3. Power off your Neo 3 completely (<code>Vol Up + Vol Down + Power</code> for 10s), then hold <b>Vol Up + Vol Down</b> and connect it via USB.\n" +
      "4. Ensure the tool status says <code>connected(DA)</code>.\n" +
      "5. In the TUI menu, select <code>Enter DA Mode</code>.\n" +
      "6. Next, select <code>Flash from scatter file</code> and pick your XML file:\n" +
      "   • <code>1official.xml</code> — if your bootloader was <b>officially</b> unlocked\n" +
      "   • <code>2unofficial.xml</code> — if your bootloader was <b>unofficially</b> unlocked\n" +
      "7. Wait until flashing finishes completely before unplugging.";
    reply_markup = {
      inline_keyboard: [
        [{ text: "⬇️ Download Penumbra TUI", url: PENUMBRA_URL }],
        [{ text: "📦 Download Firmware Package", url: FIRMWARE_URL }],
        [{ text: "🔌 Doesn't say connected(DA)?", callback_data: "da_fix" }],
        [{ text: "⬅️ Back", callback_data: "menu_start" }]
      ]
    };
  } else if (view === "da_fix") {
    text =
      "🔌 <b>Not Showing <code>connected(DA)</code>?</b>\n\n" +
      "1. Unplug your phone, force power off (<code>Vol Up + Vol Down + Power</code> for 10s), and <b>try connecting once more</b> while holding <b>Vol Up + Vol Down</b>.\n" +
      "2. If it still doesn't show <code>connected(DA)</code>, <b>change your USB cable</b> (use an original data cable) and try a different USB port on your PC.";
    reply_markup = {
      inline_keyboard: [
        [{ text: "⬅️ Back to Penumbra Guide", callback_data: "no_bootloader" }]
      ]
    };
  }

  await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...target, text, parse_mode: "HTML", reply_markup })
  });
}

async function handleUpdate(update) {
  if (update.message?.text) {
    const msg = update.message;
    const chatId = msg.chat.id;
    const chatType = msg.chat.type;
    const rawText = msg.text.trim();
    const lowerText = rawText.toLowerCase();

    const firstWord = lowerText.split(/\s+/)[0];
    const cmdParts = firstWord.split("@");
    const baseCmd = cmdParts[0];
    const cmdTarget = cmdParts[1] || "";

    const target = BOT_USERNAME.replace(/^@/, "").trim().toLowerCase();

    // Ignore commands explicitly aimed at another bot (e.g. /start@OtherBot)
    if (cmdTarget && target && cmdTarget !== target) {
      return;
    }

    const mentioned = isBotMentioned(msg, lowerText);
    const repliedToBot =
      msg.reply_to_message?.from?.is_bot === true &&
      msg.reply_to_message?.from?.username?.toLowerCase() === target;

    const isTargeted = chatType === "private" || cmdTarget === target;

    if (baseCmd === "/start" && isTargeted) {
      await sendGuide("sendMessage", { chat_id: chatId }, "menu_start");
    } else if (baseCmd === "/flashtool" && isTargeted) {
      await sendGuide("sendMessage", { chat_id: chatId }, "yes_bootloader");
    } else if (baseCmd === "/penumbra" && isTargeted) {
      await sendGuide("sendMessage", { chat_id: chatId }, "no_bootloader");
    } else if (chatType === "private" || mentioned || repliedToBot) {
      const repliedText =
        msg.reply_to_message?.text || msg.reply_to_message?.caption || "";
      const replyTargetId = msg.reply_to_message?.message_id || msg.message_id;

      const textToAnalyze = repliedText
        ? `${repliedText}\n${rawText}`
        : rawText;

      const view = pickViewFromText(textToAnalyze);
      if (view) {
        await sendGuide(
          "sendMessage",
          { chat_id: chatId, reply_to_message_id: replyTargetId },
          view
        );
      }
    }
  }

  if (update.callback_query) {
    const cb = update.callback_query;
    await sendGuide(
      "editMessageText",
      { chat_id: cb.message.chat.id, message_id: cb.message.message_id },
      cb.data
    );
    await fetch(`${API}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: cb.id })
    });
  }
}

async function run() {
  let offset = 0;
  console.log("Bot polling started...");

  while (Date.now() - START_TIME < MAX_RUNTIME_MS) {
    try {
      const res = await fetch(`${API}/getUpdates?timeout=30&offset=${offset}`);
      const data = await res.json();

      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          await handleUpdate(update);
        }
      }
    } catch (err) {
      console.error("Polling error:", err);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  console.log("Reached max runtime. Exiting so next workflow can take over.");
}

run();
