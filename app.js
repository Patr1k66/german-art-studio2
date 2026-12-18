const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const projects = window.GERMAN_ART_PROJECTS;
const titles = [
  'Lexus «Питер»', 'MINI Cooper «Gorillaz»', 'BMW X7 «Морская»', 'Dodge RAM и прицеп «Охота»',
  'Toyota «Игра престолов»', 'Lexus «Фэнтези»', 'BMW X7 «Танки»', 'MINI Cooper «Тор»',
  'KIA «Тигр»', 'Touareg «Ту-154»', 'Роспись внедорожника', 'Toyota «Рыбалка»',
  'Harley-Davidson «Silver»', 'Harley-Davidson «Руны»', 'Honda «Таможня»', 'Honda CBR «Slayer»',
  'Harley-Davidson', 'Harley-Davidson «Пекло»', 'BMW K1300S «Флаг»', 'Пинстрайпинг BMW K1300S',
  'Suzuki «Метаморфоза смерти»', 'Аэрография в интерьере'
];
const selection = [8, 2, 12];
const covers = all('.backdrop img');
const thumbs = all('.thumbs button');
let slide = 0;
function selectSlide(index) {
  slide = (index + selection.length) % selection.length;
  covers.forEach((img, i) => {
    img.classList.toggle('active', i === slide);
    img.setAttribute('aria-hidden', i !== slide);
    thumbs[i].setAttribute('aria-pressed', i === slide);
  });
  $('#feature-name').textContent = titles[selection[slide]];
  $('#current').textContent = String(slide + 1).padStart(2, '0');
  $('.meter').style.setProperty('--progress', (slide + 1) * 100 / covers.length + '%');
}
thumbs.forEach((button, i) => button.onclick = () => selectSlide(i));
$('#prev').onclick = () => selectSlide(slide - 1);
$('#next').onclick = () => selectSlide(slide + 1);
$('.featured').onclick = () => openProject(selection[slide]);
$('#tiger').onclick = () => openProject(8, 2);
$('#map').onclick = () => openSeries('Схема проезда', ['assets/map.jpg']);

function swipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move(dx > 0 ? -1 : 1);
    start = null;
  });
}
swipe($('#home'), delta => selectSlide(slide + delta));
const menu = $('.menu-toggle');
const nav = $('nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
$('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !$('header').contains(event.relatedTarget)) toggleMenu(false);
});

const gallery = $('#gallery');
const more = $('#more');
const order = [2, 12, 8, 21, 1, 0, 20, 7, 13, 9, 5, 14, 4, 16, 11, 6, 18, 3, 10, 15, 17, 19];
const coverPhoto = {2:1, 12:2, 8:1, 21:4, 1:1, 0:4, 20:2, 7:4, 13:1, 9:2, 5:1, 14:2, 16:2, 3:1, 15:3, 17:1};
let filtered = order;
function addWorks() {
  const offset = gallery.childElementCount;
  for (const id of filtered.slice(offset, offset + 5)) {
    const {photos} = projects[id];
    const cover = coverPhoto[id] || 0;
    const card = document.createElement('button');
    card.className = 'work';
    card.setAttribute('aria-haspopup','dialog');
    card.innerHTML = '<span class="frame"><img alt="" loading="lazy"><span class="circle"><svg><use href="#expand"/></svg></span></span><b><span></span><small></small></b>';
    card.querySelector('img').src = photos[cover];
    card.querySelector('b span').textContent = titles[id];
    card.querySelector('small').textContent = photos.length + ' фото';
    card.onclick = () => openProject(id, cover);
    gallery.append(card);
  }
  more.hidden = gallery.childElementCount >= filtered.length;
  if (offset > 0) gallery.children[offset].focus({preventScroll:true});
}
all('[data-filter]').forEach(button => button.onclick = () => {
  const filter = button.dataset.filter;
  filtered = order.filter(id => filter === 'all' || projects[id].category === filter);
  all('[data-filter]').forEach(item => item.setAttribute('aria-pressed', button === item));
  gallery.replaceChildren();
  addWorks();
  if ($('.gallery-head').getBoundingClientRect().top > innerHeight * 0.26) {
    $('#works').scrollIntoView({behavior: 'instant'});
  }
});
more.onclick = addWorks;
addWorks();

const dialog = $('dialog');
let photos, photoIndex;
function openProject(id, index = 0) {
  openSeries(titles[id], projects[id].photos, index);
}
function openSeries(title, series, index = 0) {
  $('#viewer-title').textContent = title;
  photos = series;
  photoIndex = index;
  $('.view-controls').hidden = photos.length === 1;
  updatePhoto(0);
  dialog.showModal();
}
function updatePhoto(delta) {
  photoIndex = (photoIndex + delta + photos.length) % photos.length;
  $('#viewer-image').src = photos[photoIndex];
  $('#viewer-image').alt = $('#viewer-title').textContent;
  $('#position').textContent = (photoIndex + 1) + ' / ' + photos.length;
}
$('#forward').onclick = () => updatePhoto(1);
$('#back').onclick = () => updatePhoto(-1);
$('#close').onclick = () => dialog.close();
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') updatePhoto(1);
  if (event.key === 'ArrowLeft') updatePhoto(-1);
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
swipe($('.stage'), updatePhoto);
