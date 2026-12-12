// scripts/pre-commit-check.mjs
//
// Проверка staged-изменений на утёкшие секреты.
//
// Запуск (из корня репозитория):
//   node scripts/pre-commit-check.mjs
//   node scripts/pre-commit-check.mjs --all      # всё рабочее дерево, не только staged
//
// Код возврата 1 — найдены секреты, коммит нужно остановить.
//
// ВАЖНО: значения секретов НИКОГДА не печатаются — только имя правила,
// файл, номер строки и маска.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATTERNS = [
  { name: 'GitHub fine-grained PAT', re: /github_pat_[A-Za-z0-9_]{50,}/ },
  { name: 'GitHub token (classic)', re: /gh[pousr]_[A-Za-z0-9]{30,}/ },
  // Ключ = заголовок + base64-тело. Голый заголовок в инструкции не считаем утечкой.
  { name: 'Private key block', re: /PRIVATE KEY-----.*[A-Za-z0-9+/=]{40,}/ },
  { name: 'AWS access key', re: /AKIA[0-9A-Z]{16}/ },
  { name: 'Slack token', re: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'Google API key', re: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'Telegram bot token', re: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/ },
  { name: 'JWT / n8n API key', re: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
];

/** Маска: показываем только префикс, значение не раскрываем. */
function mask(value) {
  return `${value.slice(0, 12)}…(${value.length} симв.)`;
}

/**
 * Отсев заглушек из документации: `ghp_xxxx…`, `github_pat_000…`,
 * `your_token_here`, `placeholder`. Настоящий токен случайный —
 * у него много различных символов.
 */
function isPlaceholder(value) {
  // Официальные примеры из документации: AKIAIOSFODNN7EXAMPLE, your_token_here…
  if (/EXAMPLE|example|PLACEHOLDER|placeholder|your_|YOUR_/.test(value)) return true;

  const body = value.replace(/^(gh[pousr]_|github_pat_)/i, '');
  if (new Set(body).size <= 3) return true;
  return /^(x{8,}|X{8,}|0{8,}|your|YOUR|[Pp]laceholder|[Ee]xample)/.test(body);
}


function stagedDiff() {
  return execFileSync('git', ['diff', '--cached', '-U0', '--', ':!.gitignore'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

function workingTreeFiles() {
  return execFileSync('git', ['ls-files', '-z'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);
}

function scanDiff(text) {
  const findings = [];
  let file = '(unknown)';
  let lineNo = 0;

  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('+++ b/')) {
      file = line.slice(6);
      continue;
    }
    if (line.startsWith('@@')) {
      const m = line.match(/\+(\d+)/);
      lineNo = m ? Number(m[1]) - 1 : 0;
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) {
      lineNo += 1;
      const body = line.slice(1);
      for (const { name, re } of PATTERNS) {
        const hit = body.match(re);
        if (hit && !isPlaceholder(hit[0])) {
          findings.push({ name, file, line: lineNo, sample: mask(hit[0]) });
        }
      }
    }
  }

  return findings;
}

function scanFiles(files) {
  const findings = [];
  const KEY_EXT = /\.(pem|key|p12|pfx|cer)$/i;

  for (const file of files) {
    let text;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue; // бинарные и недоступные файлы пропускаем
    }
    if (text.includes('\0')) continue;

    // Публичные сертификаты (*.pem с BEGIN CERTIFICATE) коммитить можно.
    if (KEY_EXT.test(file) && /PRIVATE KEY/.test(text)) {
      findings.push({ name: 'Key/cert file', file, line: 1, sample: 'файл с приватным ключом в индексе' });
      continue;
    }


    text.split(/\r?\n/).forEach((body, idx) => {
      for (const { name, re } of PATTERNS) {
        const hit = body.match(re);
        if (hit && !isPlaceholder(hit[0])) {
          findings.push({ name, file, line: idx + 1, sample: mask(hit[0]) });
        }
      }
    });
  }

  return findings;
}

function main() {
  const all = process.argv.includes('--all');

  let findings;
  try {
    findings = all ? scanFiles(workingTreeFiles()) : scanDiff(stagedDiff());
  } catch (error) {
    console.error(`Не удалось получить diff: ${error.message}`);
    process.exit(2);
  }

  if (findings.length === 0) {
    console.log(`OK: секретов не найдено (${all ? 'рабочее дерево' : 'staged'}).`);
    return;
  }

  console.error(`FAIL: найдено ${findings.length} совпадение(й):`);
  for (const f of findings) {
    console.error(`  - [${f.name}] ${f.file}:${f.line} → ${f.sample}`);
  }
  console.error('\nУбери секрет из файла и перепиши историю, если он уже был закоммичен.');
  process.exit(1);
}

main();