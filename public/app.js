(function () {
  'use strict';

  var USER = MockMail.USER;
  var SIGNATURE = [
    'Firas Abou-Shamalah',
    'firas.abou-shamalah@bombardier.com',
    'Chief Security Architect',
    'Bombardier Aviation HQ',
    '400 Côte-Vertu Road West, Dorval, Québec H4S 1Y9'
  ].join('\n');
  var STORAGE_KEY = 'bombardier-mail-sent';
  var PAGE_SIZE = 50;

  var messages = MockMail.generate(400).concat(loadSent());
  var byId = {};
  messages.forEach(function (m) { byId[m.id] = m; });

  var state = { folder: 'inbox', label: null, viewing: null, page: 0 };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    list: $('mail-list'), view: $('mail-view'), title: $('folder-title'), pager: $('pager'),
    compose: $('compose'), form: $('compose-form'), to: $('to'), subject: $('subject'), body: $('body'),
    toast: $('toast'), toastText: $('toast-text'), sidenav: $('sidenav'), navBackdrop: $('nav-backdrop'),
    accountMenu: $('account-menu'), folders: $('folders'), labels: $('labels')
  };

  $('account-email').textContent = USER.email;
  $('compose-from').textContent = USER.email;
  $('compose-signature').textContent = SIGNATURE;

  function loadSent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw).map(function (m) {
        m.date = new Date(m.date);
        m.folder = m.folder || 'sent';
        m.labels = m.labels || [];
        m.userSent = true;
        return m;
      });
    } catch (e) { return []; }
  }
  function saveSent() {
    var userSent = messages.filter(function (m) { return m.userSent; });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(userSent)); } catch (e) { /* in-memory only */ }
  }

  function formatDate(d) {
    var now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function inScope(m) {
    if (state.label) return m.labels.indexOf(state.label) !== -1 && m.folder !== 'spam' && m.folder !== 'trash';
    switch (state.folder) {
      case 'inbox': return m.folder === 'inbox' && !m.snoozed;
      case 'starred': return m.starred && m.folder !== 'spam' && m.folder !== 'trash';
      case 'snoozed': return m.snoozed && m.folder === 'inbox';
      case 'important': return m.important && m.folder !== 'spam' && m.folder !== 'trash';
      case 'archive': return m.folder !== 'spam' && m.folder !== 'trash' && m.folder !== 'drafts';
      default: return m.folder === state.folder;
    }
  }

  function currentMessages() {
    var q = $('search').value.trim().toLowerCase();
    return messages.filter(inScope).filter(function (m) {
      return !q || (m.subject + ' ' + m.body + ' ' + m.from + ' ' + m.to).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return b.date - a.date; });
  }

  function count(pred) { return messages.filter(pred).length; }

  function renderNav() {
    els.folders.innerHTML = '';
    MockMail.FOLDERS.forEach(function (f) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + f.id;
      a.dataset.folder = f.id;
      a.className = (!state.label && state.folder === f.id) ? 'active' : '';
      var n = '';
      if (f.id === 'inbox') n = count(function (m) { return m.folder === 'inbox' && m.unread && !m.snoozed; });
      else if (f.id === 'drafts') n = count(function (m) { return m.folder === 'drafts'; });
      else if (f.id === 'spam') n = count(function (m) { return m.folder === 'spam'; });
      a.innerHTML = '<span class="folder-icon"></span><span class="folder-name"></span><span class="count"></span>';
      a.querySelector('.folder-icon').textContent = f.icon;
      a.querySelector('.folder-name').textContent = f.name;
      a.querySelector('.count').textContent = n || '';
      li.appendChild(a);
      els.folders.appendChild(li);
    });

    els.labels.innerHTML = '';
    MockMail.LABELS.forEach(function (l) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#label/' + l.id;
      a.dataset.label = l.id;
      a.className = state.label === l.id ? 'active' : '';
      var n = count(function (m) { return m.labels.indexOf(l.id) !== -1 && m.folder === 'inbox' && m.unread; });
      a.innerHTML = '<span class="folder-icon label-dot"></span><span class="folder-name"></span><span class="count"></span>';
      a.querySelector('.label-dot').style.background = l.color;
      a.querySelector('.folder-name').textContent = l.name;
      a.querySelector('.count').textContent = n || '';
      li.appendChild(a);
      els.labels.appendChild(li);
    });
  }

  function scopeTitle() {
    if (state.label) {
      var l = MockMail.LABELS.filter(function (x) { return x.id === state.label; })[0];
      return l ? l.name : state.label;
    }
    var f = MockMail.FOLDERS.filter(function (x) { return x.id === state.folder; })[0];
    return f ? f.name : state.folder;
  }

  function render() {
    renderNav();
    var msgs = currentMessages();
    var pages = Math.max(1, Math.ceil(msgs.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages - 1);
    var start = state.page * PAGE_SIZE;
    var pageMsgs = msgs.slice(start, start + PAGE_SIZE);

    els.title.textContent = scopeTitle();
    els.pager.textContent = msgs.length ? (start + 1) + '-' + (start + pageMsgs.length) + ' of ' + msgs.length : '';
    $('prev-page').disabled = state.page === 0;
    $('next-page').disabled = state.page >= pages - 1;
    document.title = scopeTitle() + ' - ' + USER.email + ' - Bombardier Mail';

    els.list.innerHTML = '';
    if (!msgs.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = state.folder === 'sent' ? 'No sent messages yet.' : 'Nothing here.';
      els.list.appendChild(empty);
    }
    pageMsgs.forEach(function (m) {
      var row = document.createElement('div');
      row.className = 'mail-row' + (m.unread ? ' unread' : '') + (m.starred ? ' starred' : '');
      row.dataset.id = m.id;
      var who = (m.folder === 'sent' || m.folder === 'drafts') ? (m.folder === 'drafts' ? 'Draft' : 'To: ' + m.to) : m.from;
      row.innerHTML =
        '<span class="star" data-star>' + (m.starred ? '\u2605' : '\u2606') + '</span>' +
        '<span class="who"></span>' +
        '<span class="subj"><span class="chips"></span><span class="subj-text"></span> <span class="snippet"></span></span>' +
        '<span class="when"></span>';
      row.querySelector('.who').textContent = who;
      if (m.folder === 'drafts') row.querySelector('.who').classList.add('draft');
      var chips = row.querySelector('.chips');
      m.labels.forEach(function (id) {
        var l = MockMail.LABELS.filter(function (x) { return x.id === id; })[0];
        if (!l) return;
        var chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = l.name;
        chip.style.borderColor = l.color;
        chip.style.color = l.color;
        chips.appendChild(chip);
      });
      row.querySelector('.subj-text').textContent = m.subject || '(no subject)';
      row.querySelector('.snippet').textContent = '- ' + m.body.split('\n').filter(Boolean)[0];
      row.querySelector('.when').textContent = formatDate(m.date);
      els.list.appendChild(row);
    });

    els.list.classList.toggle('hidden', !!state.viewing);
    els.view.classList.toggle('hidden', !state.viewing);
    if (state.viewing) {
      var v = state.viewing;
      $('view-subject').textContent = v.subject || '(no subject)';
      $('view-from').textContent = v.from + ' <' + v.fromEmail + '>';
      $('view-to').textContent = v.to || '(no recipient)';
      $('view-date').textContent = v.date.toLocaleString();
      $('view-body').textContent = v.body;
      var vl = $('view-labels');
      vl.innerHTML = '';
      v.labels.forEach(function (id) {
        var l = MockMail.LABELS.filter(function (x) { return x.id === id; })[0];
        var chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = l.name;
        chip.style.borderColor = l.color;
        chip.style.color = l.color;
        vl.appendChild(chip);
      });
    }
  }

  function openMessage(id) {
    var m = byId[id];
    if (!m) { render(); return; }
    m.unread = false;
    state.viewing = m;
    render();
  }

  function navigate() {
    var hash = (location.hash || '#inbox').slice(1);
    var parts = hash.split('/');
    state.viewing = null;
    var prevScope = state.label ? 'label/' + state.label : state.folder;
    if (parts[0] === 'label') {
      state.label = parts[1] || null;
      state.folder = 'inbox';
      parts = parts.slice(1);
    } else {
      state.label = null;
      state.folder = parts[0] || 'inbox';
    }
    var newScope = state.label ? 'label/' + state.label : state.folder;
    if (newScope !== prevScope) state.page = 0;
    if (parts[1]) { openMessage(parts[1]); return; }
    render();
  }

  function currentScopeHash() {
    return state.label ? '#label/' + state.label : '#' + state.folder;
  }

  // Compose
  function openCompose() {
    els.compose.classList.remove('hidden');
    els.to.focus();
  }
  function closeCompose() {
    els.compose.classList.add('hidden');
    els.form.reset();
  }

  function showToast(text) {
    els.toastText.textContent = text;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { els.toast.classList.add('hidden'); }, 6000);
  }

  function sendMessage(to, subject, body) {
    // Fully mocked: no network request is made anywhere in this app.
    var msg = {
      id: 's' + Date.now(),
      from: USER.name,
      fromEmail: USER.email,
      to: to,
      subject: subject,
      body: body.replace(/\s+$/, '') + '\n\n--\n' + SIGNATURE,
      date: new Date(),
      folder: 'sent',
      labels: [],
      unread: false,
      starred: false,
      important: false,
      snoozed: false,
      userSent: true
    };
    messages.push(msg);
    byId[msg.id] = msg;
    saveSent();
    return msg;
  }

  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var to = els.to.value.trim();
    if (!to) { els.to.focus(); return; }
    var msg = sendMessage(to, els.subject.value.trim(), els.body.value);
    closeCompose();
    $('toast-view').setAttribute('href', '#sent/' + msg.id);
    showToast('Message sent');
    render();
  });

  function closeNavDrawer() {
    els.sidenav.classList.remove('open');
    els.navBackdrop.classList.add('hidden');
  }
  function toggleNav() {
    if (window.matchMedia('(max-width: 800px)').matches) {
      var opening = !els.sidenav.classList.contains('open');
      els.sidenav.classList.toggle('open', opening);
      els.navBackdrop.classList.toggle('hidden', !opening);
    } else {
      els.sidenav.classList.toggle('collapsed');
    }
  }

  // Events
  $('compose-btn').addEventListener('click', function () { closeNavDrawer(); openCompose(); });
  $('fab-compose').addEventListener('click', openCompose);
  $('compose-close').addEventListener('click', closeCompose);
  $('compose-discard').addEventListener('click', closeCompose);
  $('toast-close').addEventListener('click', function () { els.toast.classList.add('hidden'); });
  $('toast-view').addEventListener('click', function () { els.toast.classList.add('hidden'); });
  $('back-btn').addEventListener('click', function () { location.hash = currentScopeHash(); });
  $('refresh-btn').addEventListener('click', render);
  $('prev-page').addEventListener('click', function () { state.page--; render(); els.list.scrollTop = 0; });
  $('next-page').addEventListener('click', function () { state.page++; render(); els.list.scrollTop = 0; });
  $('search').addEventListener('input', function () { state.page = 0; render(); });
  $('menu-btn').addEventListener('click', toggleNav);
  $('nav-close').addEventListener('click', closeNavDrawer);
  $('nav-backdrop').addEventListener('click', closeNavDrawer);
  els.sidenav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeNavDrawer();
  });
  $('account-btn').addEventListener('click', function (e) {
    e.stopPropagation();
    els.accountMenu.classList.toggle('hidden');
  });
  document.addEventListener('click', function (e) {
    if (!els.accountMenu.contains(e.target)) els.accountMenu.classList.add('hidden');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCompose(); closeNavDrawer(); }
    if (e.key === 'c' && els.compose.classList.contains('hidden') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) openCompose();
  });
  els.list.addEventListener('click', function (e) {
    var row = e.target.closest('.mail-row');
    if (!row) return;
    if (e.target.hasAttribute('data-star')) {
      var m = byId[row.dataset.id];
      m.starred = !m.starred;
      saveSent();
      render();
      return;
    }
    location.hash = currentScopeHash() + '/' + row.dataset.id;
  });
  window.addEventListener('hashchange', navigate);

  navigate();
})();
