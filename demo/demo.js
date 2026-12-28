'use strict';

const views = [
  ['山谷里，最后一班缆车','橘红山谷'],
  ['慢慢转的风，慢慢走的夏天','风车小镇'],
  ['观星台今夜不打烊','深蓝山顶'],
  ['把海边的风带回家','灯塔海角'],
  ['列车穿过落日的五分钟','晚霞大桥'],
  ['一间雪山脚下的小木屋','雪松谷地'],
  ['去溪边捡秋天的颜色','落叶森林'],
  ['乘一艘橘色的帆船','浅滩港口'],
  ['两岸的山是绿色的屏风','碧水峡谷'],
  ['从山顶到星空只隔一扇窗','暮色山谷'],
  ['粉红色的风吹过麦田','风车小镇'],
  ['雪原上，月亮刚刚升起','冬夜天台'],
  ['浪潮捎来黄昏的信号','暖橙海角'],
  ['去绿野深处的火车','白沙河畔'],
  ['一杯热可可的时间','蓝色山岚'],
  ['山风有它自己的方向','山地草甸'],
  ['山影里的白帆','雪山湖畔'],
  ['水上的晚霞，岸边的松林','粉色湖心']
];
document.querySelector('#view').src = coverURI(-1);
const gallery = document.querySelector('#gallery');
for (const [i, [title, place]] of views.entries()) {
  const card = document.createElement('article');
  card.dataset.videoCard = '';
  card.dataset.videoId = 'landscape-' + i;
  const art = document.createElement('div');
  art.className = 'cover';
  const image = document.createElement('img');
  image.src = coverURI(i);
  image.alt = '';
  const number = document.createElement('span');
  number.textContent = 'No. ' + String(i + 1).padStart(2, '0');
  const heart = document.createElement("button");
  heart.type = "button";
  heart.className = "heart";
  heart.setAttribute("aria-label", "收藏" + title);
  heart.setAttribute("aria-pressed", "false");
  heart.textContent = "♡";
  art.append(image, number, heart);
  const name = document.createElement('h3');
  name.textContent = title;
  const description = document.createElement('p');
  description.textContent = place;
  card.append(art, name, description);
  gallery.appendChild(card);
}

// Apply options to this example only. No access to extension storage.
const room = document.querySelector('#playroom');
const banner = document.querySelector('.hero');
const settings = new EventTarget();
function readSettings() {
  const [n, o, kick] = room.querySelectorAll('input[type=range]');
  const hide = room.querySelector('#hide');
  const labels = room.querySelectorAll('output');
  labels[0].value = n.value === '0' ? '仅施工' : n.value + ' 只';
  labels[1].value = o.value + '%';
  labels[2].value = kick.value + '%';
  settings.preferences = {
    pwFollowerCount: n.valueAsNumber, pwFollowerOpacity: o.valueAsNumber,
    pwImpulse: kick.valueAsNumber, pwFollowCursor: hide.checked
  };
  settings.dispatchEvent(new Event('change'));
}
room.addEventListener('input', readSettings);
readSettings();
room.querySelector('#try').addEventListener('click', () => {
  if (document.getElementById('puffworks-stage')) PuffWorks.run(false);
  PuffWorks.run(false, settings);
});

let restTimer;
function clearRest() {
  clearTimeout(restTimer);
  banner.classList.remove('cursor-rest');
}
banner.addEventListener('pointermove', event => {
  clearRest();
  if (room.open && event.pointerType === 'mouse' && !event.target.closest('button')) {
    restTimer = setTimeout(() => banner.classList.add('cursor-rest'), 1500);
  }
});
banner.addEventListener('pointerleave', clearRest);
room.addEventListener('toggle', clearRest);

const toggle = document.querySelector('#toggle');
const tip = document.querySelector('#tip');
const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
function sync() {
  const active = Boolean(document.getElementById('puffworks-stage'));
  toggle.setAttribute('aria-pressed', String(active));
  toggle.querySelector('span').textContent = active ? '收起云团' : '开始施工';
  if (isTouch) {
    tip.textContent = active ? '等 Dot 搭好首屏，向上轻扫，看看分身怎么画新图。' : '点「开始施工」，等 Dot 搭好首屏后向上轻扫。';
  } else {
    tip.textContent = active ? '底栏可切换模式，点 » 收到右侧。Esc 收队。' : '开工后，移动鼠标试试急停，再向下滚动看看。';
  }
}
if (window.PuffWorks && window.PuffArt && window.createCompanions) {
  toggle.disabled = false;
  toggle.addEventListener('click', () => PuffWorks.run(false, settings));
  new MutationObserver(sync).observe(document.documentElement, { childList: true });
  sync();
  // The offline demo has a tab-only preference, separate from extension settings.
  try {
    if (sessionStorage.getItem('pw-mode-preview-1') === 'on') PuffWorks.run(true, settings);
  } catch { /* The demo still works manually with storage disabled. */ }
} else {
  tip.textContent = '没有加载到动画。请先解压完整项目，保留 demo 和 extension 的相对位置。';
}

document.querySelectorAll('.heart').forEach(button => {
  button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? '♥' : '♡';
    const count = document.querySelectorAll('.heart[aria-pressed="true"]').length;
    document.querySelector('#saved').textContent = count ? '已收藏 ' + count + ' 张' : '';
  });
});

if (window.PuffArt) PuffArt.ready.then(() => {
  const ctx = document.querySelector('#guest').getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  PuffArt.leader(ctx, 260,260,485,0);
});
