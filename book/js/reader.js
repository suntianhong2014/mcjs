(async function () {
  const params = new URLSearchParams(location.search);
  const bookId = params.get('book');
  if (!bookId) {
    document.getElementById('content').innerHTML = '<p>缺少 book 参数。</p>';
    return;
  }

  const contentEl = document.getElementById('content');
  const chapterListEl = document.getElementById('chapter-list');
  const bookTitleEl = document.getElementById('book-title');
  const sidebar = document.getElementById('sidebar');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  let meta, chapters = [], currentIndex = -1;

  const savedTheme = localStorage.getItem('theme') || 'light';
  document.body.dataset.theme = savedTheme;

  let fontSize = parseInt(localStorage.getItem('fontSize') || '18', 10);
  const applyFont = () => {
    document.documentElement.style.setProperty('--font-size', fontSize + 'px');
    localStorage.setItem('fontSize', fontSize);
  };
  applyFont();

  document.getElementById('font-minus').onclick = () => { fontSize = Math.max(14, fontSize - 1); applyFont(); };
  document.getElementById('font-plus').onclick = () => { fontSize = Math.min(28, fontSize + 1); applyFont(); };
  document.getElementById('theme-btn').onclick = () => {
    const order = ['light', 'sepia', 'dark'];
    const next = order[(order.indexOf(document.body.dataset.theme) + 1) % order.length];
    document.body.dataset.theme = next;
    localStorage.setItem('theme', next);
  };

  document.getElementById('toggle-sidebar').onclick = () => sidebar.classList.toggle('open');

  try {
    const res = await fetch(`books/${bookId}/meta.json`);
    meta = await res.json();
  } catch (e) {
    contentEl.innerHTML = '<p>书籍加载失败。</p>';
    console.error(e);
    return;
  }

  chapters = meta.chapters || [];
  bookTitleEl.textContent = meta.title || bookId;
  document.title = meta.title || '阅读';

  chapters.forEach((ch, i) => {
    const btn = document.createElement('button');
    btn.textContent = ch.title;
    btn.dataset.index = i;
    btn.onclick = () => loadChapter(i);
    chapterListEl.appendChild(btn);
  });

  function updateActive() {
    chapterListEl.querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('active', i === currentIndex);
    });
  }

  async function loadChapter(index) {
    if (index < 0 || index >= chapters.length) return;
    currentIndex = index;
    const ch = chapters[index];
    updateActive();

    try {
      const res = await fetch(`books/${bookId}/${ch.id}.md`);
      const md = await res.text();
      contentEl.innerHTML = marked.parse(md);
    } catch (e) {
      contentEl.innerHTML = '<p>章节加载失败。</p>';
      console.error(e);
    }

    localStorage.setItem(`progress_${bookId}`, ch.id);
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === chapters.length - 1;
    window.scrollTo(0, 0);

    if (window.innerWidth < 900) sidebar.classList.remove('open');
  }

  prevBtn.onclick = () => loadChapter(currentIndex - 1);
  nextBtn.onclick = () => loadChapter(currentIndex + 1);

  const saved = localStorage.getItem(`progress_${bookId}`);
  let startIndex = 0;
  if (saved) {
    const idx = chapters.findIndex(c => c.id === saved);
    if (idx >= 0) startIndex = idx;
  }
  loadChapter(startIndex);
})();
