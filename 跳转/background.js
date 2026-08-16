// 记录插件自己创建的标签ID，避免误关
const pluginTabIds = new Set();
// 记录最近插件打开过的url，1.5秒内有效
const recentOpenedUrls = new Map();
const EXPIRE_MS = 1500;

// 定时清理过期url
setInterval(() => {
  const now = Date.now();
  for (const [url, time] of recentOpenedUrls) {
    if (now - time > EXPIRE_MS) recentOpenedUrls.delete(url);
  }
}, 300);

// 监听标签URL变化（从about:blank变成真实网址时触发）
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!changeInfo.url) return;
  // 如果这个url是插件刚打开过的，并且这个标签不是插件创建的 → 关闭它
  if (recentOpenedUrls.has(changeInfo.url) && !pluginTabIds.has(tabId)) {
    chrome.tabs.remove(tabId).catch(() => {});
    recentOpenedUrls.delete(changeInfo.url);
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "openNewTabActive") {
    recentOpenedUrls.set(msg.url, Date.now());
    chrome.tabs.create({
      url: msg.url,
      active: msg.mode === 'foreground'
    }).then(tab => {
      // 标记这个标签是插件创建的，3秒后清除标记
      pluginTabIds.add(tab.id);
      setTimeout(() => pluginTabIds.delete(tab.id), 3000);
    });
  }
  if (msg.action === "setRightClickHref") {
    chrome.contextMenus.removeAll(() => {
      if (msg.href) {
        chrome.contextMenus.create({
          id: "openLink",
          title: "插件强制新标签打开",
          contexts: ["all"],
        });
      }
    });
  }
});