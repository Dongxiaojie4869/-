let observer = null;
let toastEl = null;
let config = {
  enabled: true,
  openMode: 'foreground',
  blacklist: []
};
let isInBlackList = false;

function showToast(text) {
  if (toastEl) {
    clearTimeout(toastEl.timer);
    toastEl.remove();
    toastEl = null;
  }
  toastEl = document.createElement('div');
  toastEl.innerText = text;
  toastEl.style.cssText = `
    position:fixed;bottom:24px;right:24px;padding:8px 14px;
    background:rgba(0,0,0,0.75);color:#fff;font-size:13px;
    border-radius:6px;z-index:9999999;pointer-events:none;
  `;
  document.body.appendChild(toastEl);
  toastEl.timer = setTimeout(() => {
    toastEl?.remove();
    toastEl = null;
  }, 2200);
}

function extractLink(element){
  let el = element;
  let href = null;
  let maxDepth = 15;
  while (el && maxDepth > 0) {
    if (el.tagName === 'A' && el.href) {
      href = el.href;
      break;
    }
    const dataCandidates = ['href','url','link','to','itemLink'];
    for(const key of dataCandidates){
      if(el.dataset && el.dataset[key]){
        href = el.dataset[key];
        break;
      }
    }
    if(href) break;
    if(el.getAttribute){
      const onclickText = el.getAttribute('onclick');
      if(onclickText){
        const match = onclickText.match(/location\s*=\s*['"]([^'"]+)['"]/);
        if(match && match[1]){
          href = match[1];
          break;
        }
      }
    }
    el = el.parentElement;
    maxDepth--;
  }
  if(href){
    const badList = ['#','javascript:void(0)','javascript:;'];
    if(badList.includes(href.trim())) href = null;
  }
  return href;
}

function isBlacklisted(){
  const host = location.hostname;
  return config.blacklist.some(domain => host === domain || host.endsWith('.'+domain));
}

let pendingHref = null;

function handleMouseDown(e) {
  if(!config.enabled || isInBlackList) return;
  if (e.button !== 1) return;
  const tag = e.target.tagName;
  if(['INPUT','TEXTAREA','SELECT'].includes(tag)) return;
  if(window.getSelection().toString().length > 0) return;
  pendingHref = extractLink(e.target);
}

function handleAuxClick(e){
  if(!config.enabled || isInBlackList) return;
  if(e.button !==1) return;
  const href = pendingHref;
  pendingHref = null;
  if(href){
    chrome.runtime.sendMessage({
      action: "openNewTabActive",
      url: href,
      mode: config.openMode
    }).catch(()=>{});
  }else{
    showToast("未识别链接，请使用右键菜单");
  }
}

function bindEvent(){
  document.removeEventListener('mousedown', handleMouseDown, true);
  document.addEventListener('mousedown', handleMouseDown, true);
  document.removeEventListener('auxclick', handleAuxClick, true);
  document.addEventListener('auxclick', handleAuxClick, true);
}

function startObserver(){
  if(observer) observer.disconnect();
  observer = new MutationObserver((mutations)=>{
    for(const m of mutations){
      if(m.removedNodes.length > 0){
        bindEvent();
        break;
      }
    }
  });
  observer.observe(document.body, {
    childList:true,
    subtree:true
  });
}

bindEvent();
startObserver();

chrome.storage.sync.get({
  enabled: true,
  openMode:'foreground',
  blacklist:[]
},(data)=>{
  config.enabled = data.enabled;
  config.openMode = data.openMode;
  config.blacklist = data.blacklist;
  isInBlackList = isBlacklisted();
  if(!config.enabled || isInBlackList){
    document.removeEventListener('mousedown', handleMouseDown, true);
    document.removeEventListener('auxclick', handleAuxClick, true);
    if(observer) observer.disconnect();
  }
});

chrome.storage.onChanged.addListener((changes)=>{
  if (changes.enabled) config.enabled = changes.enabled.newValue;
  if(changes.openMode) config.openMode = changes.openMode.newValue;
  if(changes.blacklist) config.blacklist = changes.blacklist.newValue;
  isInBlackList = isBlacklisted();

  if (!config.enabled || isInBlackList) {
    document.removeEventListener('mousedown', handleMouseDown, true);
    document.removeEventListener('auxclick', handleAuxClick, true);
    if(observer) observer.disconnect();
  }else{
    bindEvent();
    startObserver();
  }
});

document.addEventListener("contextmenu",(e)=>{
  if(!config.enabled || isInBlackList) return;
  const href = extractLink(e.target);
  chrome.runtime.sendMessage({
    action:"setRightClickHref",
    href:href
  }).catch(()=>{});
});

document.addEventListener("contextmenu",(e)=>{
  if(!config.enabled || isInBlackList) return;
  const href = extractLink(e.target);
  chrome.runtime.sendMessage({
    action:"setRightClickHref",
    href:href
  }).catch(()=>{});
});