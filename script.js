// ===== 0. 공통: localStorage 안전하게 읽고 쓰기 =====
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (e) { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

// ===== 1. 다크모드 =====
const themeBtn = document.getElementById('themeBtn');
function applyTheme(dark) {
  document.body.classList.toggle('dark', dark);   // body 에 dark 클래스를 붙였다 뗐다
  themeBtn.textContent = dark ? '☀️' : '🌙';
  save('dark', dark);
}
themeBtn.addEventListener('click', () => applyTheme(!document.body.classList.contains('dark')));
applyTheme(load('dark', false));

// ===== 2. 레코드 회전 =====
document.getElementById('record').addEventListener('click', e => e.currentTarget.classList.toggle('playing'));

// ===== 3. 앨범 아카이브 =====
// ★ 이 배열을 본인이 좋아하는 앨범으로 바꾸세요 (color 는 카드 상단 색)
const albums = [
  { id: 1, title: '앨범 이름 1', artist: '아티스트 A', genre: '인디', year: 2021, rating: 5, color: '#e63e6d' },
  { id: 2, title: '앨범 이름 2', artist: '아티스트 B', genre: '힙합', year: 2019, rating: 4, color: '#2a9d8f' },
  { id: 3, title: '앨범 이름 3', artist: '아티스트 C', genre: '재즈', year: 2015, rating: 5, color: '#e9a23b' },
  { id: 4, title: '앨범 이름 4', artist: '아티스트 D', genre: '인디', year: 2023, rating: 3, color: '#5b6fd6' },
  { id: 5, title: '앨범 이름 5', artist: '아티스트 E', genre: '힙합', year: 2022, rating: 4, color: '#8d5bd6' },
  { id: 6, title: '앨범 이름 6', artist: '아티스트 F', genre: '재즈', year: 2008, rating: 4, color: '#d65b5b' }
];

const state = { genre: 'all', keyword: '', favOnly: false, sort: 'rating', favs: load('favs', []) };
const listEl = document.getElementById('albumList');

function render() {
  // filter → sort 순서로 데이터를 가공한 뒤 화면을 다시 그림
  let result = albums.filter(a =>
    (state.genre === 'all' || a.genre === state.genre) &&
    (a.title + a.artist).toLowerCase().includes(state.keyword) &&
    (!state.favOnly || state.favs.includes(a.id))
  );
  result.sort((a, b) =>
    state.sort === 'title' ? a.title.localeCompare(b.title, 'ko') : b[state.sort] - a[state.sort]
  );

  document.getElementById('count').textContent = `${result.length}개의 앨범`;
  listEl.innerHTML = '';
  if (result.length === 0) {
    listEl.innerHTML = '<p class="empty">조건에 맞는 앨범이 없어요. 필터를 바꿔 보세요.</p>';
    return;
  }
  result.forEach(a => {
    const on = state.favs.includes(a.id);
    const card = document.createElement('article');
    card.className = 'album';
    card.innerHTML = `
      <div class="cover" style="background:${a.color}"></div>
      <h3>${a.title}</h3>
      <span class="meta">${a.artist} · ${a.year} · ${a.genre}</span>
      <div class="row">
        <span>${'★'.repeat(a.rating)}${'☆'.repeat(5 - a.rating)}</span>
        <button class="heart ${on ? 'on' : ''}" data-id="${a.id}" aria-label="즐겨찾기">${on ? '♥' : '♡'}</button>
      </div>`;
    listEl.appendChild(card);
  });
}

// 이벤트 위임: 하트 버튼은 render 때마다 새로 생기므로 부모(listEl)에서 한 번만 감시
listEl.addEventListener('click', e => {
  const btn = e.target.closest('.heart');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  state.favs = state.favs.includes(id) ? state.favs.filter(f => f !== id) : [...state.favs, id];
  save('favs', state.favs);
  render();
});
document.getElementById('search').addEventListener('input', e => { state.keyword = e.target.value.trim().toLowerCase(); render(); });
document.getElementById('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
document.getElementById('favOnly').addEventListener('change', e => { state.favOnly = e.target.checked; render(); });
document.getElementById('filters').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  state.genre = chip.dataset.genre;
  render();
});
render();

// ===== 4. 게임 1: 숫자 맞히기 =====
let answer, tries;
const guessMsg = document.getElementById('guessMsg');
const guessInput = document.getElementById('guessInput');
const guessBest = document.getElementById('guessBest');

function startGuess() {
  answer = Math.floor(Math.random() * 50) + 1;
  tries = 0;
  guessMsg.textContent = '1~50 사이 숫자를 맞혀 보세요.';
  guessInput.value = '';
  guessBest.textContent = load('guessBest', '-');
}
document.getElementById('guessBtn').addEventListener('click', () => {
  const n = Number(guessInput.value);
  if (!Number.isInteger(n) || n < 1 || n > 50) { guessMsg.textContent = '1~50 사이 정수를 입력하세요.'; return; }
  tries++;
  if (n === answer) {
    guessMsg.textContent = `정답! ${tries}번 만에 맞혔어요.`;
    const best = load('guessBest', null);
    if (best === null || tries < best) { save('guessBest', tries); guessBest.textContent = tries; }
  } else {
    guessMsg.textContent = n < answer ? `${n}보다 커요 (${tries}번째)` : `${n}보다 작아요 (${tries}번째)`;
  }
});
document.getElementById('guessReset').addEventListener('click', startGuess);
startGuess();

// ===== 5. 게임 2: 카드 짝 맞추기 =====
const icons = ['🎸', '🥁', '🎹', '🎷', '🎻', '🎤', '🎧', '📻'];
const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
let first = null, lock = false, moves = 0, matched = 0;

function startMemory() {
  // 아이콘 8개를 2장씩 복사한 뒤 무작위로 섞음
  const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  board.innerHTML = '';
  deck.forEach(icon => {
    const c = document.createElement('button');
    c.className = 'card';
    c.type = 'button';
    c.textContent = icon;
    board.appendChild(c);
  });
  first = null; lock = false; moves = 0; matched = 0;
  movesEl.textContent = 0;
  document.getElementById('memBest').textContent = load('memBest', '-');
}
board.addEventListener('click', e => {
  const card = e.target.closest('.card');
  if (!card || lock || card === first || card.classList.contains('done')) return;
  card.classList.add('open');
  if (!first) { first = card; return; }       // 첫 번째 카드 선택
  moves++; movesEl.textContent = moves;       // 두 번째 카드: 이동 1회
  if (first.textContent === card.textContent) {
    first.classList.add('done'); card.classList.add('done');
    first = null; matched++;
    if (matched === icons.length) {
      const best = load('memBest', null);
      if (best === null || moves < best) { save('memBest', moves); document.getElementById('memBest').textContent = moves; }
    }
  } else {
    lock = true;                              // 틀리면 잠깐 보여준 뒤 다시 뒤집기
    setTimeout(() => { first.classList.remove('open'); card.classList.remove('open'); first = null; lock = false; }, 700);
  }
});
document.getElementById('memReset').addEventListener('click', startMemory);
startMemory();

// ===== 6. 문의 폼 검증 =====
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();                         // 서버가 없으므로 페이지 이동을 막고 JS 로 처리
  const name = document.getElementById('name').value.trim();
  const mail = document.getElementById('mail').value.trim();
  const msg = document.getElementById('msg').value.trim();
  const out = document.getElementById('formMsg');
  const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);   // 정규식으로 이메일 형식 검사

  if (!name) { out.className = 'error'; out.textContent = '이름을 입력해 주세요.'; }
  else if (!mailOk) { out.className = 'error'; out.textContent = '이메일 형식이 올바르지 않아요. 예: name@mail.com'; }
  else if (msg.length < 5) { out.className = 'error'; out.textContent = '내용을 5자 이상 입력해 주세요.'; }
  else { out.className = 'ok'; out.textContent = `${name}님, 메시지가 접수됐어요.`; e.target.reset(); }
});