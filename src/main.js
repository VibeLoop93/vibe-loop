// main.js (전체 교체)
/**
 * Vibe-Loop MVP - Creator BGM Library
 * - manifest.json 기반 트랙 렌더
 * - Genre/Mood/Search 필터
 * - Floating audio player (seek/volume/mute/repeat)
 * - ✅ Like 기능: 트랙별 count + 내 like 토글 + localStorage
 * - ✅ Custom Pick: 장르+무드 선택 시 오디오 없는 가상 카드(절대 안 사라짐)
 * - ✅ Genre 버튼: manifest(tracks.genre) 기반 자동 생성 (하드코딩 금지)
 */

const DEFAULT_PAGE_TITLE = 'Vibe-Loop | Creator BGM Library';

// ---------- STATE ----------
const state = {
  tracks: [],
  filteredTracks: [],
  currentTrack: null,

  selectedGenre: 'all',
  selectedMoods: new Set(),
  searchQuery: '',

  // collapsible
  isGenreOpen: true,
  isMoodOpen: true,

  // language
  currentLang: 'en',

  // My Picks(트랙 pick)
  customPicks: new Set(),
  showCustomPicks: false,

  // ✅ Like (count + 내가 눌렀는지)
  likeCounts: {},       // { [trackId]: number }
  likedByMe: new Set(), // Set(trackId)
};

// ---------- STORAGE KEYS ----------
const STORAGE_LANG = 'vibeLoopLang';
const STORAGE_CUSTOM_PICKS = 'vibeLoopCustomPicks';
const STORAGE_LIKE_COUNTS = 'vibeLoopLikeCounts';
const STORAGE_LIKED_BY_ME = 'vibeLoopLikedByMe';

const STORAGE_VOLUME = 'vibeLoopVolume';
const STORAGE_MUTE = 'vibeLoopMute';
const DEFAULT_VOLUME = 0.8;

// ---------- I18N ----------
const i18n = {
  en: {
    pageTitle: 'Vibe-Loop | Creator BGM Library',
    title: 'Vibe-Loop',
    subtitle: 'Creator BGM Library',
    howTitle: 'How it works',
    step1: '1) Pick a track (vibe/genre)',
    step2_prefix: '2) Copy the ',
    step2_suffix: ' prompt',
    step3: '3) Paste into Suno and generate your music',

    customPickTitle: 'Custom Pick',
    customPick1: '1) Select a genre and moods',
    customPick2: '2) Copy your custom Suno prompt',
    customPick3: '3) Open Suno and create your BGM',

    searchPlaceholder: 'Search tracks...',
    copySunoPrompt: 'Copy Suno Prompt',
    copyHashtags: 'Copy Hashtags',
    openSuno: 'Open Suno',
    play: 'Play',
    repeat: 'Repeat',
    noResults: 'No results found.',
    nowPlayingEmpty: 'No track selected',
    genreAll: 'All',
    genreLabel: "Genre",
    moodLabel: 'Mood:',
    ariaPlay: 'Play',
    ariaProgress: 'Playback progress',
    ariaRepeat: 'Repeat',
    ariaMute: 'Mute',
    ariaUnmute: 'Unmute',
    ariaVolume: 'Volume',
    liked: 'Liked',
    like: 'Like',
    generated: 'Generated',
    instrumental: 'Instrumental',
  },
  kr: {
    pageTitle: 'Vibe-Loop | Creator BGM Library',
    title: 'Vibe-Loop',
    subtitle: 'Creator BGM Library',
    howTitle: '사용 방법',
    step1: '1) 트랙을 선택하세요(무드/장르)',
    step2_prefix: '2) ',
    step2_suffix: '프롬프트를 복사하세요',
    step3: '3) Suno에 붙여넣고 음악을 생성하세요',

    customPickTitle: '커스텀 픽',
    customPick1: '1) 장르와 무드를 선택하세요',
    customPick2: '2) 커스텀 Suno 프롬프트를 복사하세요',
    customPick3: '3) Suno를 열고 BGM을 만들어보세요',

    searchPlaceholder: '트랙 검색...',
    copySunoPrompt: 'Copy Suno Prompt',
    copyHashtags: 'Copy Hashtags',
    openSuno: 'Suno 열기',
    play: '재생',
    repeat: '루프',
    noResults: '검색 결과가 없습니다.',
    nowPlayingEmpty: '재생 중인 트랙 없음',
    genreAll: '전체',
    genreLabel: "장르",
    moodLabel: '무드:',
    ariaPlay: '재생',
    ariaProgress: '재생 진행',
    ariaRepeat: '전체 반복',
    ariaMute: '음소거',
    ariaUnmute: '음소거 해제',
    ariaVolume: '볼륨',
    liked: '좋아요',
    like: '좋아요',
    generated: '생성됨',
    instrumental: '인스트루멘탈',
  },
  jp: {
    pageTitle: 'Vibe-Loop | Creator BGM Library',
    title: 'Vibe-Loop',
    subtitle: 'Creator BGM Library',
    howTitle: '使い方',
    step1: '1) トラックを選ぶ（ムード/ジャンル）',
    step2_prefix: '2) ',
    step2_suffix: 'プロンプトをコピー',
    step3: '3) Sunoに貼り付けて音楽を生成',

    customPickTitle: 'Custom Pick',
    customPick1: '1) ジャンルとムードを選ぶ',
    customPick2: '2) カスタムSunoプロンプトをコピー',
    customPick3: '3) Sunoを開いてBGMを作成',

    searchPlaceholder: 'トラックを検索...',
    copySunoPrompt: 'Copy Suno Prompt',
    copyHashtags: 'Copy Hashtags',
    openSuno: 'Sunoを開く',
    play: '再生',
    repeat: 'ループ',
    noResults: '検索結果がありません。',
    nowPlayingEmpty: '再生中のトラックなし',
    genreAll: 'すべて',
    genreLabel: "ジャンル",
    moodLabel: 'ムード:',
    ariaPlay: '再生',
    ariaProgress: '再生進行',
    ariaRepeat: '全体リピート',
    ariaMute: 'ミュート',
    ariaUnmute: 'ミュート解除',
    ariaVolume: '音量',
    liked: 'いいね',
    like: 'いいね',
    generated: 'Generated',
    instrumental: 'Instrumental',
  },
};

function getI18n() {
  return i18n[state.currentLang] || i18n.en;
}

// ---------- ELEMENTS ----------
const elements = {
  body: document.getElementById('app-body'),

  searchInput: document.getElementById('search-input'),
  genreFilters: document.getElementById('genre-filters'),
  moodTags: document.getElementById('mood-tags'),
  customPick: document.getElementById('custom-pick'),

  genreToggleBtn: document.getElementById('genre-toggle-btn'),
  moodToggleBtn: document.getElementById('mood-toggle-btn'),
  genreFiltersWrap: document.getElementById('genre-filters-wrap'),
  moodTagsWrap: document.getElementById('mood-tags-wrap'),
  genreSummary: document.getElementById('genre-summary'),
  moodSummary: document.getElementById('mood-summary'),

  trackList: document.getElementById('track-list'),
  noResults: document.getElementById('no-results'),

  // Player
  btnPlay: document.getElementById('btn-play'),
  iconPlay: document.getElementById('icon-play'),
  iconPause: document.getElementById('icon-pause'),
  progressBar: document.getElementById('progress-bar'),
  timeCurrent: document.getElementById('time-current'),
  timeTotal: document.getElementById('time-total'),
  nowPlaying: document.getElementById('now-playing'),
  loopToggle: document.getElementById('loop-toggle'),
  btnMute: document.getElementById('btn-mute'),
  iconVolumeOn: document.getElementById('icon-volume-on'),
  iconVolumeOff: document.getElementById('icon-volume-off'),
  volumeBar: document.getElementById('volume-bar'),

  toast: document.getElementById('toast'),
};

const audio = new Audio();
let isSeeking = false;

// ---------- UTIL ----------
function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = String(s ?? '');
  return div.innerHTML;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.remove('opacity-0');
  elements.toast.classList.add('opacity-100');
  clearTimeout(elements.toast._tid);
  elements.toast._tid = setTimeout(() => {
    elements.toast.classList.remove('opacity-100');
    elements.toast.classList.add('opacity-0');
  }, 1800);
}

function copyAndToast(text, toastMessage) {
  navigator.clipboard.writeText(text).then(
    () => showToast(toastMessage),
    () => showToast('Copy failed')
  );
}

function formatTime(sec) {
  if (!Number.isFinite(sec)) return '0:00';
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

function setBackground(colorHex) {
  const hex = colorHex || '#8B5CF6';
  elements.body.style.background = `linear-gradient(135deg, #0f0f19 0%, ${hex}22 50%, #0f0f19 100%)`;
}

function updatePlayPauseIcon(playing) {
  elements.iconPlay.classList.toggle('hidden', playing);
  elements.iconPause.classList.toggle('hidden', !playing);
}

// ---------- STORAGE ----------
function safeJsonParse(v, fallback) {
  try { return JSON.parse(v); } catch { return fallback; }
}

function loadLang() {
  try {
    const s = localStorage.getItem(STORAGE_LANG);
    return s === 'kr' || s === 'jp' ? s : 'en';
  } catch {
    return 'en';
  }
}

function saveLang(lang) {
  try { localStorage.setItem(STORAGE_LANG, lang); } catch {}
}

function loadCustomPicks() {
  try {
    const v = localStorage.getItem(STORAGE_CUSTOM_PICKS);
    if (v) state.customPicks = new Set(safeJsonParse(v, []));
  } catch {}
}

function saveCustomPicks() {
  try { localStorage.setItem(STORAGE_CUSTOM_PICKS, JSON.stringify([...state.customPicks])); } catch {}
}

function loadLikes() {
  try {
    const counts = localStorage.getItem(STORAGE_LIKE_COUNTS);
    const mine = localStorage.getItem(STORAGE_LIKED_BY_ME);
    if (counts) state.likeCounts = safeJsonParse(counts, {});
    if (mine) state.likedByMe = new Set(safeJsonParse(mine, []));
  } catch {}
}

function saveLikes() {
  try { localStorage.setItem(STORAGE_LIKE_COUNTS, JSON.stringify(state.likeCounts)); } catch {}
  try { localStorage.setItem(STORAGE_LIKED_BY_ME, JSON.stringify([...state.likedByMe])); } catch {}
}

// ---------- I18N APPLY ----------
function setLanguage(lang) {
  state.currentLang = (lang === 'kr' || lang === 'jp') ? lang : 'en';
  saveLang(state.currentLang);

  const t = getI18n();
  // text nodes
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && t[key]) el.textContent = t[key];
  });

  // placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && t[key]) el.setAttribute('placeholder', t[key]);
  });

  // aria
  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (key && t[key]) el.setAttribute('aria-label', t[key]);
  });

  // title
  document.title = t.pageTitle || DEFAULT_PAGE_TITLE;

  // lang button UI
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.dataset.lang === state.currentLang;
    btn.classList.toggle('glass', active);
    btn.classList.toggle('border', active);
    btn.classList.toggle('border-accent/40', active);
    btn.classList.toggle('text-accent', active);
    btn.classList.toggle('font-medium', active);
    btn.classList.toggle('bg-slate-800/60', !active);
    btn.classList.toggle('text-slate-400', !active);
  });

  renderCustomPick();
  renderTracks(); // 버튼 텍스트가 있으니 재렌더
}

// ---------- MANIFEST ----------
async function loadManifest() {
  try {
    const res = await fetch('./public/manifest.json');
    if (!res.ok) throw new Error('Manifest load failed');

    state.tracks = await res.json();

    // fixed order
    buildMoodTags();
    buildGenreFilters(); // auto-generate from manifest
    applyFilters();
    renderCustomPick();  // virtual card (no audio)
    renderTracks();

    updateFilterSectionVisibility();
  } catch (err) {
    console.error(err);
    state.tracks = [];
    applyFilters();
    renderCustomPick();
    renderTracks();
  }
}

// ---------- FILTER UI ----------
function getGenreSummaryText() {
  return state.selectedGenre === 'all' ? 'Selected: All' : `Selected: ${state.selectedGenre}`;
}

function getMoodSummaryText() {
  if (state.selectedMoods.size === 0) return 'Selected: —';
  const arr = [...state.selectedMoods].sort();
  if (arr.length <= 3) return 'Selected: ' + arr.join(', ');
  return 'Selected: ' + arr.slice(0, 3).join(', ') + ` +${arr.length - 3}`;
}

function updateFilterSectionVisibility() {
  const gOpen = state.isGenreOpen;
  const mOpen = state.isMoodOpen;

  if (elements.genreFiltersWrap) elements.genreFiltersWrap.classList.toggle('filter-collapsed', !gOpen);
  if (elements.moodTagsWrap) elements.moodTagsWrap.classList.toggle('filter-collapsed', !mOpen);

  if (elements.genreSummary) {
    elements.genreSummary.textContent = getGenreSummaryText();
    elements.genreSummary.classList.toggle('hidden', gOpen);
  }
  if (elements.moodSummary) {
    elements.moodSummary.textContent = getMoodSummaryText();
    elements.moodSummary.classList.toggle('hidden', mOpen);
  }

  if (elements.genreToggleBtn) elements.genreToggleBtn.textContent = gOpen ? 'Hide filters ▲' : 'Show filters ▼';
  if (elements.moodToggleBtn) elements.moodToggleBtn.textContent = mOpen ? 'Hide filters ▲' : 'Show filters ▼';
}

function buildMoodTags() {
  const moods = new Set();
  state.tracks.forEach((t) => (t.moods || []).forEach((m) => moods.add(m)));
  const sorted = [...moods].sort();

  const t = getI18n();
  elements.moodTags.innerHTML =
  sorted.map((m) => {
    return `<button type="button"
              class="mood-btn px-3 py-1 rounded-lg text-sm bg-slate-800/60 text-slate-400 hover:text-slate-200 focus-ring"
              data-mood="${escapeHtml(m)}">${escapeHtml(m)}</button>`;
  }).join('');

  elements.moodTags.querySelectorAll('.mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.dataset.mood;
      if (!mood) return;

      if (state.selectedMoods.has(mood)) {
        state.selectedMoods.delete(mood);
        btn.classList.remove('border', 'border-accent', 'text-accent');
        btn.classList.add('bg-slate-800/60', 'text-slate-400');
      } else {
        state.selectedMoods.add(mood);
        btn.classList.add('border', 'border-accent', 'text-accent');
        btn.classList.remove('bg-slate-800/60', 'text-slate-400');
      }

      applyFilters();
      renderCustomPick();
      renderTracks();
    });
  });
}

function buildGenreFilters() {
  const wrap = elements.genreFilters;
  if (!wrap) return;

  // remove dynamic genre buttons if any (keep All)
  wrap.querySelectorAll('.genre-btn[data-genre]:not([data-genre="all"])').forEach((el) => el.remove());

  // collect genres
  const genres = Array.from(new Set((state.tracks || []).map((t) => t.genre).filter(Boolean)))
    .sort((a, b) => String(a).localeCompare(String(b)));

  // ensure All exists
  let allBtn = wrap.querySelector('.genre-btn[data-genre="all"]');
  if (!allBtn) {
    allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'genre-btn px-3 py-1.5 rounded-xl bg-slate-800/60 text-slate-400 hover:text-slate-200 focus-ring text-sm';
    allBtn.dataset.genre = 'all';
    allBtn.textContent = (getI18n().genreAll || 'All');
    wrap.appendChild(allBtn);
  }

  // create genre buttons
  genres.forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.genre = g;
    btn.className = 'genre-btn px-3 py-1.5 rounded-xl bg-slate-800/60 text-slate-400 hover:text-slate-200 focus-ring text-sm';
    btn.textContent = g;
    wrap.appendChild(btn);
  });

  // bind click + active styles
  wrap.querySelectorAll('.genre-btn').forEach((btn) => {
    btn.onclick = () => {
      state.selectedGenre = btn.dataset.genre || 'all';

      // exit My Picks mode
      state.showCustomPicks = false;
      const mp = document.getElementById('btn-custom-picks');
      if (mp) {
        mp.classList.remove('glass', 'border', 'border-accent/40', 'text-accent', 'font-medium');
        mp.classList.add('bg-slate-800/60', 'text-slate-400');
      }

      wrap.querySelectorAll('.genre-btn').forEach((b) => {
        const active = b.dataset.genre === state.selectedGenre;
        b.classList.toggle('glass', active);
        b.classList.toggle('border', active);
        b.classList.toggle('border-accent/40', active);
        b.classList.toggle('text-accent', active);
        b.classList.toggle('font-medium', active);
        b.classList.toggle('bg-slate-800/60', !active);
        b.classList.toggle('text-slate-400', !active);
      });

      // collapse after choosing

      applyFilters();
      renderCustomPick();
      renderTracks();
    };
  });

  // initial active
  wrap.querySelectorAll('.genre-btn').forEach((b) => {
    const active = b.dataset.genre === state.selectedGenre;
    b.classList.toggle('glass', active);
    b.classList.toggle('border', active);
    b.classList.toggle('border-accent/40', active);
    b.classList.toggle('text-accent', active);
    b.classList.toggle('font-medium', active);
    b.classList.toggle('bg-slate-800/60', !active);
    b.classList.toggle('text-slate-400', !active);
  });
}

// ---------- FILTER LOGIC ----------
function applyFilters() {
  let list = [...state.tracks];

  // My Picks mode
  if (state.showCustomPicks) {
    list = list.filter((t) => state.customPicks.has(t.id));
  }

  const q = state.searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter((t) =>
      (t.title || '').toLowerCase().includes(q) ||
      (t.sunoPrompt || '').toLowerCase().includes(q) ||
      (t.genre || '').toLowerCase().includes(q)
    );
  }

  if (state.selectedGenre !== 'all') {
    list = list.filter((t) => (t.genre || '') === state.selectedGenre);
  }

  if (state.selectedMoods.size > 0) {
    list = list.filter((t) => (t.moods || []).some((m) => state.selectedMoods.has(m)));
  }

  state.filteredTracks = list;
}

// ---------- LIKE (count + toggle) ----------
function toggleLike(trackId) {
  const id = String(trackId);
  const cur = Number(state.likeCounts[id] || 0);

  if (state.likedByMe.has(id)) {
    // unlike
    state.likedByMe.delete(id);
    state.likeCounts[id] = Math.max(0, cur - 1);
  } else {
    // like
    state.likedByMe.add(id);
    state.likeCounts[id] = cur + 1;
  }
  saveLikes();
}

// ---------- CUSTOM PICK (NO AUDIO UI) ----------
function generateCustomPrompt(genre, moods) {
  const uniq = Array.from(new Set(moods.map((m) => String(m)))); // dedupe
  const picked = uniq.slice(0, Math.min(6, Math.max(3, uniq.length))); // 3~6

  const g = String(genre).toLowerCase();
  let bpmMin = 80, bpmMax = 120;
  if (g.includes('lofi')) [bpmMin, bpmMax] = [75, 92];
  else if (g.includes('ambient') || g.includes('chillout')) [bpmMin, bpmMax] = [60, 85];
  else if (g.includes('house')) [bpmMin, bpmMax] = [120, 128];
  else if (g.includes('techno')) [bpmMin, bpmMax] = [125, 135];
  else if (g.includes('edm')) [bpmMin, bpmMax] = [120, 140];

  const bpm = Math.floor(Math.random() * (bpmMax - bpmMin + 1)) + bpmMin;

  return [
    `${genre} BGM`,
    `mood: ${picked.join(', ')}`,
    `${bpm}bpm`,
    'instrumental only',
    'no vocals',
    'no lyrics',
    'loop-friendly',
    'clean mix',
    'avoid sudden drops',
  ].join(', ');
}

function generateCustomHashtags(genre, moods) {
  const base = ['#bgm', '#instrumental', '#shorts'];
  const g = `#${String(genre).toLowerCase().replace(/[^a-z0-9]+/g, '')}`;
  const uniq = Array.from(new Set(moods.map((m) => String(m).toLowerCase())));
  const picked = uniq.slice(0, Math.min(7, uniq.length)).map((m) => `#${m.replace(/[^a-z0-9]+/g, '')}`);
  const all = [...base, g, ...picked];
  return all.slice(0, Math.max(6, Math.min(10, all.length))).join(' ');
}

function renderCustomPick() {
  if (!elements.customPick) return;

  const moodsArr = [...state.selectedMoods];
  const shouldShow = state.selectedGenre !== 'all' && moodsArr.length >= 1;

  if (!shouldShow) {
    elements.customPick.innerHTML = '';
    return;
  }

  const t = getI18n();
  const prompt = generateCustomPrompt(state.selectedGenre, moodsArr);
  const hashtags = generateCustomHashtags(state.selectedGenre, moodsArr);

  elements.customPick.innerHTML = `
    <section class="glass rounded-2xl p-4 border border-accent/40">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="font-semibold text-slate-100">Custom Pick</h3>
          <p class="text-xs text-slate-500 mt-1">
            Genre: ${escapeHtml(state.selectedGenre)} · Mood: ${escapeHtml(moodsArr.join(', '))}
          </p>
        </div>
        <div class="flex gap-2">
          <span class="text-[10px] px-2 py-0.5 rounded-full bg-accent/20 text-accent">${escapeHtml(t.generated || 'Generated')}</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/60 text-slate-300">${escapeHtml(t.instrumental || 'Instrumental')}</span>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mt-3">
        <button type="button" id="cp-copy-prompt" class="px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-sm focus-ring">
          ${escapeHtml(t.copySunoPrompt || 'Copy Suno Prompt')}
        </button>
        <button type="button" id="cp-copy-tags" class="px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-sm focus-ring">
          ${escapeHtml(t.copyHashtags || 'Copy Hashtags')}
        </button>
        <a href="https://suno.com/create" target="_blank" rel="noopener noreferrer"
           class="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/90 text-sm text-white focus-ring inline-flex items-center gap-2">
          ${escapeHtml(t.openSuno || 'Open Suno')}
          <i data-lucide="external-link" class="w-4 h-4"></i>
        </a>
      </div>
    </section>
  `;

  document.getElementById('cp-copy-prompt')?.addEventListener('click', () => copyAndToast(prompt, 'Copied prompt'));
  document.getElementById('cp-copy-tags')?.addEventListener('click', () => copyAndToast(hashtags, 'Copied hashtags'));

  if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
}

// ---------- RENDER ----------
function renderTracks() {
  elements.trackList.innerHTML = '';

  if (state.filteredTracks.length === 0) {
    elements.noResults.classList.remove('hidden');
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    return;
  }

  elements.noResults.classList.add('hidden');

  const t = getI18n();

  state.filteredTracks.forEach((track) => {
    const trackId = String(track.id);
    const isActive = state.currentTrack && String(state.currentTrack.id) === trackId;

    const moodsStr = (track.moods || []).join(', ');
    const variant = track.variant ? escapeHtml(track.variant) : '';
    const useCase = track.useCase ? escapeHtml(track.useCase) : '';

    const likeCount = Number(state.likeCounts[trackId] || 0);
    const liked = state.likedByMe.has(trackId);

    const card = document.createElement('li');
    card.className =
      'glass rounded-2xl p-4 transition-all focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-slate-950 ' +
      (isActive ? 'ring-2 ring-accent' : '');
    card.setAttribute('data-track-id', trackId);

    card.innerHTML = `
      <div class="flex items-start justify-between gap-2 mb-2">
        <h3 class="font-semibold text-slate-100 truncate">${escapeHtml(track.title || '')}</h3>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" class="btn-pick p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 focus-ring"
                  aria-label="Pick">
            <i data-lucide="star" class="w-4 h-4 ${state.customPicks.has(track.id) ? 'text-accent' : 'text-slate-400'}"></i>
          </button>
        </div>
      </div>

      <p class="text-xs text-slate-500">
        <span class="font-medium text-slate-300">${escapeHtml(track.genre || '')}</span>
        ${moodsStr ? ` · ${escapeHtml(moodsStr)}` : ''}
        ${variant ? ` · ${variant}` : ''}
        ${useCase ? ` · ${useCase}` : ''}
      </p>

      ${track.description ? `
        <p class="mt-2 text-sm text-slate-400 leading-relaxed">
          ${escapeHtml(track.description)}
        </p>
      ` : ''}

      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" class="btn-play-track px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/90 text-white text-sm focus-ring">
          ${escapeHtml(t.play || 'Play')}
        </button>
        
      <p class="mt-2 text-[11px] text-slate-500 leading-snug">
        Sample audio generated using licensed AI tools.
          <span class="block">Not for redistribution.</span>
      </p>


        <button type="button" class="btn-copy-prompt px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-sm focus-ring">
          ${escapeHtml(t.copySunoPrompt || 'Copy Suno Prompt')}
        </button>

        <button type="button" class="btn-copy-tags px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-sm focus-ring">
          ${escapeHtml(t.copyHashtags || 'Copy Hashtags')}
        </button>

        <a href="https://suno.com/create" target="_blank" rel="noopener noreferrer"
           class="px-3 py-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-600 text-sm focus-ring inline-flex items-center gap-2">
          ${escapeHtml(t.openSuno || 'Open Suno')}
          <i data-lucide="external-link" class="w-4 h-4"></i>
        </a>
      </div>

      <div class="mt-3 flex items-center justify-between">
        <button type="button" class="btn-like px-3 py-1 rounded-lg text-sm focus-ring ${liked ? 'bg-accent/20 text-accent' : 'bg-slate-800/60 text-slate-300 hover:text-slate-100'}">
          <span class="font-medium">${escapeHtml(liked ? (t.liked || 'Liked') : (t.like || 'Like'))}</span>
          <span class="ml-2 text-xs opacity-80 tabular-nums">${likeCount}</span>
        </button>

        <span class="text-xs text-slate-500">${escapeHtml(track.duration || '')}</span>
      </div>
    `;

    // pick
    card.querySelector('.btn-pick')?.addEventListener('click', () => {
      if (state.customPicks.has(track.id)) state.customPicks.delete(track.id);
      else state.customPicks.add(track.id);
      saveCustomPicks();

      applyFilters();
      renderCustomPick();
      renderTracks();
    });

    // play track
    card.querySelector('.btn-play-track')?.addEventListener('click', () => {
      playTrack(track);
    });

    // copy prompt
    card.querySelector('.btn-copy-prompt')?.addEventListener('click', () => {
      copyAndToast(track.sunoPrompt || '', 'Copied prompt');
    });

    // copy hashtags
    card.querySelector('.btn-copy-tags')?.addEventListener('click', () => {
      copyAndToast(track.hashtags || '', 'Copied hashtags');
    });

    // like
    card.querySelector('.btn-like')?.addEventListener('click', () => {
      toggleLike(track.id);
      renderTracks();
    });

    elements.trackList.appendChild(card);
  });

  if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
}

// ---------- AUDIO ----------
function playTrack(track) {
  if (!track) return;

  state.currentTrack = track;

  const url = track.audioUrl || track.audio || track.url;
  if (!url) {
    showToast('No audio URL');
    return;
  }

  // background
  setBackground(track.colorHex);

  audio.src = url;
  audio.play().catch(() => {});

  elements.nowPlaying.textContent = track.title || getI18n().nowPlayingEmpty || 'No track selected';

  updatePlayPauseIcon(true);
}

audio.addEventListener('timeupdate', () => {
  if (isSeeking) return;

  const cur = audio.currentTime || 0;
  const dur = audio.duration || 0;

  elements.timeCurrent.textContent = formatTime(cur);
  elements.timeTotal.textContent = formatTime(dur);

  const pct = dur ? (cur / dur) * 100 : 0;
  elements.progressBar.value = String(pct);
});

audio.addEventListener('ended', () => {
  updatePlayPauseIcon(false);
});

elements.btnPlay.addEventListener('click', () => {
  if (!state.currentTrack) return;

  if (audio.paused) {
    audio.play().catch(() => {});
    updatePlayPauseIcon(true);
  } else {
    audio.pause();
    updatePlayPauseIcon(false);
  }
});

elements.progressBar.addEventListener('input', () => {
  isSeeking = true;
});

elements.progressBar.addEventListener('change', () => {
  const dur = audio.duration || 0;
  const pct = Number(elements.progressBar.value || 0);
  audio.currentTime = (pct / 100) * dur;
  isSeeking = false;
});

// ---------- VOLUME / MUTE / LOOP ----------
function initVolumeFromStorage() {
  try {
    const v = Number(localStorage.getItem(STORAGE_VOLUME));
    const m = localStorage.getItem(STORAGE_MUTE);

    if (Number.isFinite(v)) {
      elements.volumeBar.value = String(Math.max(0, Math.min(1, v)));
      audio.volume = Math.max(0, Math.min(1, v));
    } else {
      elements.volumeBar.value = String(DEFAULT_VOLUME);
      audio.volume = DEFAULT_VOLUME;
    }

    audio.muted = m === '1';
    syncMuteIcons();
  } catch {
    elements.volumeBar.value = String(DEFAULT_VOLUME);
    audio.volume = DEFAULT_VOLUME;
    audio.muted = false;
    syncMuteIcons();
  }
}

function applyVolume() {
  const v = Number(elements.volumeBar.value);
  audio.volume = Math.max(0, Math.min(1, v));
  try { localStorage.setItem(STORAGE_VOLUME, String(audio.volume)); } catch {}
}

function syncMuteIcons() {
  const muted = audio.muted;
  elements.iconVolumeOn.classList.toggle('hidden', muted);
  elements.iconVolumeOff.classList.toggle('hidden', !muted);

  const t = getI18n();
  elements.btnMute.setAttribute('aria-label', muted ? (t.ariaUnmute || 'Unmute') : (t.ariaMute || 'Mute'));
}

function toggleMute() {
  audio.muted = !audio.muted;
  try { localStorage.setItem(STORAGE_MUTE, audio.muted ? '1' : '0'); } catch {}
  syncMuteIcons();
}

function syncLoopState() {
  audio.loop = !!elements.loopToggle.checked;
}

// ---------- UI EVENTS ----------
elements.searchInput.addEventListener('input', () => {
  state.searchQuery = elements.searchInput.value;
  applyFilters();
  renderCustomPick();
  renderTracks();
});

// Genre collapse
if (elements.genreToggleBtn) {
  elements.genreToggleBtn.addEventListener('click', () => {
    state.isGenreOpen = !state.isGenreOpen;
    updateFilterSectionVisibility();
  });
}

// Mood collapse
if (elements.moodToggleBtn) {
  elements.moodToggleBtn.addEventListener('click', () => {
    state.isMoodOpen = !state.isMoodOpen;
    updateFilterSectionVisibility();
  });
}

// My Picks
const btnCustomPicks = document.getElementById('btn-custom-picks');
if (btnCustomPicks) {
  btnCustomPicks.addEventListener('click', () => {
    state.showCustomPicks = !state.showCustomPicks;

    btnCustomPicks.classList.toggle('glass', state.showCustomPicks);
    btnCustomPicks.classList.toggle('border', state.showCustomPicks);
    btnCustomPicks.classList.toggle('border-accent/40', state.showCustomPicks);
    btnCustomPicks.classList.toggle('text-accent', state.showCustomPicks);
    btnCustomPicks.classList.toggle('font-medium', state.showCustomPicks);
    btnCustomPicks.classList.toggle('bg-slate-800/60', !state.showCustomPicks);
    btnCustomPicks.classList.toggle('text-slate-400', !state.showCustomPicks);

    applyFilters();
    renderCustomPick();
    renderTracks();
  });
}

// Volume/mute/repeat
elements.volumeBar.addEventListener('input', applyVolume);
elements.volumeBar.addEventListener('change', applyVolume);
elements.btnMute.addEventListener('click', toggleMute);
elements.loopToggle.addEventListener('change', syncLoopState);

// Language
document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  setLanguage(loadLang());
  loadCustomPicks();
  loadLikes();
  initVolumeFromStorage();
  syncLoopState();
  loadManifest();
});
