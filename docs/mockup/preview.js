const $ = (id) => document.getElementById(id);
const pages = [...document.querySelectorAll('[data-page]')];
const smallScreen = matchMedia('(max-width: 510px)');
const state = {
  page: '',
  user: 'まなび',
  books: [
    {
      id: '1',
      name: '旅行英語',
      tone: 0,
      words: [
        { word: 'boarding pass', translation: '搭乗券' },
        { word: 'departure', translation: '出発' },
        { word: 'luggage', translation: '手荷物' },
      ],
    },
    {
      id: '2',
      name: '日常会話',
      tone: 1,
      words: [
        { word: 'take your time', translation: 'ゆっくりで大丈夫' },
        { word: 'sounds good', translation: 'いいですね' },
      ],
    },
  ],
  nextBookId: 3,
  book: null,
  wordIndex: 0,
  showTranslation: false,
  draft: [],
  editingIndex: null,
  sidebarOpen: !smallScreen.matches,
};
let confirmAction = null;

function makeBookLink(book) {
  return '#book/' + book.id;
}

function renderBooks() {
  $('book-list').replaceChildren();
  $('book-grid').replaceChildren();

  for (const book of state.books) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = makeBookLink(book);
    link.className = 'side-link';
    if (state.book === book) link.setAttribute('aria-current', 'page');

    const icon = document.createElement('span');
    icon.className = 'swatch tone-' + book.tone;
    icon.setAttribute('aria-hidden', 'true');
    link.append(icon, book.name);
    item.append(link);
    $('book-list').append(item);

    const tile = $('book-tile').content.firstElementChild.cloneNode(true);
    tile.href = link.href;
    tile.classList.add('tone-' + book.tone);
    tile.querySelector('strong').textContent = book.name;
    tile.querySelector('small').textContent = book.words.length + ' 語';
    $('book-grid').append(tile);
  }

  $('book-count').textContent = state.books.length + ' 件';
  $('empty-library').hidden = state.books.length > 0;
  const previewBook = document.querySelector('.preview-nav a[href^="#book"]');
  previewBook.setAttribute('aria-disabled', String(state.books.length === 0));
}

function renderCard() {
  const words = state.book.words;
  const { word, translation } = words[state.wordIndex];
  $('card-label').textContent = state.showTranslation ? '翻訳' : '単語';
  $('card-word').textContent = state.showTranslation ? translation : word;
  $('card-hint').textContent = state.showTranslation ? '押して単語を表示' : '押して翻訳を表示';
  $('flashcard').classList.toggle('is-translation', state.showTranslation);
  $('position').textContent = (state.wordIndex + 1) + ' / ' + words.length;
  $('prev').disabled = state.wordIndex === 0;
  $('next').disabled = state.wordIndex === words.length - 1;
}

function moveCard(amount) {
  const nextIndex = state.wordIndex + amount;
  if (nextIndex < 0 || nextIndex >= state.book.words.length) return;

  state.wordIndex = nextIndex;
  state.showTranslation = false;
  renderCard();
}

function renderSidebar() {
  const standalone = $('app-header').hidden;
  $('sidebar').hidden = standalone || !state.sidebarOpen;
  $('workspace').classList.toggle('sidebar-closed', !state.sidebarOpen);
  $('menu').setAttribute('aria-expanded', String(!standalone && state.sidebarOpen));
}

function renderDraft() {
  $('empty-draft').hidden = state.draft.length > 0;
  $('draft-list').replaceChildren();

  state.draft.forEach(({ word, translation }, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary draft-word';
    button.setAttribute('aria-label', word + 'を編集');
    const terms = document.createElement('span');
    const meaning = document.createElement('small');
    meaning.textContent = translation;
    terms.append(word, meaning);
    button.append(terms, '編集');
    button.addEventListener('click', () => openWordDialog(index));
    item.append(button);
    $('draft-list').append(item);
  });
}

function renderPage({ focus = true } = {}) {
  let [page, bookId] = (location.hash.slice(1) || 'home').split('/');
  if (!pages.some((element) => element.dataset.page === page)) page = 'home';
  if (!state.user && ['home', 'book', 'create'].includes(page)) page = 'unauthorized';

  let book = null;
  if (page === 'book') {
    book = bookId ? state.books.find(({ id }) => id === bookId) : state.books[0];
    if (!book) page = 'home';
  }

  // 一覧から別の単語帳を開いたときは、前の単語帳の位置・翻訳表示を持ち越さない。
  if (book !== state.book) {
    state.wordIndex = 0;
    state.showTranslation = false;
  }

  // 「戻る」や画面切替で作成画面を離れた場合も、下書きを破棄する。
  if (state.page === 'create' && page !== 'create') {
    state.draft = [];
    $('create-form').reset();
    $('create-error').hidden = true;
  }
  if ($('word-dialog').open) $('word-dialog').close();
  if ($('confirm-dialog').open) {
    confirmAction = null;
    $('confirm-dialog').close();
  }

  state.page = page;
  state.book = book;
  const standalone = ['login', 'unauthorized', 'forbidden'].includes(page);
  $('app-header').hidden = standalone;
  $('workspace').classList.toggle('is-standalone', standalone);
  $('account-name').textContent = state.user || '';
  $('avatar').textContent = [...(state.user || '')][0] || '';

  for (const element of pages) {
    element.hidden = element.dataset.page !== page;
  }
  for (const link of document.querySelectorAll('.preview-nav a, #side-home')) {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (smallScreen.matches) state.sidebarOpen = false;
  renderSidebar();
  renderBooks();
  if (page === 'book') {
    $('book-title').textContent = book.name;
    renderCard();
  }
  if (page === 'create') renderDraft();
  if (focus) document.querySelector('[data-page="' + page + '"] h1').focus();
}

function navigate(page) {
  if (location.hash === '#' + page) renderPage();
  else location.hash = page;
}

function openWordDialog(index = null) {
  state.editingIndex = index;
  const existing = state.draft[index];
  $('word-dialog-title').textContent = existing ? '単語の編集' : '単語を追加';
  $('word').value = existing?.word || '';
  $('translation').value = existing?.translation || '';
  $('word-dialog').showModal();
  $('word').focus();
}

function openConfirm(title, message, action) {
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = message;
  confirmAction = action;
  // Esc で閉じ直したとき、前回の確定結果を使い回さない。
  $('confirm-dialog').returnValue = '';
  $('confirm-dialog').showModal();
}

$('login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const user = $('username').value.trim();

  // プレビューでアカウントを切り替える場合、別の利用者のサンプルを引き継がない。
  if (event.submitter?.value === 'register' || user !== state.user) state.books = [];
  state.user = user;
  event.currentTarget.reset();
  navigate('home');
});

$('menu').addEventListener('click', () => {
  state.sidebarOpen = !state.sidebarOpen;
  renderSidebar();
});
smallScreen.addEventListener('change', (event) => {
  state.sidebarOpen = !event.matches;
  renderSidebar();
});
$('flashcard').addEventListener('click', () => {
  state.showTranslation = !state.showTranslation;
  renderCard();
});
$('prev').addEventListener('click', () => moveCard(-1));
$('next').addEventListener('click', () => moveCard(1));
$('add-word').addEventListener('click', () => openWordDialog());
$('word-dialog').querySelector('[data-cancel]').addEventListener('click', () => $('word-dialog').close());

$('word-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const index = state.editingIndex ?? state.draft.length;
  state.draft[index] = {
    word: $('word').value.trim(),
    translation: $('translation').value.trim(),
  };
  $('word-dialog').close();
  $('create-error').hidden = true;
  renderDraft();
  $('draft-list').children[index].querySelector('button').focus();
});

$('create-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!state.draft.length) {
    $('create-error').textContent = '単語と翻訳を1組以上追加してください。';
    $('create-error').hidden = false;
    $('add-word').focus();
    return;
  }

  const id = state.nextBookId++;
  state.books.push({
    id: String(id),
    name: $('book-name').value.trim(),
    words: state.draft,
    tone: (id - 1) % 3,
  });
  navigate('home');
});

$('delete-book').addEventListener('click', () => {
  const book = state.book;
  openConfirm(book.name + 'を削除しますか？', 'この単語帳に含まれる単語も削除されます。', () => {
    state.books = state.books.filter((item) => item !== book);
    navigate('home');
  });
});

$('account').addEventListener('click', () => {
  openConfirm('アカウントを削除しますか？', state.user + 'の単語帳も削除されます。この操作は取り消せません。', () => {
    state.books = [];
    state.user = '';
    navigate('login');
  });
});

$('confirm-dialog').addEventListener('close', (event) => {
  const action = confirmAction;
  confirmAction = null;
  if (event.currentTarget.returnValue === 'delete') action?.();
});

document.querySelector('.preview-nav a[href="#book"]').addEventListener('click', (event) => {
  if (!state.books.length) event.preventDefault();
});
window.addEventListener('hashchange', () => renderPage());
renderPage({ focus: false });
