// ── Scroll-to-top ────────────────────────────────────────
const scrollBtn = document.getElementById('scroll-btn');

window.addEventListener('scroll', () => {
  if (scrollBtn) {
    scrollBtn.style.display = window.scrollY > 200 ? 'flex' : 'none';
  }
});

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Mobile nav toggle ────────────────────────────────────
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('navbar-menu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
  });
  // Close menu when a link is tapped
  navMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => navMenu.classList.remove('open'));
  });
}

// ── Theme toggle (color-scheme approach) ─────────────────
// light-dark() CSS function reads the color-scheme property.
// Default is light; toggling sets it to dark.

function getScheme() {
  return localStorage.getItem('colorScheme') || 'dark';
}

function applyScheme(scheme) {
  document.documentElement.style.colorScheme = scheme;
  localStorage.setItem('colorScheme', scheme);

  // Update both toggle buttons (sidebar + mobile navbar)
  const icons = [
    document.getElementById('theme-icon'),
    document.getElementById('theme-icon-sidebar'),
  ];
  icons.forEach((icon) => {
    if (!icon) return;
    icon.className = scheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  });

  const btns = [
    document.getElementById('theme-toggle'),
    document.getElementById('theme-toggle-sidebar'),
  ];
  btns.forEach((btn) => {
    if (!btn) return;
    btn.setAttribute('aria-label', scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  });
}

// Apply on page load
applyScheme(getScheme());

// Wire up both toggle buttons
['theme-toggle', 'theme-toggle-sidebar'].forEach((id) => {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('click', () => {
    applyScheme(getScheme() === 'dark' ? 'light' : 'dark');
  });
});

// ── Text size control ──────────────────────────────────
// Scales the root font size; every size on the site is in rem,
// so the whole page grows with it. The choice persists across pages
// (the <head> script applies it before first paint).
const TEXT_SCALES = ['100', '112.5', '125', '150'];

function applyTextScale(scale) {
  if (!TEXT_SCALES.includes(scale)) scale = '100';
  document.documentElement.style.fontSize = scale === '100' ? '' : scale + '%';
  if (scale === '100') localStorage.removeItem('textScale');
  else localStorage.setItem('textScale', scale);
  document.querySelectorAll('.text-size button').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.scale === scale));
  });
}

applyTextScale(localStorage.getItem('textScale') || '100');

document.querySelectorAll('.text-size button').forEach((btn) => {
  btn.addEventListener('click', () => applyTextScale(btn.dataset.scale));
});

// ── Page table of contents ───────────────────────────
// Lists each page's section titles in the right-hand rail and
// highlights the section currently in view. Shown only when a page
// has at least two sections (CSS hides it below 1300px).
(function () {
  var toc = document.getElementById('page-toc');
  var list = document.getElementById('toc-list');
  var content = document.querySelector('.main-content');
  if (!toc || !list || !content) return;

  var TOP = [
    '.about-section-heading', '.experience-title', '.extracurricular-title',
    '.project-title', '.skill-title', '.teach-title', '.ev-year-label',
    '.pub-title', '.gallery-title',
  ];
  var SUB = ['.skill-subtitle'];
  var headings = content.querySelectorAll(TOP.concat(SUB).join(','));
  if (headings.length < 2) return;

  function labelOf(el) {
    var copy = el.cloneNode(true);
    copy.querySelectorAll('button, [role="group"], [data-toc-ignore]').forEach(function (n) { n.remove(); });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  function slug(text) {
    return 'sec-' + text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  var links = [];
  headings.forEach(function (h) {
    var label = labelOf(h);
    if (!h.id) h.id = slug(label);
    var li = document.createElement('li');
    if (h.matches(SUB.join(','))) li.className = 'toc-sub';
    var a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = label;
    li.appendChild(a);
    list.appendChild(li);
    links.push({ heading: h, link: a });
  });
  toc.hidden = false;

  function update() {
    var current = links[0];
    links.forEach(function (item) {
      // offsetParent is null for hidden sections (e.g. filtered-out years)
      if (item.heading.offsetParent && item.heading.getBoundingClientRect().top < 100) current = item;
    });
    // at the very top, mark the first section
    if (window.scrollY < 10) current = links[0];
    // at the very bottom, mark the last visible section
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
      for (var i = links.length - 1; i >= 0; i--) {
        if (links[i].heading.offsetParent) { current = links[i]; break; }
      }
    }
    links.forEach(function (item) {
      item.link.classList.toggle('toc-active', item === current);
      // drop entries whose section is hidden (e.g. Events filters)
      item.link.parentElement.hidden = !item.heading.offsetParent;
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  // page controls (filters, toggles) can show or hide sections
  document.addEventListener('click', function () { setTimeout(update, 0); });
  update();
})();

// ── Tab key → 4 spaces in tool textareas ────────────────
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Tab' || !e.target.classList.contains('csv-textarea')) return;
  e.preventDefault();
  var ta = e.target, s = ta.selectionStart, end = ta.selectionEnd;
  ta.value = ta.value.substring(0, s) + '    ' + ta.value.substring(end);
  ta.selectionStart = ta.selectionEnd = s + 4;
  ta.dispatchEvent(new Event('input'));
});
