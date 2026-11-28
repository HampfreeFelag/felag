#!/usr/bin/env node
/*
  validate-distribution.js — pre-publish checklist for content-distribution templates
  
  Checks:
  1. Hashnode AutoMod triggers (profit, traders, specific financial terms)
  2. Dev.to tag format (no hyphens in tag names)
  3. UTM presence on external links
  4. Language segregation (RU → /ru/, EN → /en/)
  5. Plain text platforms have no markdown
  6. Telegram has exactly 3 hashtags from approved pool
  
  Usage: node scripts/validate-distribution.js [path]
  Default path: content-distribution/_templates
*/

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '_templates');
const TARGET = process.argv[2] ? path.resolve(process.argv[2]) : ROOT;

const AUTO_MOD_TRIGGERS = [
  { pattern: /\bprofit\b/i, replacement: 'gains / returns', severity: 'error' },
  { pattern: /\btraders?\b/i, replacement: 'users / participants', severity: 'warning' },
  { pattern: /\bearnings?\b/i, replacement: 'returns / income', severity: 'warning' },
  { pattern: /\bguaranteed\s+(profit|return)/i, replacement: 'removed — financial advice', severity: 'error' },
  { pattern: /\bbuy\s+now\b/i, replacement: 'removed — not financial advice', severity: 'error' },
];

const DEVTO_TAG_RE = /^[a-z][a-z0-9]*$/; // no hyphens, no special chars

const APPROVED_HASHTAGS_RU = new Set([
  '#ТехническийАнализ', '#ВариантСтратегии', '#НаРеальномСчёте', '#Фьючерсы',
  '#Новости', '#Алготрейдинг', '#РискМенеджмент', '#СистемныйТрейдинг',
  '#АрхитектураТрейдинга', '#Автоматизация', '#КонтентМаркетинг', '#RSS'
]);

const APPROVED_HASHTAGS_EN = new Set([
  '#TechnicalAnalysis', '#StrategyOption', '#OnARealAccount', '#Futures',
  '#News', '#AlgoTrading', '#RiskManagement', '#SystematicTrading',
  '#TradingArchitecture', '#Automation', '#ContentMarketing', '#RSS'
]);

const EXTERNAL_LINK_RE = /https?:\/\/(?!felag\.online)[^\s)]+/g;
const INTERNAL_LINK_RE = /https?:\/\/felag\.online\/(?!ru\/|en\/)/g;

let errors = 0;
let warnings = 0;
let filesChecked = 0;

function log(type, file, message) {
  const prefix = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
  console.log(`${prefix} ${file}: ${message}`);
  if (type === 'error') errors++;
  if (type === 'warning') warnings++;
}

function validateYaml(filepath, content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return { platform: null, lang: null, source: null };
  const yaml = match[1];
  const platform = yaml.match(/platform:\s*(.+)/)?.[1]?.trim();
  const lang = yaml.match(/lang:\s*(.+)/)?.[1]?.trim();
  const source = yaml.match(/source_article:\s*(.+)/)?.[1]?.trim();
  return { platform, lang, source };
}

function checkAutoMod(filepath, content) {
  const { platform, lang } = validateYaml(filepath, content);
  if (platform !== 'hashnode') return;

  for (const trigger of AUTO_MOD_TRIGGERS) {
    const matches = content.match(trigger.pattern);
    if (matches) {
      log('error', filepath, `AutoMod trigger "${matches[0]}" found — use "${trigger.replacement}"`);
    }
  }
}

function checkDevToTags(filepath, content) {
  const { platform } = validateYaml(filepath, content);
  if (platform !== 'devto') return;

  const tagsMatch = content.match(/^tags:\s*\[([^\]]+)\]/m);
  if (!tagsMatch) return;

  const tags = tagsMatch[1].split(',').map(t => t.trim().replace(/'/g, '').replace(/"/g, ''));
  for (const tag of tags) {
    if (!DEVTO_TAG_RE.test(tag)) {
      log('error', filepath, `Invalid Dev.to tag "${tag}" — no hyphens or special chars allowed`);
    }
  }
}

function checkUTMLinks(filepath, content) {
  const { platform } = validateYaml(filepath, content);
  if (!platform) return;

  // Check external links (not felag.online) have UTM
  const extLinks = content.match(EXTERNAL_LINK_RE) || [];
  for (const link of extLinks) {
    if (!link.includes('utm_source=')) {
      log('warning', filepath, `External link missing UTM: ${link.substring(0, 80)}`);
    }
  }

  // Check internal felag links have correct lang prefix
  if (platform === 'hashnode' || platform === 'devto') {
    const enLinks = content.match(/https?:\/\/felag\.online\/(?!en\/)[^\s)]+/g) || [];
    for (const link of enLinks) {
      log('error', filepath, `EN platform links to non-/en/ URL: ${link.substring(0, 80)}`);
    }
  }
}

function checkTelegramHashtags(filepath, content) {
  const { platform, lang } = validateYaml(filepath, content);
  if (platform !== 'telegram') return;

  const pool = lang === 'ru' ? APPROVED_HASHTAGS_RU : APPROVED_HASHTAGS_EN;
  const hashtags = content.match(/#[А-ЯA-Z][А-Яa-zА-яa-z0-9]+/g) || [];

  if (hashtags.length === 0) {
    log('warning', filepath, 'No hashtags found (Telegram requires 3)');
    return;
  }

  if (hashtags.length !== 3) {
    log('warning', filepath, `Expected 3 hashtags, found ${hashtags.length}`);
  }

  for (const tag of hashtags) {
    if (!pool.has(tag)) {
      log('warning', filepath, `Hashtag "${tag}" not in approved pool`);
    }
  }
}

function checkMarkdownInPlainText(filepath, content) {
  const { platform } = validateYaml(filepath, content);
  if (!['telegram', 'vk', 'setka'].includes(platform)) return;

  // Check for markdown headers
  if (content.match(/^#{1,6}\s/m)) {
    log('error', filepath, 'Markdown headers found in plain text platform');
  }

  // Check for markdown tables
  if (content.match(/^\|/m)) {
    log('warning', filepath, 'Possible markdown table found in plain text platform');
  }
}

function validateFile(filepath) {
  const content = fs.readFileSync(filepath, 'utf-8');
  filesChecked++;

  checkAutoMod(filepath, content);
  checkDevToTags(filepath, content);
  checkUTMLinks(filepath, content);
  checkTelegramHashtags(filepath, content);
  checkMarkdownInPlainText(filepath, content);
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith('.md')) {
      validateFile(full);
    }
  }
}

console.log('=== Distribution Validation ===');
console.log(`Target: ${TARGET}`);
console.log('');

if (!fs.existsSync(TARGET)) {
  console.log(`❌ Path not found: ${TARGET}`);
  process.exit(1);
}

walk(TARGET);

console.log('');
console.log(`Checked: ${filesChecked} files`);
console.log(`Errors: ${errors}`);
console.log(`Warnings: ${warnings}`);
console.log(errors > 0 ? '\n❌ FAIL — fix errors before publishing' : '\n✅ PASS');
process.exit(errors > 0 ? 1 : 0);
