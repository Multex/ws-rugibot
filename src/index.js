const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { createMessageHandler } = require('./handlers/message');
const reminders = require('./services/reminders');
let remindersInitialized = false;
const bootStartedMs = Date.now();

function which(cmd) {
  try {
    const out = execSync(`command -v ${cmd}`, { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }).trim();
    return out || undefined;
  } catch { return undefined; }
}

function resolveChromePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  const candidates = ['google-chrome-stable', 'google-chrome', 'chromium-browser', 'chromium', 'brave-browser']
    .map(which)
    .filter(Boolean);
  if (candidates.length) return candidates[0];
  const macPath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (process.platform === 'darwin' && fs.existsSync(macPath)) return macPath;
  if (process.platform === 'win32') {
    const pf = process.env['PROGRAMFILES'] || 'C\\\x5cProgram Files';
    const pf86 = process.env['PROGRAMFILES(X86)'] || 'C\\\x5cProgram Files (x86)';
    const pths = [
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ];
    const found = pths.find((p) => fs.existsSync(p));
    if (found) return found;
  }
  return undefined;
}

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    executablePath: resolveChromePath(),
  },
});

client.on('qr', (qr) => {
  console.log('Scan the QR below to log in:');
  qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {
  console.log('Client is ready.');
  if (remindersInitialized) return;
  remindersInitialized = true;
  try {
    await reminders.init(client);
    console.log('Reminders loaded.');
  } catch (e) {
    console.error('Failed to initialize reminders:', e);
  }
});
client.on('message', createMessageHandler(client, { acceptSinceMs: bootStartedMs, maxSkewMs: 120000 }));
client.on('auth_failure', (m) => console.error('Auth failure:', m));
client.on('disconnected', (r) => console.warn('Disconnected:', r));

client.initialize();
