 const search = document.getElementById('search');
    const resultsLabel = document.getElementById('search-results');
    const prevButton = document.getElementById('prev-result');
    const nextButton = document.getElementById('next-result');
    let matches = [];
    let activeMatch = -1;
    function clearHighlights() {
      document.querySelectorAll('main mark.search-hit').forEach(mark => {
        mark.replaceWith(document.createTextNode(mark.textContent));
      });
      document.querySelector('main').normalize();
      matches = []; activeMatch = -1;
    }
    function showMatch(index) {
      if (!matches.length) return;
      activeMatch = (index + matches.length) % matches.length;
      matches.forEach((el, i) => el.style.outline = i === activeMatch ? '2px solid #5267c7' : 'none');
      matches[activeMatch].scrollIntoView({ behavior: 'smooth', block: 'center' });
      resultsLabel.textContent = `Найдено совпадений: ${matches.length}. Показано ${activeMatch + 1} из ${matches.length}.`;
    }
    function runSearch() {
      clearHighlights();
      const q = search.value.trim();
      if (!q) { resultsLabel.textContent = 'Поиск по заголовкам, тексту, таблицам и спискам.'; prevButton.disabled = true; nextButton.disabled = true; return; }
      const root = document.querySelector('main');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (parent.closest('script,style,input,button,mark,.search-panel')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      const needle = q.toLocaleLowerCase('ru');
      for (const node of nodes) {
        const text = node.nodeValue; const lower = text.toLocaleLowerCase('ru'); let from = 0; let pos;
        if (!lower.includes(needle)) continue;
        const fragment = document.createDocumentFragment();
        while ((pos = lower.indexOf(needle, from)) !== -1) {
          if (pos > from) fragment.append(document.createTextNode(text.slice(from, pos)));
          const mark = document.createElement('mark'); mark.className = 'search-hit'; mark.textContent = text.slice(pos, pos + needle.length); fragment.append(mark);
          from = pos + needle.length;
        }
        if (from < text.length) fragment.append(document.createTextNode(text.slice(from)));
        node.parentNode.replaceChild(fragment, node);
      }
      matches = Array.from(document.querySelectorAll('main mark.search-hit'));
      prevButton.disabled = matches.length === 0; nextButton.disabled = matches.length === 0;
      if (matches.length) { showMatch(0); } else { resultsLabel.textContent = 'Совпадений не найдено. Попробуйте другое слово.'; }
    }
    search.addEventListener('input', runSearch);
    prevButton.addEventListener('click', () => showMatch(activeMatch - 1));
    nextButton.addEventListener('click', () => showMatch(activeMatch + 1));
    const themeButton = document.getElementById('theme-toggle');
    themeButton.addEventListener('click', function () {
      document.body.classList.toggle('dark-theme');
      if (document.body.classList.contains('dark-theme')) {
        themeButton.textContent = 'Включить светлую тему';
      } else {
        themeButton.textContent = 'Включить тёмную тему';
      }
    });
    const galleryImages = [
     {
    src: 'images/notes-1.png',
    caption: 'Проект «Заметки»'
},
{
    src: 'images/cinema-1.png',
    caption: 'Проект «Кинотеатр»'
},
{
    src: 'images/shelter-1.png',
    caption: 'Проект «Добрый дом»'
}
];
    let galleryIndex = 0;
    const galleryImage = document.getElementById('gallery-image');
    const galleryCaption = document.getElementById('gallery-caption');
    function showGalleryImage() {
      galleryImage.src = galleryImages[galleryIndex].src;
      galleryCaption.textContent = galleryImages[galleryIndex].caption;
    }
    document.getElementById('gallery-next').addEventListener('click', function () {
      galleryIndex++;
      if (galleryIndex >= galleryImages.length) {
        galleryIndex = 0;
      }
      showGalleryImage();
    });
    const moreButton = document.getElementById('more-button');
    const moreText = document.getElementById('more-text');
    moreButton.addEventListener('click', function () {
      if (moreText.hidden) {
        moreText.hidden = false;
        moreButton.textContent = 'Скрыть';
      } else {
        moreText.hidden = true;
        moreButton.textContent = 'Подробнее';
      }
    });
    document.getElementById('gallery-prev').addEventListener('click', function () {
      galleryIndex--;
      if (galleryIndex < 0) {
        galleryIndex = galleryImages.length - 1;
      }
      showGalleryImage();
    });
    const projectCount = document.querySelectorAll('#figma .grid > .card').length;
    document.getElementById('project-count').textContent = projectCount;
    const SUPABASE_URL = 'https://lbnopncetkkitclrgzlb.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_jDJAXy8CVjcgznxYj9dtCg_bSvWUJBu';
    const supabaseClient = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );
    const reviewForm = document.getElementById('review-form');
    const reviewStatus = document.getElementById('review-status');
    const reviewList = document.getElementById('review-list');
    const reviewListStatus = document.getElementById('review-list-status');
    let allReviews = [];
    let isAdmin = false;
    document.getElementById('admin-reset').addEventListener('click', async () => {
  const email = document.getElementById('admin-email').value.trim();
  const status = document.getElementById('reset-status');

  if (!email) {
    status.textContent = 'Сначала введите свою почту.';
    return;
  }

  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: 'http://127.0.0.1:5500/%F0%9F%92%8B.html'
  });

  if (error) {
    status.textContent = 'Ошибка: ' + error.message;
  } else {
    status.textContent = 'Письмо для сброса пароля отправлено!';
  }
});
supabaseClient.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') {
    document.getElementById('new-password-panel').hidden = false;
    document.getElementById('reset-status').textContent =
      'Введите новый пароль.';
  }
});

document.getElementById('save-new-password').addEventListener('click', async () => {
  const password = document.getElementById('new-admin-password').value;
  const status = document.getElementById('reset-status');

  if (password.length < 6) {
    status.textContent = 'Пароль должен содержать минимум 6 символов.';
    return;
  }

  const { error } = await supabaseClient.auth.updateUser({
    password: password
  });

  if (error) {
    status.textContent = 'Ошибка: ' + error.message;
  } else {
    status.textContent = 'Пароль успешно изменён! Теперь можно войти.';
    document.getElementById('new-password-panel').hidden = true;
    document.getElementById('new-admin-password').value = '';
    await supabaseClient.auth.signOut();
  }
});
    document.getElementById('admin-login').addEventListener('click', async () => {
      const email = document.getElementById('admin-email').value.trim();
      const password = document.getElementById('admin-password').value;
      const status = document.getElementById('admin-status');
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
      if (error) {
        status.textContent = 'Ошибка входа: ' + error.message;
        return;
      }
      isAdmin = data.user.app_metadata.role === 'admin';
      if (!isAdmin) {
        status.textContent = 'У этого аккаунта нет прав администратора.';
        await supabaseClient.auth.signOut();
        return;
      }
      status.textContent = 'Вы вошли как администратор!';
      document.getElementById('admin-login').hidden = true;
      document.getElementById('admin-logout').hidden = false;
      await loadReviews();
    });

    document.getElementById('admin-logout').addEventListener('click', async () => {
      await supabaseClient.auth.signOut();
      isAdmin = false;
      document.getElementById('admin-login').hidden = false;
      document.getElementById('admin-logout').hidden = true;
      document.getElementById('admin-status').textContent = 'Вы вышли.';
      renderReviews();
    });
    async function deleteReview(id) {
      if (!isAdmin || !confirm('Удалить этот отзыв?')) return;

      const { error } = await supabaseClient
        .from('reviews')
        .delete()
        .eq('id', id);

      if (error) {
        alert('Ошибка удаления: ' + error.message);
        return;
      }
      await loadReviews();
    }
    async function approveReview(id) {
  if (!isAdmin) return;

  const { error } = await supabaseClient
    .from('reviews')
    .update({ approved: true })
    .eq('id', id);

  if (error) {
    alert('Ошибка одобрения: ' + error.message);
    return;
  }

  await loadReviews();
}
    async function editReview(review) {
      if (!isAdmin) return;
      const message = prompt('Изменить отзыв:', review.message);
      if (message === null || !message.trim()) return;
      const { error } = await supabaseClient
        .from('reviews')
        .update({ message: message.trim() })
        .eq('id', review.id);
      if (error) {
        alert('Ошибка редактирования: ' + error.message);
        return;
      }
      await loadReviews();
    }
    async function loadReviews() {
      reviewListStatus.textContent = 'Загрузка отзывов...';
      try {
        const { data, error } = await supabaseClient
          .from('reviews')
         .select('id, display_name, subject, rating, message, created_at, approved')
          .order('created_at', { ascending: false });
        if (error) throw error;
        allReviews = data || [];
        console.log('Отзывы из базы:', allReviews);
        renderReviews();
      } catch (error) {
        reviewListStatus.textContent =
          'Ошибка загрузки: ' + error.message;
      }
    }
    function renderReviews() {
  const query = document
    .getElementById('review-search')
    .value.trim().toLowerCase();

  const rating = document.getElementById('review-filter').value;
  const sort = document.getElementById('review-sort').value;

  let filtered = allReviews.filter(review => {
    if (!isAdmin && review.approved !== true) return false;

    const text = (
     review.display_name + ' ' +
    (review.subject || '') + ' ' +
    review.message
    ).toLowerCase();

    const matchesSearch = text.includes(query);
    const matchesRating =
      rating === 'all' || String(review.rating) === rating;

    return matchesSearch && matchesRating;
  });

  filtered.sort((a, b) => {
    if (sort === 'old') {
      return new Date(a.created_at) - new Date(b.created_at);
    }
    if (sort === 'high') return b.rating - a.rating;
    if (sort === 'low') return a.rating - b.rating;

    return new Date(b.created_at) - new Date(a.created_at);
  });

  reviewList.replaceChildren();

  if (filtered.length === 0) {
    reviewListStatus.textContent = 'Отзывов пока нет.';
    return;
  }

  reviewListStatus.textContent =
    'Найдено отзывов: ' + filtered.length;

  filtered.forEach(review => {
    const card = document.createElement('article');
    card.className = 'review-item';

    const name = document.createElement('h3');
    name.textContent = review.display_name;

    const info = document.createElement('div');
    info.className = 'review-meta';

    const date = new Date(review.created_at)
      .toLocaleDateString('ru-RU');

    info.textContent =
      'Оценка: ' + review.rating + ' из 5 · ' + date;

    const message = document.createElement('p');
    message.className = 'review-message';
    message.textContent = review.message;
    card.append(name, info);
if (review.subject) {
  const subject = document.createElement('p');
  subject.textContent = 'Тема: ' + review.subject;
  card.append(subject);
}
card.append(message);

    if (isAdmin) {
      if (review.approved !== true) {
        const approveButton = document.createElement('button');
        approveButton.textContent = 'Одобрить';
        approveButton.onclick = () => approveReview(review.id);
        card.append(approveButton);
      }

      const editButton = document.createElement('button');
      editButton.textContent = 'Редактировать';
      editButton.onclick = () => editReview(review);

      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Удалить';
      deleteButton.onclick = () => deleteReview(review.id);

      card.append(editButton, deleteButton);
    }

    reviewList.append(card);
  });
}
    reviewForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!reviewForm.reportValidity()) return;
      const name = document.getElementById('review-name').value.trim();
      const subject = document.getElementById('review-subject').value.trim();
      const rating = Number(
        document.getElementById('review-rating').value
      );
      const message = document.getElementById('review-message').value.trim();
      if (!name || !message || !Number.isInteger(rating) ||
        rating < 1 || rating > 5) {
        reviewStatus.textContent =
          'Проверьте правильность заполнения полей.';
        return;
      }
      const button = document.getElementById('review-submit');
      button.disabled = true;
      reviewStatus.textContent = 'Отправка отзыва...';
      try {
        const { error } = await supabaseClient
          .from('reviews')
          .insert([{
            display_name: name,
            subject:  subject || null,
            rating: rating,
            message: message
          }]);
        if (error) throw error;
        reviewForm.reset();
        reviewStatus.textContent =
          'Отзыв успешно сохранён! Он появится после проверки.';
        await loadReviews();
      } catch (error) {
        reviewStatus.textContent =
          'Ошибка отправки: ' + error.message;
      } finally {
        button.disabled = false;
      }
    });
    document.getElementById('review-search')
      .addEventListener('input', renderReviews);
    document.getElementById('review-filter')
      .addEventListener('change', renderReviews);
    document.getElementById('review-sort')
      .addEventListener('change', renderReviews);
    document.getElementById('review-refresh')
      .addEventListener('click', loadReviews);
    loadReviews();