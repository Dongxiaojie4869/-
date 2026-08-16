const enableToggle = document.getElementById('enableToggle');
const openModeSelect = document.getElementById('openMode');
const blacklistTextarea = document.getElementById('blacklist');
const saveBtn = document.getElementById('saveBtn');
const savedTip = document.getElementById('savedTip');

function loadSettings() {
  chrome.storage.sync.get({
    enabled: true,
    openMode: 'foreground',
    blacklist: []
  }, (data) => {
    renderToggle(data.enabled);
    openModeSelect.value = data.openMode;
    blacklistTextarea.value = (data.blacklist || []).join('\n');
  });
}

function renderToggle(enabled) {
  if (enabled) {
    enableToggle.classList.add('active');
  } else {
    enableToggle.classList.remove('active');
  }
}

enableToggle.addEventListener('click', () => {
  chrome.storage.sync.get({ enabled: true }, (data) => {
    const newEnabled = !data.enabled;
    chrome.storage.sync.set({ enabled: newEnabled }, () => {
      renderToggle(newEnabled);
      showSavedTip();
    });
  });
});

saveBtn.addEventListener('click', () => {
  const openMode = openModeSelect.value;
  const blacklist = blacklistTextarea.value
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  chrome.storage.sync.set({
    openMode,
    blacklist
  }, () => {
    showSavedTip();
  });
});

function showSavedTip() {
  savedTip.classList.add('show');
  setTimeout(() => {
    savedTip.classList.remove('show');
  }, 1200);
}

loadSettings();