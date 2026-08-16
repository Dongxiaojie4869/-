chrome.storage.sync.get(['openMode','blacklist'],(data)=>{
  document.getElementById('openMode').value = data.openMode || 'foreground';
  document.getElementById('blacklist').value = (data.blacklist || []).join('\n');
});

document.getElementById('saveBtn').addEventListener('click',()=>{
  const openMode = document.getElementById('openMode').value;
  const blacklist = document.getElementById('blacklist').value
    .split('\n').map(s=>s.trim()).filter(Boolean);
  chrome.storage.sync.set({openMode,blacklist},()=>{
    const tip = document.getElementById('savedTip');
    tip.style.display='block';
    setTimeout(()=>tip.style.display='none',1500);
  });
});