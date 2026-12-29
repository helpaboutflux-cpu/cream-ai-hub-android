'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const merge = require('../sync-merge');

test('mergeBookmarks: URL union, newer remote title wins, local order kept', function () {
  const local = [
    { id: 1, title: 'Local', url: 'https://a.example/', folder: '기본', ts: 100 },
    { id: 2, title: 'Only local', url: 'https://b.example/', folder: '기본', ts: 200 }
  ];
  const remote = [
    { id: 9, title: 'Remote newer', url: 'https://a.example/', folder: '폴더', ts: 300 },
    { id: 10, title: 'Only remote', url: 'https://c.example/', folder: '기본', ts: 400 }
  ];
  const out = merge.mergeBookmarks(local, remote);
  assert.equal(out.list.length, 3);
  assert.equal(out.list[0].title, 'Remote newer');
  assert.equal(out.list[0].folder, '폴더');
  assert.equal(out.list[1].url, 'https://b.example/');
  assert.equal(out.list[2].url, 'https://c.example/');
  assert.equal(out.pulled, 2);
});

test('mergeHistory: newest first, dedupes by URL, caps at 500', function () {
  const local = [{ url: 'https://a.example/', title: 'A', time: 100 }];
  const remote = [{ url: 'https://a.example/', title: 'A2', time: 300 }, { url: 'https://b.example/', title: 'B', time: 200 }];
  const out = merge.mergeHistory(local, remote);
  assert.equal(out.list.length, 2);
  assert.equal(out.list[0].url, 'https://a.example/');
  assert.equal(out.list[0].title, 'A2');
  assert.equal(out.list[0].time, 300);
  assert.equal(out.pulled, 1);
  const many = [];
  for (let i = 0; i < 600; i++) many.push({ url: 'https://x' + i + '.example/', title: 'X' + i, time: i });
  const capped = merge.mergeHistory([], many);
  assert.equal(capped.list.length, 500);
  assert.equal(capped.list[0].time, 599);
});

test('mergeBag: id key union, normalizes timestamp/date, newest first, cap', function () {
  const now = 5000;
  const local = [{ id: 100, title: 'Local', url: 'https://l.example/', excerpt: 'l', date: now }];
  const remote = [
    { id: 'm1', type: 'text', content: 'remote text', timestamp: now - 100 },
    { id: 100, title: 'Local updated', url: 'https://l.example/', excerpt: 'l2', timestamp: now + 10 }
  ];
  const out = merge.mergeBag(local, remote);
  assert.equal(out.list.length, 2);
  assert.equal(out.list[0].id, 100);
  assert.equal(out.list[0].title, 'Local updated', '같은 id 는 시각이 더 큰 쪽');
  assert.equal(out.list[0].date, now + 10, 'date 도 채워진다');
  assert.equal(out.list[1].id, 'm1');
  assert.equal(out.list[1].title, 'remote text');
  assert.equal(out.pulled, 1);
  const big = [];
  for (let i = 0; i < 250; i++) big.push({ id: 'b' + i, title: 'B' + i, url: 'https://b' + i + '.example/', timestamp: i });
  assert.equal(merge.mergeBag([], big).list.length, merge.BAG_CAP);
});

test('mergeBag: items without id fall back to type|content key', function () {
  const out = merge.mergeBag(
    [{ type: 'link', content: 'https://same.example/', url: 'https://same.example/', timestamp: 10 }],
    [{ type: 'link', content: 'https://same.example/', url: 'https://same.example/', timestamp: 20 }, { type: 'text', content: 'other', timestamp: 5 }]
  );
  assert.equal(out.list.length, 2);
  assert.equal(out.pulled, 1);
});

test('toCloudSettings: PC fields → mobile v2.5.0 flat creamy:settings row', function () {
  const row = merge.toCloudSettings({ themePreset: 'pink', themeMode: 'light', accent: '', translateTarget: 'ja', adblockEnabled: false, searchEngine: 'naver' }, 'pc_dev', 12345);
  assert.equal(row.theme, 'theme-pink-light');
  assert.equal(row.customAccent, '');
  assert.equal(row.customDark, false);
  assert.equal(row.translateLang, 'ja');
  assert.equal(row.adBlock, false);
  assert.equal(row.updatedAt, 12345);
  assert.equal(row.deviceId, 'pc_dev');
  assert.equal(row.origin, 'creamy-browser-pc');

  const dark = merge.toCloudSettings({ themePreset: 'default', themeMode: 'dark', accent: '', translateTarget: 'ko', adblockEnabled: true }, 'pc_dev', 1);
  assert.equal(dark.theme, 'theme-dark');
  assert.equal(dark.adBlock, true);

  const custom = merge.toCloudSettings({ themePreset: 'pink', themeMode: 'light', accent: '#AABBCC', translateTarget: 'ko', adblockEnabled: true }, 'pc_dev', 1);
  assert.equal(custom.theme, 'theme-custom-light');
  assert.equal(custom.customAccent, '#aabbcc');
  assert.equal(custom.customDark, false);
});

test('fromCloudSettings: mobile v2.5.0 flat row → PC fields, ignores unknown and bad values', function () {
  const a = merge.fromCloudSettings({ theme: 'theme-pink-dark', customAccent: '', customDark: true, translateLang: 'EN', adBlock: false, updatedAt: 1, deviceId: 'mob', unknownKey: 1 });
  assert.equal(a.themePreset, 'pink');
  assert.equal(a.themeMode, 'dark');
  assert.equal(a.accent, '');
  assert.equal(a.translateTarget, 'en');
  assert.equal(a.adblockEnabled, false);
  assert.equal(a.searchEngine, undefined);
  assert.equal(a.unknownKey, undefined);

  const b = merge.fromCloudSettings({ theme: 'theme-custom-light', customAccent: '#112233', customDark: false, translateLang: 'ko', adBlock: true });
  assert.equal(b.themePreset, 'default');
  assert.equal(b.themeMode, 'light');
  assert.equal(b.accent, '#112233');

  const c = merge.fromCloudSettings({ theme: 'theme-custom-dark', customAccent: 'not-a-color' });
  assert.equal(c.accent, '', '색 형식이 아닌 accent 는 버린다');
  assert.equal(merge.cloudSettingsDiffer({ theme: 'theme-dark' }, { theme: 'theme-light' }), true);
  assert.equal(merge.cloudSettingsDiffer({ theme: 'theme-dark', customAccent: '' }, { theme: 'theme-dark', customAccent: '' }), false);
  assert.equal(merge.countSettingsDiff({ themeMode: 'dark', translateTarget: 'ko' }, { themeMode: 'light', translateTarget: 'en' }), 2);
});

test('sanitizeSettingValue: rejects unknown keys and bad types', function () {
  assert.equal(merge.sanitizeSettingValue('adblockEnabled', 'yes'), undefined);
  assert.equal(merge.sanitizeSettingValue('unknown', 'x'), undefined);
  assert.equal(merge.sanitizeSettingValue('translateTarget', 'KO'), 'ko');
  assert.equal(merge.sanitizeSettingValue('accent', 'bad'), '');
  assert.equal(merge.sanitizeSettingsFields({ themeMode: 'light', hacker: 1 }).hacker, undefined);
});

test('decideVault: newer updated wins, same ciphertext is same, both empty is empty', function () {
  const a = { salt: 's', iv: 'i', ct: 'c1', updated: 100 };
  const b = { salt: 's', iv: 'i', ct: 'c2', updated: 200 };
  assert.equal(merge.decideVault(a, b).action, 'pull');
  assert.equal(merge.decideVault(b, a).action, 'push');
  assert.equal(merge.decideVault(a, Object.assign({}, a)).action, 'same');
  assert.equal(merge.decideVault('', null).action, 'empty');
  assert.equal(merge.decideVault('', b).action, 'pull', '빈 로컬은 원격을 지우지 않는다');
  const snap = merge.withVault({ keys: { other: 1 } }, b);
  assert.deepEqual(snap.keys.lemon_pass_vault, b);
  assert.equal(snap.keys.other, 1);
});
