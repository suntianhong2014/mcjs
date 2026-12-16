(async function () {
  const shelf = document.getElementById('shelf');
  try {
    const res = await fetch('books/books.json');
    const books = await res.json();
    shelf.innerHTML = '';
    books.forEach(book => {
      const progress = localStorage.getItem(`progress_${book.id}`);
      const card = document.createElement('a');
      card.className = 'book-card';
      card.href = `read.html?book=${encodeURIComponent(book.id)}`;
      card.innerHTML = `
        <h3>${book.title}</h3>
        <div class="author">${book.author || '佚名'}</div>
        <div class="desc">${book.desc || ''}</div>
        ${progress ? `<div class="progress">上次读到：第 ${progress} 章</div>` : ''}
      `;
      shelf.appendChild(card);
    });
  } catch (e) {
    shelf.innerHTML = '<p>书架加载失败，请检查 books/books.json。</p>';
    console.error(e);
  }
})();
