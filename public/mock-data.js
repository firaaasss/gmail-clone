/* Deterministic mock mailbox generator. No network, seeded PRNG so the demo looks identical every load. */
(function (global) {
  'use strict';

  var USER = { name: 'Firas Abou-Shamalah', email: 'firas.abou-shamalah@bombardier.com' };

  var FOLDERS = [
    { id: 'inbox', name: 'Inbox', icon: '\u2709' },
    { id: 'starred', name: 'Starred', icon: '\u2606' },
    { id: 'snoozed', name: 'Snoozed', icon: '\uD83D\uDD53' },
    { id: 'important', name: 'Important', icon: '\u25B6' },
    { id: 'sent', name: 'Sent', icon: '\u27A4' },
    { id: 'drafts', name: 'Drafts', icon: '\uD83D\uDCC4' },
    { id: 'archive', name: 'All Mail', icon: '\uD83D\uDCE6' },
    { id: 'spam', name: 'Spam', icon: '\u26A0' },
    { id: 'trash', name: 'Trash', icon: '\uD83D\uDDD1' }
  ];

  var LABELS = [
    { id: 'security', name: 'Security', color: '#D6001C' },
    { id: 'flightops', name: 'Flight Ops', color: '#37474f' },
    { id: 'engineering', name: 'Engineering', color: '#1a73e8' },
    { id: 'leadership', name: 'Leadership', color: '#111111' },
    { id: 'hr', name: 'HR & Benefits', color: '#188038' },
    { id: 'finance', name: 'Finance', color: '#7b1fa2' },
    { id: 'vendors', name: 'Vendors', color: '#e37400' },
    { id: 'facilities', name: 'Facilities', color: '#5f6368' }
  ];

  var SENDERS = {
    security: [
      ['Bombardier Security Operations', 'secops@bombardier.com'], ['Threat Intelligence', 'threatintel@bombardier.com'],
      ['Identity & Access Mgmt', 'iam@bombardier.com'], ['Vulnerability Mgmt', 'vulnmgmt@bombardier.com'],
      ['SOC On-Call', 'soc-oncall@bombardier.com'], ['Priya Natarajan', 'pnatarajan@bombardier.com']
    ],
    flightops: [
      ['Global 7500 Program', 'global7500@bombardier.com'], ['Flight Test Center', 'flighttest@bombardier.com'],
      ['Challenger 3500 Ops', 'challenger-ops@bombardier.com'], ['Customer Support & MRO', 'mro-support@bombardier.com']
    ],
    engineering: [
      ['Platform Engineering', 'platform-eng@bombardier.com'], ['Enterprise Architecture', 'ea@bombardier.com'],
      ['Marcus Bell', 'mbell@bombardier.com'], ['Cloud Center of Excellence', 'ccoe@bombardier.com'],
      ['DevOps Guild', 'devops-guild@bombardier.com'], ['Data Platform', 'dataplatform@bombardier.com']
    ],
    leadership: [
      ['Office of the CISO', 'ciso-office@bombardier.com'], ['Executive Communications', 'exec-comms@bombardier.com'],
      ['Dana Whitfield', 'dwhitfield@bombardier.com'], ['Strategy & Transformation', 'strategy@bombardier.com']
    ],
    hr: [
      ['Bombardier People Team', 'people@bombardier.com'], ['Benefits Center', 'benefits@bombardier.com'],
      ['Bombardier Learning', 'learning@bombardier.com'], ['Talent Acquisition', 'talent@bombardier.com']
    ],
    finance: [
      ['Finance Shared Services', 'fss@bombardier.com'], ['Procurement', 'procurement@bombardier.com'],
      ['Travel & Expense', 'expense@bombardier.com'], ['Budget Office', 'budget@bombardier.com']
    ],
    vendors: [
      ['Vendor Risk Management', 'vrm@bombardier.com'], ['Contoso Security', 'account@contoso.example'],
      ['Northwind Cloud', 'success@northwind.example'], ['Fabrikam Networks', 'renewals@fabrikam.example']
    ],
    facilities: [
      ['Dorval Facilities', 'facilities@bombardier.com'], ['IT Service Desk', 'servicedesk@bombardier.com'],
      ['Corporate Real Estate', 'cre@bombardier.com'], ['Parking & Transit', 'transit@bombardier.com']
    ],
    spam: [
      ['Prize Department', 'winner@lucky-draw.example'], ['Crypto Signals', 'alerts@coinsignal.example'],
      ['Invoice Team', 'billing@paynow-secure.example'], ['HR Portal', 'hr-portal@bombardier-payroll-update.example']
    ]
  };

  var SUBJECTS = {
    security: [
      'Weekly threat briefing', 'Phishing simulation results - {month}', 'CVE-2026-{n4} patch status', 'SOC shift handoff notes',
      'MFA enrollment now at {pct}%', 'Zero Trust segmentation: phase {n1} kickoff', 'Incident IR-{n4} post-mortem', 'Privileged access review due',
      'New IOC set loaded into SIEM', 'Pen test findings - {system}', 'Security champions monthly sync', 'EDR agent rollout: wave {n1}'
    ],
    flightops: [
      'Global 7500 MSN 7{n4} flight test readiness', 'Challenger 3500 delivery slot confirmed - MSN 2{n4}', 'Smart Link Plus telemetry anomaly review',
      'Dorval completion center production report - {month}', 'Transport Canada airworthiness bulletin TC-{n4}', 'Wichita MRO hangar schedule update',
      'Global 8000 certification milestone update', 'Weekly fleet dispatch & AOG summary'
    ],
    engineering: [
      'Design review: {system} API gateway', 'Kubernetes upgrade to 1.{n2} scheduled', 'Postmortem: {system} latency spike',
      'RFC: service mesh mTLS by default', 'On-call rotation for {month}', 'Terraform module v{n1}.{n2} released',
      'Data platform ingestion lag resolved', 'Architecture guild - agenda', 'Deprecating legacy auth library', 'CI pipeline flakiness update'
    ],
    leadership: [
      'Q{q} security program update', 'Board deck: cyber risk section - review by {dow}', 'Town hall follow-ups',
      'FY27 planning: security investments', 'Zero Trust roadmap review - {dow} 2pm', 'Leadership offsite logistics',
      'Regulatory update: CISA directive', 'Executive summary: {system} audit'
    ],
    hr: [
      'Open enrollment closes {dow}', 'New course assigned: {course}', 'Your {month} pay statement is available',
      'Performance check-in reminder', 'Referral bonus program refresh', 'Wellness challenge: week {n1}',
      'Holiday schedule for {month}', 'Updated remote work guidelines'
    ],
    finance: [
      'Expense report ER-{n4} approved', 'PO {n4} awaiting your approval', 'Budget variance report - {month}',
      'Contract renewal: {vendor}', 'Travel booking confirmation', 'Q{q} accrual reminder', 'Invoice {n4} paid', 'Cost center realignment'
    ],
    vendors: [
      'Q{q} vendor assessments due', '{vendor} renewal quote', 'Security questionnaire from {vendor}', 'SOC 2 report received: {vendor}',
      'Partner webinar invitation', '{vendor} product roadmap briefing', 'Vendor onboarding: {vendor}', 'Pricing update effective {month}'
    ],
    facilities: [
      'Scheduled maintenance: SSO gateway', 'Dorval campus parking deck closure {dow}', 'Badge access system upgrade',
      'Hangar 4 HVAC maintenance', 'Laptop refresh eligibility', 'Conference room booking changes', 'Shuttle schedule - {month}', 'Printer fleet replacement'
    ],
    spam: [
      'You have WON a $1000 gift card', 'URGENT: payroll update required', 'Invoice overdue - act now', 'Double your crypto in 24 hours',
      'Your mailbox is 99% full', 'Confirm your account to avoid suspension'
    ]
  };

  var BODIES = {
    security: [
      'Team,\n\nHighlights this week: phishing volume down {pct}%, {n1} new IOC sets added to the SIEM, and EDR coverage now at 9{n1}%.\n\nFull report is on the SecOps wiki.\n\n- SecOps',
      'Hi Firas,\n\nSee attached findings. Two highs, four mediums. Remediation owners have been assigned and due dates entered in the tracker.\n\nThanks,\n{first}',
      'Reminder: the quarterly privileged access review is due {dow}. Please certify or revoke each entitlement in the IAM portal.\n\nIdentity & Access Management'
    ],
    flightops: [
      'Flight test window is confirmed for Global 7500 MSN 7{n4} departing Wichita at 08:30 CT.\n\nTelemetry feeds will stream to Smart Link Plus.\n\nFlight Test Center',
      'Customer acceptance flight for Challenger 3500 MSN 2{n4} completed with zero squawks. Handover paperwork is ready.\n\nBombardier Customer Support',
      'Completion center throughput for {month} came in {pct}% ahead of schedule. Hangar allocation for next week is attached.\n\nDorval Operations'
    ],
    engineering: [
      'Hi all,\n\nThe design doc is ready for review. Key decisions: mTLS everywhere, OPA policies at the gateway, and per-tenant rate limits.\n\nComments welcome by {dow}.\n\n{first}',
      'Root cause: connection pool exhaustion after a config push. Fix deployed, dashboards added, runbook updated.\n\nAction items are tracked in the postmortem doc.',
      'The upgrade window is {dow} 01:00-03:00 ET. Expect brief pod restarts; no customer impact anticipated.\n\nPlatform Engineering'
    ],
    leadership: [
      'Firas,\n\nCould you review the cyber risk section of the board deck by {dow}? I want to make sure the Zero Trust milestones are accurately reflected.\n\nThanks,\nDana',
      'Please find the quarterly program update attached. Notable wins: MFA coverage {pct}%, mean time to contain down to {n1} hours.\n\nOffice of the CISO',
      'Reminder: the roadmap review is {dow} at 2pm ET in Dorval conference room 4B. Dial-in details in the calendar invite.'
    ],
    hr: [
      'A new course has been assigned to you: {course}. Please complete it within 30 days.\n\nBombardier Learning',
      'Open enrollment closes {dow}. Review your elections in the Benefits Center to avoid defaulting to last year\'s plan.\n\nBenefits Center',
      'Your {month} pay statement is now available in the People Portal.'
    ],
    finance: [
      'Purchase order {n4} for {vendor} is awaiting your approval. Amount: ${n4}.00.\n\nProcurement',
      'Your expense report ER-{n4} has been approved and will be reimbursed in the next pay cycle.\n\nTravel & Expense',
      'Attached is the {month} budget variance report for the Security cost center. Please review the {pct}% variance on line 4.'
    ],
    vendors: [
      'Hi Firas,\n\nOur renewal quote for the upcoming term is attached. Happy to walk through the pricing tiers whenever convenient.\n\nBest,\n{first}\n{vendor}',
      'Please complete the outstanding Q{q} vendor security assessments by end of month. {n1} assessments remain open.\n\nVendor Risk Management',
      'The SOC 2 Type II report for {vendor} has been received and uploaded to the GRC platform for review.'
    ],
    facilities: [
      'The SSO gateway will undergo maintenance {dow} 01:00-03:00 ET. No action is required.\n\nIT Service Desk',
      'The Dorval campus parking deck level 3 will be closed {dow} for resurfacing. Please use levels 1-2 or the overflow lot.\n\nFacilities',
      'You are eligible for a laptop refresh. Select your model in the Service Desk portal by {dow}.'
    ],
    spam: [
      'Congratulations!!! You have been selected. Click here to claim your reward before it expires!!!',
      'Your payroll information needs to be verified immediately or your next payment will be delayed. Log in here.',
      'Invoice #{n4} is overdue. Download the attached file to view details.'
    ]
  };

  var SENT_TO = [
    ['Dana Whitfield', 'dwhitfield@bombardier.com'], ['Marcus Bell', 'mbell@bombardier.com'], ['Priya Natarajan', 'pnatarajan@bombardier.com'],
    ['Office of the CISO', 'ciso-office@bombardier.com'], ['Platform Engineering', 'platform-eng@bombardier.com'], ['Vendor Risk Management', 'vrm@bombardier.com']
  ];
  var SENT_SUBJECTS = [
    'Re: Zero Trust roadmap review', 'Re: Board deck: cyber risk section', 'Fwd: Pen test findings - {system}', 'Re: Design review: {system} API gateway',
    'Security architecture standards v{n1}.{n2}', 'Re: {vendor} renewal quote', 'Action items from architecture guild', 'Re: Incident IR-{n4} post-mortem'
  ];
  var SENT_BODIES = [
    'Hi {first},\n\nReviewed - looks good. Two comments inline; the mTLS rollout dates should align with the platform upgrade window.\n\nThanks,\nFiras',
    'Thanks for pulling this together. I\'ve updated the milestones for Q{q} and added the segmentation phase {n1} dependency.\n\nFiras',
    'Forwarding for visibility. Let\'s discuss remediation ownership at {dow}\'s sync.\n\nFiras'
  ];
  var DRAFT_SUBJECTS = ['Draft: FY27 security investment memo', 'Notes for town hall Q&A', 'Re: {vendor} renewal quote', 'Zero Trust phase {n1} - open questions', ''];

  var FIRSTS = ['Priya', 'Marcus', 'Dana', 'Alex', 'Jordan', 'Sam', 'Maria', 'Chen'];
  var SYSTEMS = ['Smart Link Plus', 'Avionics Telemetry', 'Dorval Assembly', 'MRO Portal', 'Airworthiness', 'Fleet Dispatch', 'Identity'];
  var VENDORS = ['Contoso Security', 'Northwind Cloud', 'Fabrikam Networks', 'Woodgrove Analytics', 'Tailspin Labs'];
  var COURSES = ['Secure Cloud Foundations', 'Data Privacy Essentials', 'Insider Threat Awareness', 'Leading Hybrid Teams'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOWS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = rng(20260905);
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
  function int(max) { return Math.floor(rand() * max); }
  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }

  function fill(tpl, ctx) {
    return tpl.replace(/\{(\w+)\}/g, function (_, k) {
      switch (k) {
        case 'n1': return String(1 + int(9));
        case 'n2': return pad(int(100), 2);
        case 'n4': return pad(1000 + int(9000), 4);
        case 'n8': return pad(int(1e8), 8);
        case 'pct': return String(5 + int(90));
        case 'q': return String(1 + int(4));
        case 'month': return ctx.month;
        case 'dow': return ctx.dow;
        case 'first': return ctx.first;
        case 'system': return ctx.system;
        case 'vendor': return ctx.vendor;
        case 'course': return ctx.course;
        default: return '';
      }
    });
  }

  function makeContext(date) {
    return {
      month: MONTHS[date.getMonth()], dow: pick(DOWS), first: pick(FIRSTS),
      system: pick(SYSTEMS), vendor: pick(VENDORS), course: pick(COURSES)
    };
  }

  function generate(count) {
    var now = Date.now();
    var msgs = [];
    var labelIds = LABELS.map(function (l) { return l.id; });
    var i;

    // Received mail spread over the last ~90 days, denser toward today.
    for (i = 0; i < count; i++) {
      var ageHours = Math.pow(rand(), 2) * 24 * 90;
      var date = new Date(now - ageHours * 3600e3);
      var isSpam = rand() < 0.07;
      var label = isSpam ? 'spam' : pick(labelIds);
      var sender = pick(SENDERS[label]);
      var ctx = makeContext(date);
      var folder = isSpam ? 'spam' : (rand() < 0.08 ? 'trash' : (rand() < 0.25 ? 'archive' : 'inbox'));
      msgs.push({
        id: 'm' + pad(i, 4),
        from: sender[0], fromEmail: sender[1], to: USER.email,
        subject: fill(pick(SUBJECTS[label]), ctx),
        body: fill(pick(BODIES[label]), ctx),
        date: date,
        folder: folder,
        labels: isSpam ? [] : [label],
        unread: folder === 'inbox' && ageHours < 48 && rand() < 0.6,
        starred: !isSpam && rand() < 0.08,
        important: !isSpam && (label === 'leadership' || label === 'security') && rand() < 0.5,
        snoozed: folder === 'inbox' && rand() < 0.03
      });
    }

    // Sent mail.
    for (i = 0; i < 40; i++) {
      var sdate = new Date(now - Math.pow(rand(), 2) * 24 * 90 * 3600e3);
      var to = pick(SENT_TO);
      var sctx = makeContext(sdate);
      sctx.first = to[0].split(' ')[0];
      msgs.push({
        id: 'sent' + pad(i, 3),
        from: USER.name, fromEmail: USER.email, to: to[1],
        subject: fill(pick(SENT_SUBJECTS), sctx),
        body: fill(pick(SENT_BODIES), sctx),
        date: sdate, folder: 'sent', labels: [], unread: false, starred: rand() < 0.05, important: false, snoozed: false
      });
    }

    // Drafts.
    for (i = 0; i < DRAFT_SUBJECTS.length; i++) {
      var ddate = new Date(now - int(72) * 3600e3);
      var dctx = makeContext(ddate);
      msgs.push({
        id: 'draft' + pad(i, 2),
        from: USER.name, fromEmail: USER.email, to: i % 2 ? pick(SENT_TO)[1] : '',
        subject: fill(DRAFT_SUBJECTS[i], dctx),
        body: fill('Hi {first},\n\nStill working on this - ', dctx),
        date: ddate, folder: 'drafts', labels: [], unread: false, starred: false, important: false, snoozed: false
      });
    }

    return msgs;
  }

  global.MockMail = { USER: USER, FOLDERS: FOLDERS, LABELS: LABELS, generate: generate };
})(window);
