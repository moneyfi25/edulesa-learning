
(function () {
  const lessons = window.LESSONS || {};
  const pageKeys = window.PAGE_KEYS || {};
  const page = document.body.dataset.page;

  function getTagClass(category) {
    if (category === 'computer') return 'tag computer';
    if (category === 'homework') return 'tag homework';
    return 'tag spoken';
  }

  function getTagText(category) {
    if (category === 'computer') return 'Computer Learning';
    if (category === 'homework') return 'Homework Practice';
    return 'Spoken English';
  }

  function renderSentenceCards(content) {
    return (content || []).map((item) => `
      <div class="sentence-card">
        <div class="sentence-label">English</div>
        <div class="sentence-english">${item.english}</div>
        <div class="sentence-label">Pronunciation</div>
        <div class="sentence-pronunciation">${item.pronunciation}</div>
        <div class="sentence-label">Meaning</div>
        <div class="sentence-meaning">${item.meaning}</div>
      </div>
    `).join('');
  }

  function renderList(title, items) {
    if (!items || !items.length) return '';
    return `
      <div class="dual-box">
        <strong>${title}</strong>
        <ul class="mini-list">
          ${items.map((x) => `<li>${x}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  function renderLesson(key) {
    const lesson = lessons[key];
    const lessonView = document.getElementById('lessonView');
    if (!lessonView || !lesson) return;

    lessonView.innerHTML = `
      <div class="lesson-top">
        <div class="${getTagClass(lesson.category)}">${getTagText(lesson.category)}</div>
        <h3>${lesson.title}</h3>
        <p>${lesson.bengali}</p>
      </div>

      <div class="dual-box accent-box">
        <strong>Learning goal</strong>
        <div>${lesson.objective || ''}</div>
      </div>

      <div class="dual-box">
        <strong>Easy class instructions</strong>
        <ol class="step-list">
          ${(lesson.steps || []).map((step) => `<li>${step}</li>`).join('')}
        </ol>
      </div>

      <div class="section-subtitle">Weekly sentences</div>
      <div class="sentence-grid">
        ${renderSentenceCards(lesson.content)}
      </div>

      ${renderList('Teacher questions', lesson.questions)}

      <div class="dual-box">
        <strong>Pair practice</strong>
        <div>${lesson.pair || 'Practice in pairs.'}</div>
      </div>

      <div class="split-grid">
        ${renderList('Pronunciation help', lesson.pronunciation)}
        ${renderList('Saturday class plan', lesson.saturday)}
      </div>

      <div class="split-grid">
        ${renderList('Sunday class plan', lesson.sunday)}
        ${renderList('Mon–Fri home practice', lesson.home)}
      </div>

      <div class="dual-box home-box">
        <strong>Teacher note</strong>
        <div>${lesson.tip || ''}</div>
      </div>

      <div class="actions">
        <button class="action-btn primary" id="listenLinesBtn">🔊 Listen English</button>
        <button class="action-btn secondary" id="copyExampleBtn">✍️ Copy Example</button>
      </div>
    `;

    const listenBtn = document.getElementById('listenLinesBtn');
    const copyExampleBtn = document.getElementById('copyExampleBtn');

    if (listenBtn) {
      listenBtn.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) {
          alert('Text-to-speech is not supported in this browser.');
          return;
        }
        const text = (lesson.content || []).map((x) => x.english).join(' ');
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.88;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      });
    }

    if (copyExampleBtn) {
      copyExampleBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(lesson.example || '');
          alert('Example copied.');
        } catch {
          alert('Could not copy example.');
        }
      });
    }
  }

  function renderTopicPage(pageName, elementId) {
    const keys = pageKeys[pageName] || [];
    const host = document.getElementById(elementId);
    if (!host) return;

    keys.forEach((key, index) => {
      const lesson = lessons[key];
      const btn = document.createElement('button');
      btn.className = 'topic-btn';
      btn.innerHTML = `<span class="icon">${lesson.icon || '📘'}</span><span>${lesson.title}</span><small>${pageName === 'spoken' ? 'Weekly lesson' : 'Practice'}</small>`;
      btn.addEventListener('click', () => {
        host.querySelectorAll('.topic-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderLesson(key);
      });
      host.appendChild(btn);

      if (index === 0) {
        btn.classList.add('active');
        renderLesson(key);
      }
    });
  }

  function renderLibraryPage() {
    const weeks = window.WEEK_LIBRARY || [];
    const host = document.getElementById('libraryWeeks');
    const view = document.getElementById('libraryView');
    if (!host || !view) return;

    function renderWeek(week) {
      view.innerHTML = `
        <div class="tag spoken">${week.monthLabel}</div>
        <h3>${week.title}</h3>
        <p>${week.goal}</p>
        <div class="split-grid">
          <div class="day-panel">
            <h4>📅 Saturday Class</h4>
            <ul>${week.saturday.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
          <div class="day-panel">
            <h4>📅 Sunday Class</h4>
            <ul>${week.sunday.map((x) => `<li>${x}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="day-panel" style="margin-top:12px;">
          <h4>🏠 Mon–Fri Home Practice</h4>
          <ul>${week.home.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
        <div class="dual-box" style="margin-top:12px;">
          <strong>Teacher note</strong>
          <div>${week.teacherNote}</div>
        </div>
      `;
    }

    weeks.forEach((week, index) => {
      const btn = document.createElement('button');
      btn.className = 'topic-btn';
      btn.innerHTML = `<span class="icon">${week.icon || '🗓️'}</span><span class="week-card-title">Week ${week.week}</span><small>${week.shortTitle}</small>`;
      btn.addEventListener('click', () => {
        host.querySelectorAll('.topic-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderWeek(week);
      });
      host.appendChild(btn);
      if (index === 0) {
        btn.classList.add('active');
        renderWeek(week);
      }
    });
  }

  function initPracticePage() {
    const topicSelect = document.getElementById('topicSelect');
    const input = document.getElementById('studentInput');
    const studentName = document.getElementById('studentName');
    const languageMode = document.getElementById('languageMode');
    const response = document.getElementById('gptResponse');
    const askBtn = document.getElementById('askGptBtn');
    const fillBtn = document.getElementById('fillExampleBtn');

    if (!topicSelect) return;

    Object.keys(lessons).forEach((key) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = lessons[key].title;
      topicSelect.appendChild(opt);
    });

    function buildDemoResponse() {
      const lesson = lessons[topicSelect.value];
      const name = studentName.value.trim() || 'Student';
      const answer = input.value.trim();
      const mode = languageMode.value;
      if (!answer) {
        response.textContent = 'Please type a student answer first.';
        return;
      }
      const english = `Very good, ${name}.\n\nYou tried:\n${answer}\n\nBetter example:\n${lesson.example || ''}\n\nNow read the weekly sentences aloud 3 times.`;
      const bengali = `খুব ভালো, ${name}.\n\nতুমি চেষ্টা করেছো, এটা সবচেয়ে গুরুত্বপূর্ণ।\nএখন weekly sentence-গুলো ৩ বার জোরে পড়ো এবং আবার practice করো।`;
      response.textContent = mode === 'english' ? english : mode === 'bengali' ? bengali : `${bengali}\n\n${english}`;
    }

    askBtn && askBtn.addEventListener('click', buildDemoResponse);
    fillBtn && fillBtn.addEventListener('click', () => {
      const lesson = lessons[topicSelect.value];
      input.value = lesson.example || '';
    });
  }

  if (page === 'spoken') renderTopicPage('spoken', 'spokenTopics');
  if (page === 'computer') renderTopicPage('computer', 'computerTopics');
  if (page === 'homework') renderTopicPage('homework', 'homeworkTopics');
  if (page === 'resources') renderTopicPage('resources', 'resourceTopics');
  if (page === 'library') renderLibraryPage();
  if (page === 'practice') initPracticePage();
})();
