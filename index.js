const archiveData = [
  {
    id: 1,
    category: "개발",
    title: "GitHub Pages 배포 체크리스트",
    summary: "저장소 이름과 커밋 이력을 깔끔하게 관리하는 방법",
    detail: "본인ID.github.io 저장소를 생성한 뒤 index.html이 루트에 위치하도록 푸시하면 정적 사이트를 바로 호스팅할 수 있습니다."
  },
  {
    id: 2,
    category: "개발",
    title: "DOM 이벤트 위임과 상태 관리",
    summary: "상태 변수(selectedCategory, searchQuery)로 화면을 다시 그리는 구조",
    detail: "데이터 배열을 기준으로 filter를 적용한 뒤 DOM을 렌더링하면 카테고리 버튼과 검색창을 동시에 자연스럽게 연동할 수 있습니다."
  },
  {
    id: 3,
    category: "스포츠",
    title: "경기 분석 & 하이라이트 기록",
    summary: "인상 깊었던 장면과 전술 포인트를 정리하는 공간",
    detail: "자신만의 기준과 기록 항목을 만들어 두면 발표 시연할 때 실제 데이터처럼 활용하기 좋습니다."
  },
  {
    id: 4,
    category: "게임",
    title: "빌드 & 세팅 노트",
    summary: "세팅 조합과 핵심 팁을 한눈에 모아보는 카드",
    detail: "카드를 클릭하면 모달 창이 열리도록 구성해 목록 화면은 간결하게 유지하면서 상세 설명을 보여줍니다."
  }
];

const STORAGE_KEYS = {
  NOTES: "my_hub_notes_v1",
  THEME: "my_hub_theme_v1"
};

let selectedCategory = "전체";
let searchQuery = "";
let notes = loadNotes();

// DOM 요소 참조
const itemListEl = document.getElementById("itemList");
const categoryButtonsEl = document.getElementById("categoryButtons");
const searchInputEl = document.getElementById("searchInput");
const statusTextEl = document.getElementById("statusText");

const noteFormEl = document.getElementById("noteForm");
const noteInputEl = document.getElementById("noteInput");
const noteListEl = document.getElementById("noteList");
const clearNotesBtnEl = document.getElementById("clearNotesBtn");

const themeToggleEl = document.getElementById("themeToggle");

const modalBackdropEl = document.getElementById("modalBackdrop");
const closeModalBtnEl = document.getElementById("closeModalBtn");
const modalCategoryEl = document.getElementById("modalCategory");
const modalTitleEl = document.getElementById("modalTitle");
const modalSummaryEl = document.getElementById("modalSummary");
const modalDetailEl = document.getElementById("modalDetail");

// 초기화
initTheme();
renderArchive();
renderNotes();

// 1. 카테고리 & 검색 필터링
categoryButtonsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;

  selectedCategory = btn.dataset.category;
  document.querySelectorAll("#categoryButtons .chip").forEach((chip) => {
    chip.classList.toggle("active", chip === btn);
  });
  renderArchive();
});

searchInputEl.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderArchive();
});

function renderArchive() {
  const filtered = archiveData.filter((item) => {
    const matchCategory = selectedCategory === "전체" || item.category === selectedCategory;
    const targetText = `${item.title} ${item.summary} ${item.detail}`.toLowerCase();
    const matchQuery = targetText.includes(searchQuery);
    return matchCategory && matchQuery;
  });

  statusTextEl.textContent = `총 ${filtered.length}개 항목 표시 중 (선택: ${selectedCategory})`;

  if (filtered.length === 0) {
    itemListEl.innerHTML = `<p class="empty-msg">조건에 맞는 항목이 없습니다.</p>`;
    return;
  }

  itemListEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="card item-card" data-id="${item.id}">
        <span class="badge">${item.category}</span>
        <h3>${item.title}</h3>
        <p>${item.summary}</p>
      </article>
    `
    )
    .join("");
}

// 2. 카드 클릭 -> 상세 모달 열기/닫기
itemListEl.addEventListener("click", (e) => {
  const card = e.target.closest(".item-card");
  if (!card) return;

  const targetId = Number(card.dataset.id);
  const item = archiveData.find((entry) => entry.id === targetId);
  if (!item) return;

  modalCategoryEl.textContent = item.category;
  modalTitleEl.textContent = item.title;
  modalSummaryEl.textContent = item.summary;
  modalDetailEl.textContent = item.detail;
  modalBackdropEl.classList.remove("hidden");
});

function closeModal() {
  modalBackdropEl.classList.add("hidden");
}

closeModalBtnEl.addEventListener("click", closeModal);
modalBackdropEl.addEventListener("click", (e) => {
  if (e.target === modalBackdropEl) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalBackdropEl.classList.contains("hidden")) {
    closeModal();
  }
});

// 3. localStorage 기반 메모장
function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTES);
    return raw ? JSON.parse(raw) : ["발표 시연 순서 정리하기", "GitHub 커밋 메시지 깔끔하게 남기기"];
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
}

function renderNotes() {
  if (notes.length === 0) {
    noteListEl.innerHTML = `<li class="empty-msg">저장된 메모가 없습니다. 위 입력창에 새 메모를 추가해 보세요.</li>`;
    return;
  }

  noteListEl.innerHTML = notes
    .map(
      (text, idx) => `
      <li class="note-item">
        <span>${escapeHtml(text)}</span>
        <button type="button" class="note-delete" data-index="${idx}">삭제</button>
      </li>
    `
    )
    .join("");
}

noteFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = noteInputEl.value.trim();
  if (!value) return;

  notes.unshift(value);
  saveNotes();
  renderNotes();
  noteInputEl.value = "";
  noteInputEl.focus();
});

noteListEl.addEventListener("click", (e) => {
  const delBtn = e.target.closest(".note-delete");
  if (!delBtn) return;

  const idx = Number(delBtn.dataset.index);
  notes.splice(idx, 1);
  saveNotes();
  renderNotes();
});

clearNotesBtnEl.addEventListener("click", () => {
  notes = [];
  saveNotes();
  renderNotes();
});

// 4. 다크/라이트 모드 저장
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  const isDark = savedTheme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggleEl.textContent = isDark ? "라이트 모드" : "다크 모드";
}

themeToggleEl.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEYS.THEME, isDark ? "dark" : "light");
  themeToggleEl.textContent = isDark ? "라이트 모드" : "다크 모드";
});

// XSS 방지용 간단한 이스케이프 함수
function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}