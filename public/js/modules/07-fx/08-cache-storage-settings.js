function xmusicCacheStorageNode(id) {
  return document.getElementById(id);
}

function formatXMusicCacheBytes(value) {
  var bytes = Math.max(0, Number(value) || 0);
  if (bytes < 1024) return bytes + ' B';
  var units = ['KB', 'MB', 'GB', 'TB'];
  var index = -1;
  do {
    bytes /= 1024;
    index += 1;
  } while (bytes >= 1024 && index < units.length - 1);
  return (bytes >= 100 || index === 0 ? bytes.toFixed(0) : bytes.toFixed(1)) + ' ' + units[index];
}

function setXMusicCacheStorageText(id, value) {
  var node = xmusicCacheStorageNode(id);
  if (node) node.textContent = value == null || value === '' ? '—' : String(value);
}

function applyXMusicCacheSettings(snapshot) {
  if (!snapshot || !snapshot.ok) {
    setXMusicCacheStorageText('cache-storage-total', '读取失败');
    setXMusicCacheStorageText('cache-storage-note', snapshot && snapshot.error ? ('缓存设置不可用：' + snapshot.error) : '缓存设置不可用');
    return;
  }
  var settings = snapshot.settings || {};
  var usage = snapshot.usage || {};
  setXMusicCacheStorageText('cache-storage-root', settings.rootPath);
  setXMusicCacheStorageText('cache-storage-total', '已占用 ' + formatXMusicCacheBytes(usage.totalManagedBytes));
  setXMusicCacheStorageText('cache-storage-lyrics-path', settings.lyricsPath);
  setXMusicCacheStorageText('cache-storage-lyrics-size', formatXMusicCacheBytes(usage.lyricsBytes));
  setXMusicCacheStorageText('cache-storage-chromium-path', settings.activeChromiumPath || settings.chromiumPath);
  setXMusicCacheStorageText('cache-storage-chromium-size', formatXMusicCacheBytes(usage.chromiumBytes));
  setXMusicCacheStorageText('cache-storage-beatmaps-path', settings.activeBeatmapsPath || settings.beatmapsPath);
  setXMusicCacheStorageText('cache-storage-beatmaps-size', formatXMusicCacheBytes(usage.beatmapsBytes));
  setXMusicCacheStorageText('cache-storage-wallpaper-path', settings.activeWallpaperEnginePath || settings.wallpaperEnginePath);
  setXMusicCacheStorageText('cache-storage-wallpaper-size', formatXMusicCacheBytes(usage.wallpaperEngineBytes));
  setXMusicCacheStorageText('cache-storage-userdata-path', settings.userDataPath || '系统安全数据目录');
  setXMusicCacheStorageText('cache-storage-userdata-size', formatXMusicCacheBytes(usage.userDataBytes));
  var restartButton = xmusicCacheStorageNode('cache-storage-restart');
  if (restartButton) restartButton.hidden = !settings.restartRequired;
  setXMusicCacheStorageText(
    'cache-storage-note',
    settings.restartRequired
      ? '歌词缓存已切换；封面、网络、音频分片、节奏分析与 WE 静音场景将在重启后改用新目录。'
      : '歌词缓存立即生效；封面、网络、音频分片、节奏分析与 WE 静音场景已使用此目录。'
  );
}

function refreshXMusicCacheSettings() {
  if (!window.desktopWindow || typeof window.desktopWindow.getCacheSettings !== 'function') {
    applyXMusicCacheSettings({ ok: false, error: '仅桌面版支持本地缓存路径设置' });
    return Promise.resolve();
  }
  setXMusicCacheStorageText('cache-storage-total', '正在统计...');
  return window.desktopWindow.getCacheSettings().then(applyXMusicCacheSettings).catch(function (error) {
    applyXMusicCacheSettings({ ok: false, error: error && error.message || '读取失败' });
  });
}

function chooseXMusicCacheRoot() {
  if (!window.desktopWindow || typeof window.desktopWindow.chooseCacheDirectory !== 'function') return;
  window.desktopWindow.chooseCacheDirectory().then(function (choice) {
    if (!choice || !choice.ok || choice.canceled || !choice.rootPath) return;
    return window.desktopWindow.setCacheSettings({ rootPath: choice.rootPath });
  }).then(function (snapshot) {
    if (snapshot) applyXMusicCacheSettings(snapshot);
  }).catch(function (error) {
    applyXMusicCacheSettings({ ok: false, error: error && error.message || '保存失败' });
  });
}

function restartXMusicForCachePath() {
  if (!window.desktopWindow || typeof window.desktopWindow.restartApp !== 'function') return;
  window.desktopWindow.restartApp();
}

setTimeout(refreshXMusicCacheSettings, 450);
