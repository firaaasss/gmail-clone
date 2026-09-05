(function () {
  'use strict';

  var USER = { name: 'Firas Abou-Shamalah', email: 'fabousha@ups.com' };
  var SIGNATURE = [
    'Firas Abou-Shamalah',
    'fabousha@ups.com',
    'Chief Security Architect',
    'UPS HQ',
    '55 Glenlake Parkway, NE, Atlanta, Georgia 30328'
  ].join('\n');
  var STORAGE_KEY = 'ups-mail-sent';

  var inbox = [
    { id: 'i1', from: 'UPS Security Operations', fromEmail: 'secops@ups.com', to: USER.email, subject: 'Weekly threat briefing', body: 'Team,\n\nAttached is this week\'s threat briefing. Highlights: phishing volume down 12%, two new IOC sets added to the SIEM.\n\n- SecOps', date: hoursAgo(1), unread: true, starred: false },
    { id: 'i2', from: 'Package Tracking', fromEmail: 'tracking@ups.com', to: USER.email, subject: 'Your shipment 1Z999AA10123456784 is out for delivery', body: 'Good news! Your package is on the way and will arrive today by 7:00 PM.', date: hoursAgo(3), unread: true, starred: true },
    { id: 'i3', from: 'Enterprise Architecture', fromEmail: 'ea@ups.com', to: USER.email, subject: 'Zero Trust roadmap review - Thursday 2pm', body: 'Reminder: the Zero Trust roadmap review is Thursday at 2pm ET in Glenlake conference room 4B.', date: hoursAgo(6), unread: false, starred: false },
    { id: 'i4', from: 'IT Service Desk', fromEmail: 'servicedesk@ups.com', to: USER.email, subject: 'Scheduled maintenance: SSO gateway', body: 'The SSO gateway will undergo maintenance Saturday 01:00-03:00 ET. No action is required.', date: daysAgo(1), unread: false, starred: false },
    { id: 'i5', from: 'Vendor Risk Management', fromEmail: 'vrm@ups.com', to: USER.email, subject: 'Q3 vendor assessments due', body: 'Please complete the outstanding Q3 vendor security assessments by end of month.', date: daysAgo(2), unread: false, starred: false },
    { id: 'i6', from: 'UPS Learning', fromEmail: 'learning@ups.com', to: USER.email, subject: 'New course: Secure Cloud Foundations', body: 'A new course has been assigned to you. Complete it within 30 days.', date: daysAgo(4), unread: false, starred: false }
  ];

  var sent = loadSent();
  var state = { folder: 'inbox', viewing: null };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    list: $('mail-list'), view: $('mail-view'), title: $('folder-title'), pager: $('pager'),
    compose: $('compose'), form: $('compose-form'), to: $('to'), subject: $('subject'), body: $('body'),
    toast: $('toast'), toastText: $('toast-text'), sidenav: $('sidenav'), accountMenu: $('account-menu')
  };

  $('account-email').textContent = USER.email;
  $('compose-signature').textContent = SIGNATURE;

  function hoursAgo(h) { return new Date(Date.now() - h * 3600e3); }
  function daysAgo(d) { return hoursAgo(d * 24); }

  function loadSent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw).map(function (m) { m.date = new Date(m.date); return m; });
    } catch (e) { return []; }
  }
  function saveSent() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sent)); } catch (e) { /* in-memory only */ }
  }

  function formatDate(d) {
    var now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function messagesFor(folder) {
    switch (folder) {
      case 'inbox': return inbox;
      case 'sent': return sent;
      case 'starred': return inbox.concat(sent).filter(function (m) { return m.starred; });
      default: return [];
    }
  }

  function render() {
    var folder = state.folder;
    var msgs = messagesFor(folder).slice().sort(function (a, b) { return b.date - a.date; });
    var q = $('search').value.trim().toLowerCase();
    if (q) {
      msgs = msgs.filter(function (m) {
        return (m.subject + ' ' + m.body + ' ' + m.from + ' ' + m.to).toLowerCase().indexOf(q) !== -1;
      });
    }

    document.querySelectorAll('#folders a').forEach(function (a) {
      a.classList.toggle('active', a.dataset.folder === folder);
    });
    els.title.textContent = folder.charAt(0).toUpperCase() + folder.slice(1);
    els.pager.textContent = msgs.length ? '1-' + msgs.length + ' of ' + msgs.length : '';
    $('count-inbox').textContent = inbox.filter(function (m) { return m.unread; }).length || '';
    $('count-sent').textContent = sent.length || '';
    document.title = els.title.textContent + ' - ' + USER.email + ' - UPS Mail';

    els.list.innerHTML = '';
    if (!msgs.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = folder === 'sent' ? 'No sent messages yet.' : 'Nothing here.';
      els.list.appendChild(empty);
    }
    msgs.forEach(function (m) {
      var row = document.createElement('div');
      row.className = 'mail-row' + (m.unread ? ' unread' : '') + (m.starred ? ' starred' : '');
      row.dataset.id = m.id;
      var who = folder === 'sent' ? 'To: ' + m.to : m.from;
      var snippet = m.body.split('\n')[0];
      row.innerHTML =
        '<span class="star" data-star>' + (m.starred ? '\u2605' : '\u2606') + '</span>' +
        '<span class="who"></span>' +
        '<span class="subj"><span class="subj-text"></span> <span class="snippet"></span></span>' +
        '<span class="when"></span>';
      row.querySelector('.who').textContent = who;
      row.querySelector('.subj-text').textContent = m.subject || '(no subject)';
      row.querySelector('.snippet').textContent = '- ' + snippet;
      row.querySelector('.when').textContent = formatDate(m.date);
      els.list.appendChild(row);
    });

    els.list.classList.toggle('hidden', !!state.viewing);
    els.view.classList.toggle('hidden', !state.viewing);
    if (state.viewing) {
      var v = state.viewing;
      $('view-subject').textContent = v.subject || '(no subject)';
      $('view-from').textContent = v.from + ' <' + v.fromEmail + '>';
      $('view-to').textContent = v.to;
      $('view-date').textContent = v.date.toLocaleString();
      $('view-body').textContent = v.body;
    }
  }

  function openMessage(id) {
    var all = inbox.concat(sent);
    var m = all.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    m.unread = false;
    state.viewing = m;
    render();
  }

  function navigate() {
    var hash = (location.hash || '#inbox').slice(1);
    var parts = hash.split('/');
    state.folder = parts[0] || 'inbox';
    state.viewing = null;
    if (parts[1]) { openMessage(parts[1]); return; }
    render();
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
      unread: false,
      starred: false
    };
    sent.unshift(msg);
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

  // Events
  $('compose-btn').addEventListener('click', openCompose);
  $('compose-close').addEventListener('click', closeCompose);
  $('compose-discard').addEventListener('click', closeCompose);
  $('toast-close').addEventListener('click', function () { els.toast.classList.add('hidden'); });
  $('toast-view').addEventListener('click', function () { els.toast.classList.add('hidden'); });
  $('back-btn').addEventListener('click', function () { location.hash = '#' + state.folder; });
  $('refresh-btn').addEventListener('click', render);
  $('search').addEventListener('input', render);
  $('menu-btn').addEventListener('click', function () { els.sidenav.classList.toggle('collapsed'); });
  $('account-btn').addEventListener('click', function (e) {
    e.stopPropagation();
    els.accountMenu.classList.toggle('hidden');
  });
  document.addEventListener('click', function (e) {
    if (!els.accountMenu.contains(e.target)) els.accountMenu.classList.add('hidden');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCompose();
    if (e.key === 'c' && els.compose.classList.contains('hidden') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) openCompose();
  });
  els.list.addEventListener('click', function (e) {
    var row = e.target.closest('.mail-row');
    if (!row) return;
    if (e.target.hasAttribute('data-star')) {
      var m = inbox.concat(sent).filter(function (x) { return x.id === row.dataset.id; })[0];
      m.starred = !m.starred;
      saveSent();
      render();
      return;
    }
    location.hash = '#' + state.folder + '/' + row.dataset.id;
  });
  window.addEventListener('hashchange', navigate);

  navigate();
})();
