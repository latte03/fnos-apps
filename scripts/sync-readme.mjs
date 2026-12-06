#!/usr/bin/env node
/**
 * 按 fnpack.json 里的最新版本，更新 README 中手写的版本号：
 *
 *   - 根目录 README.md「收录应用」表格的「版本」列
 *   - apps/<appname>/README.md 开头的「当前版本」行
 *   - apps/<appname>/README.md 里指向上一个版本 Release 页的链接
 *
 * 指向特定版本文档的链接（/blob/<tag>/...）不自动改：新版本里未必还有同一路径的文件。
 * 详情页里的功能描述也仍由人工维护。
 *
 * 用法：
 *   node scripts/sync-readme.mjs
 *   node scripts/sync-readme.mjs --dry-run
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { githubAssetInfo } from './lib/upstream.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_FILE = path.join(ROOT, 'fnpack.json');
const ROOT_README = path.join(ROOT, 'README.md');

const dryRun = process.argv.includes('--dry-run');

// 「| 应用 | `appname` | 架构 | 版本 | 上游 |」
const TABLE_ROW_RE = /^(\| [^|]+ \| `)([^`]+)(` \| [^|]+ \| )([^|]+?)( \| .+ \|)$/;
// 「> 当前版本：`x.y.z`」，后面可以带说明文字
const VERSION_LINE_RE = /^(> 当前版本：`)([^`]+)(`)/m;

function releaseTime(release) {
  const time = Date.parse(release?.updated_at || '');
  return Number.isFinite(time) ? time : 0;
}

// 与各 sync-*.mjs 一致：发布时间最新的版本排在最前
function latestVersion(app) {
  const entries = Object.entries(app.releases || {});
  let latest = entries[0];
  for (const entry of entries) {
    if (releaseTime(entry[1]) > releaseTime(latest[1])) latest = entry;
  }
  return latest ? latest[0] : '';
}

function releaseTag(app, version) {
  const packages = Object.values(app.releases?.[version]?.packages || {});
  for (const pkg of packages) {
    const info = githubAssetInfo(pkg?.download_url);
    if (info) return info.tag;
  }
  return '';
}

// 旧版本已从清单移除时查不到 tag，按最新版本的写法推断（例如是否带 v 前缀）
function tagFor(app, version, latest, latestTag) {
  const known = releaseTag(app, version);
  if (known) return known;
  if (latestTag && latestTag.endsWith(latest)) {
    return latestTag.slice(0, latestTag.length - latest.length) + version;
  }
  return '';
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function syncRootReadme(text, apps) {
  const notes = [];
  const lines = text.split('\n').map((line) => {
    const match = TABLE_ROW_RE.exec(line);
    if (!match || !apps[match[2]]) return line;
    const latest = latestVersion(apps[match[2]]);
    if (!latest || latest === match[4]) return line;
    notes.push(`${match[2]} ${match[4]} → ${latest}`);
    return match[1] + match[2] + match[3] + latest + match[5];
  });
  if (notes.length > 0) console.log(`README.md：表格版本 ${notes.join('，')}`);
  return lines.join('\n');
}

async function syncAppReadme(appKey, app, latest) {
  if (typeof app.readme_url !== 'string' || !app.readme_url.startsWith('./')) return;
  const file = path.join(ROOT, app.readme_url);

  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch {
    console.warn(`  ${appKey}: 找不到 ${app.readme_url}，跳过详情页`);
    return;
  }

  const match = VERSION_LINE_RE.exec(text);
  if (!match) return;
  const current = match[2];
  if (current === latest) return;

  let next = text.replace(VERSION_LINE_RE, `$1${latest}$3`);
  let links = 0;

  const newTag = releaseTag(app, latest);
  const oldTag = tagFor(app, current, latest, newTag);
  if (oldTag && newTag && oldTag !== newTag) {
    // 有些旧链接的 tag 没带前缀（deskicons 后来改过 tag 命名），一并匹配
    const oldTags = [...new Set([oldTag, oldTag.endsWith(current) ? current : ''])].filter(Boolean);
    const tagPattern = oldTags.map(escapeRegExp).join('|');
    const releaseLink = new RegExp(
      `(\\[)([^\\]]*)(\\]\\(https://github\\.com/[^/\\s)]+/[^/\\s)]+/releases/tag/)(?:${tagPattern})(\\))`,
      'g',
    );
    next = next.replace(releaseLink, (whole, open, label, middle, close) => {
      links += 1;
      return open + label.split(current).join(latest) + middle + newTag + close;
    });
  }

  const linksKnown = Boolean(oldTag && newTag && oldTag !== newTag);
  console.log(
    `${app.readme_url}: 当前版本 ${current} → ${latest}` +
      (linksKnown ? `；Release 链接 ${links} 处` : ''),
  );
  return { file, text: next };
}

async function main() {
  const apps = JSON.parse(await readFile(SOURCE_FILE, 'utf8')).apps;

  const rootBefore = await readFile(ROOT_README, 'utf8');
  const rootAfter = syncRootReadme(rootBefore, apps);

  const appFiles = [];
  for (const [appKey, app] of Object.entries(apps)) {
    const latest = latestVersion(app);
    if (!latest) continue;
    const result = await syncAppReadme(appKey, app, latest);
    if (result) appFiles.push(result);
  }

  if (rootAfter === rootBefore && appFiles.length === 0) {
    console.log('README 已是最新');
    return;
  }
  if (dryRun) {
    console.log('[dry-run] 未写入文件');
    return;
  }

  if (rootAfter !== rootBefore) await writeFile(ROOT_README, rootAfter, 'utf8');
  for (const { file, text } of appFiles) await writeFile(file, text, 'utf8');
}

main().catch((error) => {
  console.error(`同步失败：${error.message}`);
  process.exit(1);
});
