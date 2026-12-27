# Realme GT Neo 3 Unbrick Assistant Bot

A focused, interactive Telegram bot for the **realme GT Neo 3 80W / 150W** community to help users quickly diagnose brick states and follow the right recovery steps.

Built with modern Telegram HTML styling, inline button menus, and automatic reply-to-message context reading so helpers can ping the bot on a user's question in group chats.

---

## What It Does

- **Interactive Diagnosis Menu**: `/start` (or pinging the bot) walks users through checking whether Bootloader / Fastboot Mode is accessible.
- **Bootloader / Flash Tool Path**: Guides users whose Fastboot works directly to the Flash Tool and recovery restoration steps.
- **Hard Brick / Penumbra TUI Path**: Provides the step-by-step Penumbra TUI unbrick guide for black-screen or stuck devices, including DA Mode and scatter XML selection (`1official.xml` / `2unofficial.xml`).
- **DA Connection Troubleshooting**: Dedicated quick-fix guide for `connected(DA)` detection issues (force power-off, retry, cable/port swap).
- **Smart Group Mention & Reply Detection**: Stays silent during normal group chat. Only replies when explicitly `@mentioned`, replied to, or called via a targeted `/command`.
- **Context-Aware Replies**: Replying to another user's message while pinging `@yourbot` reads that message's text (or media caption) and sends the most relevant guide directly to their message.
- **Official vs. Unofficial Guardrail**: Automatically stays silent on messages mentioning `official` or `unofficial` bootloader unlock questions to avoid giving misleading advice.
- **Chained GitHub Actions Hosting**: Runs continuously via Node.js polling in GitHub Actions without needing an external server or webhook.

---

## Recovery Flows & Triggers

| Flow / View | When It Triggers | Summary |
| :--- | :--- | :--- |
| **Start Menu** (`menu_start`) | `/start`, DM, or `@mention` with no specific keyword | Asks if Bootloader / Fastboot works (`Vol Down + Power` for 10s) |
| **Flash Tool Guide** (`yes_bootloader`) | `/flashtool`, button click, or keywords: `fastboot`, `bootloader`, `flash tool`, `recovery` | Steps to restore recovery directly using the Flash Tool |
| **Penumbra TUI Guide** (`no_bootloader`) | `/penumbra`, button click, or keywords: `black screen`, `hard brick`, `penumbra`, `dead`, `not turning on` | Full Penumbra TUI unbrick steps & XML scatter selection |
| **DA Fix Guide** (`da_fix`) | Button click, or keywords: `connected`, `detect`, `cable`, `da)`, `da mode`, `driver` | Troubleshooting steps when `connected(DA)` does not appear |

---

## Telegram BotFather Configuration Guide

Configure your bot in [@BotFather](https://t.me/BotFather) so it displays cleanly and receives group `@mentions` properly:

### 1. Disable Group Privacy (`/setprivacy`)
Required so the bot can see `@mentions` and read replied-to messages in group chats:
1. Open [@BotFather](https://t.me/BotFather) and send `/mybots`.
2. Select your bot → **Bot Settings** → **Group Privacy** → **Turn off**.
3. **Remove the bot from your group and add it back** (or promote it to Admin) so Telegram refreshes the permission cache.

### 2. Set Bot Commands (`/setcommands`)
1. Open [@BotFather](https://t.me/BotFather) and send `/setcommands`.
2. Select your bot.
3. Paste the following block:

```text
start - Check device state & open unbrick menu
flashtool - Recovery guide (if Bootloader works)
penumbra - Penumbra TUI guide (for hard bricks)
