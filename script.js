/* =====================================================
   script.js  (Ch.9 JS 기본 문법 + Ch.10 DOM + Ch.11 jQuery)
   ===================================================== */

// ---------- 1. 데이터 (Ch.9 배열 + 객체) ----------
// ★ 본인이 좋아하는 앨범으로 바꾸세요
let albums = [
  { id: 1, title: '앨범 이름 1', artist: '아티스트 A', genre: '인디', year: 2021, rating: 5, color: '#e63e6d', fav: false },
  { id: 2, title: '앨범 이름 2', artist: '아티스트 B', genre: '힙합', year: 2019, rating: 4, color: '#2a9d8f', fav: false },
  { id: 3, title: '앨범 이름 3', artist: '아티스트 C', genre: '재즈', year: 2015, rating: 5, color: '#e9a23b', fav: false }
];
let colors = ['#e63e6d', '#2a9d8f', '#e9a23b', '#5b6fd6', '#8d5bd6', '#d65b5b'];
let nextId = 4;            // 새 앨범에 붙일 번호
let currentGenre = '전체';  // 선택된 장르 필터
let currentSort = 'rating'; // 선택된 정렬 기준
let favOnly = false;        // 즐겨찾기만 보기
let todos = [];             // 할 일 목록 (객체 배열)
let nextTodoId = 1;         // 새 할 일에 붙일 번호
let editId = 0;             // 0이면 추가 모드, 0이 아니면 그 id 앨범을 수정 중

// ---------- 2. 도구 함수 ----------
// 사용자가 입력한 글자에 < > 같은 기호가 있어도 태그로 실행되지 않게 바꾼다 (replace + 정규 표현식)
function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 별점 숫자만큼 ★ 을 반복해서 문자열로 만든다 (for 반복문)
function stars(rating) {
  let output = '';
  for (let i = 0; i < 5; i++) {
    if (i < rating) {
      output += '★';
    } else {
      output += '☆';
    }
  }
  return output;
}

// 정렬 기준에 따라 두 앨범의 순서를 바꿔야 하는지 판단 (true 면 바꾼다)
function needSwap(a, b) {
  if (currentSort == 'rating') {
    return a.rating < b.rating;      // 별점 높은 게 앞으로
  } else if (currentSort == 'year') {
    return a.year < b.year;          // 최신 연도가 앞으로
  } else {
    return a.title > b.title;        // 제목 가나다 순
  }
}

// ---------- 3. 앨범 목록 그리기 (Ch.10 innerHTML) ----------
function renderAlbums() {
  // (1) 조건에 맞는 앨범만 골라 새 배열 shown 에 담는다
  let shown = [];
  for (let i = 0; i < albums.length; i++) {
    let a = albums[i];
    if (currentGenre != '전체' && a.genre != currentGenre) {
      continue;                       // 장르가 다르면 건너뜀
    }
    if (favOnly && !a.fav) {
      continue;                       // 즐겨찾기만 볼 때 하트 아닌 건 건너뜀
    }
    shown[shown.length] = a;
  }

  // (2) 버블 정렬: 이웃한 두 개를 비교해 순서가 틀리면 자리를 바꾼다
  for (let i = 0; i < shown.length - 1; i++) {
    for (let j = 0; j < shown.length - 1 - i; j++) {
      if (needSwap(shown[j], shown[j + 1])) {
        let temp = shown[j];
        shown[j] = shown[j + 1];
        shown[j + 1] = temp;
      }
    }
  }

  // (3) 카드 HTML 을 문자열로 이어 붙인 뒤 한 번에 넣는다
  let output = '';
  for (let i = 0; i < shown.length; i++) {
    let a = shown[i];
    let heart = '♡';
    if (a.fav) {
      heart = '♥';
    }
    output += '<article class="album">';
    output += '<div class="cover" style="background-color:' + a.color + '"></div>';
    output += '<h3>' + esc(a.title) + '</h3>';
    output += '<p class="meta">' + esc(a.artist) + ' / ' + a.year + ' / ' + a.genre + '</p>';
    output += '<p class="stars">' + stars(a.rating) + '</p>';
    output += '<p class="actions">';
    output += '<button onclick="toggleFav(' + a.id + ')">' + heart + '</button> ';   // 인라인 이벤트 모델
    output += '<button onclick="startEdit(' + a.id + ')">수정</button> ';
    output += '<button onclick="deleteAlbum(' + a.id + ')">삭제</button>';
    output += '</p>';
    output += '</article>';
  }
  if (output == '') {
    output = '<p>조건에 맞는 앨범이 없어요. 앨범을 추가해 보세요.</p>';
  }
  document.getElementById('albumList').innerHTML = output;
  document.getElementById('count').textContent = shown.length + '개의 앨범';
}

// ---------- 4. 카드 안 버튼 기능 (인라인 이벤트에서 호출) ----------
function toggleFav(id) {
  for (let i = 0; i < albums.length; i++) {
    if (albums[i].id == id) {
      albums[i].fav = !albums[i].fav;   // true ↔ false
    }
  }
  renderAlbums();
}

function deleteAlbum(id) {
  // 지울 앨범만 빼고 새 배열을 만든다
  let rest = [];
  for (let i = 0; i < albums.length; i++) {
    if (albums[i].id != id) {
      rest[rest.length] = albums[i];
    }
  }
  albums = rest;
  $('#albumMsg').attr('class', 'ok').text('앨범을 삭제했어요.');
  renderAlbums();
}

function startEdit(id) {
  for (let i = 0; i < albums.length; i++) {
    if (albums[i].id == id) {
      // jQuery val() 로 폼 칸에 기존 값을 채운다
      $('#aTitle').val(albums[i].title);
      $('#aArtist').val(albums[i].artist);
      $('#aGenre').val(albums[i].genre);
      $('#aYear').val(albums[i].year);
      $('#aRating').val(albums[i].rating);
    }
  }
  editId = id;
  $('#formTitle').text('앨범 수정');
  $('#albumSubmit').val('수정 저장');
  $('#addBox').fadeIn('slow');
  location.href = '#archive';
}

// 장르 칩 클릭: 장르를 바꾸고 칩 색(active 클래스)도 바꾼다
function setGenre(genre, button) {
  currentGenre = genre;
  $('.chip').removeClass('active');
  $(button).addClass('active');
  if (favOnly) {
    $('#favBtn').addClass('active');   // 즐겨찾기 칩은 켜진 상태 유지
  }
  renderAlbums();
}

// ---------- 5. 폼 초기화 ----------
function resetAlbumForm() {
  $('#aTitle').val('');
  $('#aArtist').val('');
  $('#aYear').val('');
  $('#aGenre').val('인디');
  $('#aRating').val('5');
  editId = 0;
  $('#formTitle').text('새 앨범');
  $('#albumSubmit').val('추가하기');
}

// ---------- 6. 페이지가 준비되면 이벤트를 연결 (Ch.11 $(document).ready) ----------
$(document).ready(function () {

  // --- 6-1. 인사말 (Ch.9 if else if + Date) ---
  let hours = new Date().getHours();
  let greeting;
  if (hours < 6) {
    greeting = '늦은 밤이에요. 잔잔한 음악 어때요?';
  } else if (hours < 12) {
    greeting = '좋은 아침이에요. 오늘의 첫 곡은?';
  } else if (hours < 18) {
    greeting = '나른한 오후, 신나는 앨범이 필요해요.';
  } else {
    greeting = '저녁이에요. 하루를 마무리할 앨범을 골라 보세요.';
  }
  $('#greeting').text(greeting);

  // --- 6-2. 시계 (Ch.10 setInterval) ---
  setInterval(function () {
    let now = new Date();
    $('#clock').text('지금 ' + now.getHours() + '시 ' + now.getMinutes() + '분 ' + now.getSeconds() + '초');
  }, 1000);

  // --- 6-3. 다크모드 (Ch.11 addClass / removeClass) ---
  let isDark = false;
  $('#themeBtn').click(function () {
    if (isDark) {
      $('body').removeClass('dark');
      $(this).text('🌙 다크모드');
      isDark = false;
    } else {
      $('body').addClass('dark');
      $(this).text('☀️ 라이트모드');
      isDark = true;
    }
  });

  // --- 6-4. 정렬 select (Ch.10 고전 이벤트 모델 + this) ---
  document.getElementById('sort').onchange = function () {
    currentSort = this.value;
    renderAlbums();
  };

  // --- 6-5. 즐겨찾기만 보기 ---
  $('#favBtn').click(function () {
    if (favOnly) {
      favOnly = false;
      $(this).removeClass('active');
    } else {
      favOnly = true;
      $(this).addClass('active');
    }
    renderAlbums();
  });

  // --- 6-6. 앨범 추가 폼 열고 닫기 (Ch.11 fadeToggle) ---
  $('#addToggle').click(function () {
    resetAlbumForm();
    $('#albumMsg').text('');
    $('#addBox').fadeToggle('slow');
  });
  $('#albumCancel').click(function () {
    resetAlbumForm();
    $('#addBox').fadeOut('slow');
  });

  // --- 6-7. 앨범 추가 / 수정 (Ch.11 submit + preventDefault 로 유효성 검사) ---
  $('#albumForm').submit(function (event) {
    event.preventDefault();                       // 페이지가 새로고침되지 않게 기본 이벤트 제거
    let title = $('#aTitle').val();
    let artist = $('#aArtist').val();
    let genre = $('#aGenre').val();
    let year = $('#aYear').val();
    let rating = $('#aRating').val();

    if (title == '' || artist == '') {
      $('#albumMsg').attr('class', 'error').text('앨범명과 아티스트를 입력해 주세요.');
    } else if (year < 1900 || year > 2100 || year == '') {
      $('#albumMsg').attr('class', 'error').text('발매 연도는 1900~2100 사이로 입력해 주세요.');
    } else if (editId == 0) {
      // 추가: 배열의 맨 뒤 칸에 새 객체를 넣는다
      albums[albums.length] = {
        id: nextId, title: title, artist: artist, genre: genre,
        year: year, rating: rating, color: colors[nextId % colors.length], fav: false
      };
      nextId++;
      resetAlbumForm();
      $('#albumMsg').attr('class', 'ok').text('앨범을 추가했어요.');
      renderAlbums();
    } else {
      // 수정: 같은 id 의 객체 속성을 새 값으로 바꾼다
      for (let i = 0; i < albums.length; i++) {
        if (albums[i].id == editId) {
          albums[i].title = title;
          albums[i].artist = artist;
          albums[i].genre = genre;
          albums[i].year = year;
          albums[i].rating = rating;
        }
      }
      resetAlbumForm();
      $('#albumMsg').attr('class', 'ok').text('앨범을 수정했어요.');
      renderAlbums();
    }
  });

  // --- 6-9. 게임 1: 숫자 맞히기 ---
  // 난수 대신 현재 시각(밀리초)을 50으로 나눈 나머지를 사용: 0~49 → +1 하면 1~50
  let answer = new Date().getTime() % 50 + 1;
  let tries = 0;
  let best = 0;

  document.getElementById('guessBtn').onclick = function () {
    let guess = $('#guessInput').val();
    if (guess == '' || guess < 1 || guess > 50) {
      $('#guessMsg').text('1~50 사이 숫자를 입력하세요.');
      return;
    }
    tries++;
    if (guess == answer) {
      $('#guessMsg').text('정답! ' + tries + '번 만에 맞혔어요.');
      if (best == 0 || tries < best) {
        best = tries;
        $('#guessBest').text(best);
      }
    } else if (guess < answer) {
      $('#guessMsg').text(guess + '보다 커요. (' + tries + '번째)');
    } else {
      $('#guessMsg').text(guess + '보다 작아요. (' + tries + '번째)');
    }
  };
  document.getElementById('guessReset').onclick = function () {
    answer = new Date().getTime() % 50 + 1;
    tries = 0;
    $('#guessInput').val('');
    $('#guessMsg').text('새 게임! 1~50 사이 숫자를 맞혀 보세요.');
  };

  // --- 6-10. 할 일 적기 (Ch.11 submit + preventDefault 로 유효성 검사) ---
  $('#todoForm').submit(function (event) {
    event.preventDefault();
    let title = $('#todoTitle').val();
    let memo = $('#todoMemo').val();
    if (title == '') {
      $('#todoMsg').attr('class', 'error').text('제목을 입력해 주세요.');
    } else {
      // 배열의 맨 뒤 칸에 새 객체를 넣는다 (시각은 Date 객체로 기록)
      let now = new Date();
      let min = now.getMinutes();
      if (min < 10) {
        min = '0' + min;                // 5분 → 05분 처럼 두 자리로 맞춘다
      }
      todos[todos.length] = {
        id: nextTodoId,
        title: title,
        memo: memo,
        time: (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' + now.getHours() + ':' + min
      };
      nextTodoId++;
      $('#todoTitle').val('');
      $('#todoMemo').val('');
      $('#todoMsg').attr('class', 'ok').text('할 일을 추가했어요. 아래 "할 일 보기"에서 확인하세요.');
      renderTodos();
    }
  });

  // --- 6-11. 첫 화면 그리기 ---
  renderAlbums();
  renderTodos();
});

// ---------- 7. 게임 2: 가위바위보 (인라인 이벤트에서 호출하므로 ready 밖에 선언) ----------
let winCnt = 0;
let drawCnt = 0;
let loseCnt = 0;

function playRps(me) {
  let choices = ['가위', '바위', '보'];
  let com = choices[new Date().getTime() % 3];   // 시각을 3으로 나눈 나머지(0,1,2)로 컴퓨터 선택
  let result;
  if (me == com) {
    result = '비겼어요';
    drawCnt++;
  } else if ((me == '가위' && com == '보') || (me == '바위' && com == '가위') || (me == '보' && com == '바위')) {
    result = '이겼어요!';
    winCnt++;
  } else {
    result = '졌어요...';
    loseCnt++;
  }
  $('#rpsMsg').text('나: ' + me + ' / 컴퓨터: ' + com + ' → ' + result);
  $('#winCnt').text(winCnt);
  $('#drawCnt').text(drawCnt);
  $('#loseCnt').text(loseCnt);
}

// ---------- 8. 할 일 목록 (적은 내용을 "할 일 보기"에 그리기) ----------
function renderTodos() {
  let output = '';
  // 최근에 적은 것이 위로 오도록 뒤에서부터 반복
  for (let i = todos.length - 1; i >= 0; i--) {
    let t = todos[i];
    output += '<article class="todo">';
    output += '<h3>' + esc(t.title) + '</h3>';
    if (t.memo != '') {
      output += '<p>' + esc(t.memo) + '</p>';
    }
    output += '<p>' + t.time + ' <button onclick="deleteTodo(' + t.id + ')">삭제</button></p>';
    output += '</article>';
  }
  if (output == '') {
    output = '<p>아직 적은 할 일이 없어요. 위에서 할 일을 적어 보세요.</p>';
  }
  document.getElementById('todoList').innerHTML = output;
  document.getElementById('todoCount').textContent = '할 일 ' + todos.length + '개';
}

function deleteTodo(id) {
  let rest = [];
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].id != id) {
      rest[rest.length] = todos[i];
    }
  }
  todos = rest;
  renderTodos();
}