// Inline SVG keeps the interface icons self-contained; the logo and pixel spider come from the supplied PDF reference.
// Each key is an icon name; its value is SVG drawing data inserted by the icon() helper.
const iconPaths = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6M23 11h-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  eye: '<path d="M2 12s3.4-6 10-6 10 6 10 6-3.4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l2.2-2.2a5 5 0 0 0-7.1-7.1L11 5M14 11a5 5 0 0 0-7.1 0l-2.2 2.2a5 5 0 0 0 7.1 7.1L13 19"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  sparkles: '<path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16ZM5 2l.5 1.5L7 4l-1.5.5L5 6l-.5-1.5L3 4l1.5-.5L5 2Z"/>',
  party: '<path d="m5 3 14 5-9 12L5 3ZM5 3l4 17M5 3l14 5M3 9l3-2M16 3l1-2M21 14l2 1M2 16l-1 2"/>',
  coffee: '<path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9ZM17 11h2a2 2 0 0 1 0 4h-2M8 3v3M13 3v3"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/>',
};
const icon = (name, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.sparkles}</svg>`;
// Overlay the supplied web PNG on the exact wordmark so it sits in the P like it does on the cover slide.
const wordmark = `<span class="brand-lockup"><img class="brand-wordmark" src="${window.RSVPETE_ASSETS}rsvpete-logo.png" alt="RSVPete" /><img class="brand-p-web" src="${window.RSVPETE_ASSETS}web-insignia.png" alt="" /></span>`;

// Its own strand meets the dark line above the heading; CSS keeps the figure clear of the title text.
const headingSpider = `<span class="heading-spider" aria-hidden="true"><img src="${window.RSVPETE_ASSETS}hanging-spider.png" alt="" /></span>`;

// Dates are stored as YYYY-MM-DD strings. That format is easy to save and sorts chronologically.
const STORAGE_KEY = `rsvpete-prototype-v1:${window.RSVPETE_USER.id}`;
const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const addDaysISO = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// One clearly marked sample event introduces the workspace without filling it with demo records.
const sampleData = {
  events: [
    { id: 'sample-welcome-event', title: 'Sample event: Campus social', host: 'RSVPete example', date: addDaysISO(14), time: '18:30', location: 'Student Centre', category: 'Social', capacity: '40', description: 'This example shows where your public note appears. Create your own event to replace this sample.', theme: 'blue', createdAt: Date.now(), isSample: true },
  ],
  guests: [
    { id: 'sample-guest', eventId: 'sample-welcome-event', name: 'Alex Example', email: 'alex@example.test', status: 'attending', note: 'Example RSVP', updatedAt: Date.now() },
  ],
};

const legacySampleEventIds = new Set(['event-welcome', 'event-study', 'event-winter', 'event-past']);
const legacySampleGuestIds = new Set(['guest-1', 'guest-2', 'guest-3', 'guest-4', 'guest-5', 'guest-6', 'guest-7']);

// Keep organizer-created browser data while replacing the original four demo records with one sample.
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.events) && Array.isArray(saved.guests)) {
      const hadLegacySample = saved.events.some((event) => legacySampleEventIds.has(event.id));
      const events = saved.events.filter((event) => !legacySampleEventIds.has(event.id));
      const eventIds = new Set(events.map((event) => event.id));
      const guests = saved.guests.filter((guest) => !legacySampleGuestIds.has(guest.id) && eventIds.has(guest.eventId));
      const hasOrganizerEvents = events.some((event) => !event.isSample);

      if (hadLegacySample && !hasOrganizerEvents && !events.some((event) => event.isSample)) {
        events.push(structuredClone(sampleData.events[0]));
        guests.push(structuredClone(sampleData.guests[0]));
      }

      return {
        events,
        guests,
        tutorialStep: ['create', 'createInvite', 'share', 'done'].includes(saved.tutorialStep)
          ? saved.tutorialStep
          : hasOrganizerEvents ? 'done' : 'create',
        tutorialEventId: typeof saved.tutorialEventId === 'string' ? saved.tutorialEventId : null,
      };
    }
  } catch (error) { /* Use the sample workspace when storage is unavailable. */ }
  return { ...structuredClone(sampleData), tutorialStep: 'create', tutorialEventId: null };
}

// `state` is the small in-memory model for the whole app. The view fields control what is shown;
// events and guests are the data saved to localStorage.
const currentUser = window.RSVPETE_USER;
const state = { ...loadState(), view: 'events', currentUser, activeEventId: null, eventFilter: 'upcoming', eventSearch: '', guestSearch: '', guestEventFilter: 'all' };
const content = document.querySelector('#app-content');

// Only the event and guest records persist. The current page and search terms reset on refresh.
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ events: state.events, guests: state.guests, tutorialStep: state.tutorialStep, tutorialEventId: state.tutorialEventId })); }
  catch (error) { /* The demo remains usable for this session if storage is blocked. */ }
}

function renderGuideBubble(step, title, message, direction) {
  return `<aside class="guide-bubble guide-bubble-${direction}" role="note"><span class="guide-step">STEP ${step} OF 3</span><strong>${title}</strong><p>${message}</p></aside>`;
}

// Display helpers: escape typed text, format dates, translate statuses, and build totals.
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
// Parse the stored date as local calendar parts to avoid UTC shifting it to the previous day.
function formatDate(iso, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  if (!iso) return '';
  const [year, month, day] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-CA', options).format(new Date(year, month - 1, day));
}
function formatTime(time) {
  if (!time) return '';
  const [hour, minute] = time.split(':').map(Number);
  return new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit' }).format(new Date(2020, 0, 1, hour, minute));
}
// All RSVP totals come from the guest records, so the dashboard and detail page stay consistent.
function eventCounts(eventId) {
  const guests = state.guests.filter((guest) => guest.eventId === eventId);
  return { attending: guests.filter((guest) => guest.status === 'attending').length, maybe: guests.filter((guest) => guest.status === 'maybe').length, declined: guests.filter((guest) => guest.status === 'declined').length, total: guests.length };
}
function getActiveEvent() { return state.events.find((event) => event.id === state.activeEventId); }
// Saved status values stay simple; these helpers translate them into friendly labels and CSS classes.
function statusLabel(status) { return ({ attending: 'Going', maybe: 'Maybe', declined: 'Can’t make it' })[status] || 'Awaiting reply'; }
function statusClass(status) { return ({ attending: 'attending', maybe: 'maybe', declined: 'declined' })[status] || ''; }
// Build a link that re-opens this same HTML page with enough information to find the event.
function getInviteUrl(eventId) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('event', eventId);
  url.searchParams.set('invite', '1');
  return url.toString();
}
function guestAvatar(name) { return escapeHtml(name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()); }
function sortEvents(events) { return [...events].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)); }
function isUpcomingEvent(event) { return new Date(`${event.date}T${event.time || '00:00'}`).getTime() > Date.now(); }

// This card is present in the HTML at all times; CSS reveals it on desktop hover/focus,
// while the small touch button toggles it on phones.
function renderCreatePreview() {
  return `<div class="hover-preview create-hover-preview" id="create-event-preview" role="region" aria-label="Create event preview"><div class="create-preview-head"><span class="preview-burst">01</span><div><strong>Your event, one page</strong><small>A peek at what you’ll set up</small></div></div><div class="mini-form-preview"><div class="mini-field"><span>EVENT NAME</span><b>Your Event</b></div><div class="mini-field-row"><div class="mini-field"><span>DATE</span><b>Pick a day</b></div><div class="mini-field"><span>WHERE</span><b>Add a place</b></div></div><div class="mini-link-preview"><i></i><i></i><i></i><span>One invite link for everyone</span></div></div></div>`;
}

// Keep the parts outside the page body (breadcrumb, selected nav item, event count) in sync.
function syncChrome() {
  const names = { auth: 'Sign in', events: 'Events', guests: 'Guest list', create: 'Create event', detail: 'Event details', invite: 'Event invite' };
  document.querySelector('#breadcrumb-current').textContent = names[state.view] || 'Events';
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('is-active', button.dataset.view === (state.view === 'detail' ? 'events' : state.view)));
  const upcomingCount = state.events.filter(isUpcomingEvent).length;
  document.querySelector('#nav-event-count').textContent = upcomingCount;
  const noOrganizerChrome = state.view === 'invite';
  document.querySelector('.sidebar').hidden = noOrganizerChrome;
  document.querySelector('.topbar').hidden = noOrganizerChrome;
  document.querySelector('.app-footer').hidden = noOrganizerChrome;
  document.querySelector('.main-column').classList.toggle('auth-mode', state.view === 'auth');

  const displayName = state.currentUser.username;
  const email = state.currentUser.email;
  document.querySelector('#current-user-label').textContent = email;
  document.querySelector('#current-user-avatar').textContent = displayName.slice(0, 1).toUpperCase();
  document.querySelector('#current-profile-name').textContent = displayName;
  document.querySelector('#current-profile-email').textContent = email;
  document.querySelector('.signout-button').hidden = !state.currentUser;
}

// Convert one event record into one dashboard card. The card buttons carry IDs for click handling below.
function renderEventCard(event) {
  const counts = eventCounts(event.id);
  const guests = state.guests.filter((guest) => guest.eventId === event.id && guest.status === 'attending').slice(0, 4);
  const avatars = guests.length ? guests.map((guest) => `<span title="${escapeHtml(guest.name)}">${guestAvatar(guest.name)}</span>`).join('') : '<span>+</span>';
  return `<article class="event-card">
    <div class="event-card-cover theme-${escapeHtml(event.theme || 'rose')}">
      <span class="cover-kicker">${escapeHtml(event.category || 'Campus event')}</span>
      <span class="cover-symbol">${icon(event.category === 'Hangout' ? 'coffee' : event.category === 'Networking' ? 'users' : 'party')}</span>
      <span class="event-tag">${event.isSample ? 'Sample event' : isUpcomingEvent(event) ? 'Invite ready' : 'Past event'}</span>
    </div>
    <div class="event-card-body">
      <div class="event-date-row">${icon('calendar', 12)}<span>${escapeHtml(formatDate(event.date))} · ${escapeHtml(formatTime(event.time))}</span></div>
      <h3>${escapeHtml(event.title)}</h3>
      <div class="event-place">${icon('pin', 12)}<span>${escapeHtml(event.location)}</span></div>
      <div class="event-card-bottom">
        <div class="attendee-stack">${avatars}<span class="attendee-caption">${counts.attending} going · ${counts.maybe} maybe</span></div>
        <div class="card-actions">
          <button class="icon-button" title="Preview invite" aria-label="Preview ${escapeHtml(event.title)} invite" data-action="preview-invite" data-id="${escapeHtml(event.id)}">${icon('eye', 15)}</button>
          <button class="icon-button" title="Event details" aria-label="Open ${escapeHtml(event.title)} details" data-action="open-event" data-id="${escapeHtml(event.id)}">${icon('chevron', 15)}</button>
          <button class="icon-button" title="Delete event" aria-label="Delete ${escapeHtml(event.title)}" data-action="delete-event" data-id="${escapeHtml(event.id)}">${icon('trash', 15)}</button>
        </div>
      </div>
    </div>
  </article>`;
}

// Dashboard view: calculate headline numbers, filter/sort events, then build the page from templates.
function renderDashboard() {
  const upcoming = state.events.filter(isUpcomingEvent);
  const upcomingEventIds = new Set(upcoming.map((event) => event.id));
  const upcomingGuests = state.guests.filter((guest) => upcomingEventIds.has(guest.eventId));
  const going = upcomingGuests.filter((guest) => guest.status === 'attending').length;
  const awaiting = upcomingGuests.filter((guest) => guest.status === 'maybe').length;
  let filtered = state.events.filter((event) => {
    if (state.eventFilter === 'upcoming' && !isUpcomingEvent(event)) return false;
    if (state.eventFilter === 'past' && isUpcomingEvent(event)) return false;
    const query = state.eventSearch.toLowerCase();
    return !query || `${event.title} ${event.location} ${event.category}`.toLowerCase().includes(query);
  });
  filtered = sortEvents(filtered);
  const cards = filtered.map(renderEventCard).join('') || `<div class="empty-state"><div class="empty-illustration">${icon('calendar', 22)}</div><h3>${state.eventSearch ? 'No matches found' : state.eventFilter === 'past' ? 'No past events yet' : 'Your next event starts here'}</h3><p>${state.eventSearch ? 'Try a different search to find the event you have in mind.' : 'Create an event and give everyone one simple link to RSVP.'}</p>${state.eventFilter !== 'past' ? `<button class="primary-button button-small" data-action="go-view" data-view="create">${icon('plus', 14)} Create event</button>` : ''}</div>`;
  const createGuide = state.tutorialStep === 'create'
    ? renderGuideBubble('1', 'Start with Create event', 'Add the event details first. Then RSVPete can make its invite page.', 'down')
    : '';
  content.innerHTML = `<section class="page-heading${createGuide ? ' page-heading-guided' : ''}"><div><p class="eyebrow">EVENT DESK</p><h1>Your events${headingSpider}</h1><p>Plan once. Bring everyone together.</p></div><div class="preview-wrap create-preview-wrap"><button class="primary-button" data-action="go-view" data-view="create">${icon('plus', 16)} Create event</button>${createGuide}<button class="preview-toggle-button" data-action="toggle-create-preview" aria-expanded="false" aria-controls="create-event-preview">Preview</button>${renderCreatePreview()}</div></section>
    <section class="welcome-band"><div class="welcome-copy"><p class="eyebrow">A LITTLE LESS CHAOS</p><h2>Good plans are better when everyone’s in.</h2><p>Create your event, send one invite, and let RSVPete keep the guest list tidy.</p></div><div class="welcome-actions"><button class="primary-button" data-action="go-view" data-view="create">${icon('plus', 16)} Start an event</button></div><div class="web-motif" aria-hidden="true"><i class="web-line"></i><i class="web-line two"></i></div></section>
    <section class="stats-grid" aria-label="Event summary">
      <article class="stat-card"><span class="stat-icon">${icon('calendar')}</span><div class="stat-copy"><span class="stat-label">Upcoming events</span><strong class="stat-value">${upcoming.length}</strong></div><span class="stat-hint">On your calendar</span></article>
      <article class="stat-card"><span class="stat-icon red">${icon('users')}</span><div class="stat-copy"><span class="stat-label">Guests going</span><strong class="stat-value">${going}</strong></div><span class="stat-hint">Across upcoming events</span></article>
      <article class="stat-card"><span class="stat-icon gold">${icon('clock')}</span><div class="stat-copy"><span class="stat-label">Still deciding</span><strong class="stat-value">${awaiting}</strong></div><span class="stat-hint">Maybe responses</span></article>
    </section>
    <section><div class="section-heading"><h2>All your plans <span class="sub-count">${filtered.length} events</span></h2><div class="event-tools"><label class="search-box">${icon('search', 14)}<input type="search" placeholder="Find an event..." aria-label="Search events" value="${escapeHtml(state.eventSearch)}" data-input="event-search"></label><select class="filter-select" aria-label="Filter events" data-change="event-filter"><option value="upcoming" ${state.eventFilter === 'upcoming' ? 'selected' : ''}>Upcoming</option><option value="all" ${state.eventFilter === 'all' ? 'selected' : ''}>All events</option><option value="past" ${state.eventFilter === 'past' ? 'selected' : ''}>Past</option></select></div></div><div class="event-grid">${cards}</div></section>`;
}

// Organizer form. Native HTML validation handles required fields before createEvent receives the submit.
function renderCreate() {
  const inviteGuide = state.tutorialStep === 'createInvite'
    ? renderGuideBubble('2', 'Create the invite', 'Fill in the required event details, then press Create invite. You can add a public note for guests too.', 'up')
    : '';
  content.innerHTML = `<section class="page-heading"><div><p class="eyebrow">MAKE A PLAN</p><h1>Create an event${headingSpider}</h1><p>Start with the details. You can share the invite as soon as it’s ready.</p></div></section>
    <div class="form-layout"><form class="form-card" id="create-event-form"><h2 class="form-section-title">The important bits</h2><div class="form-grid">
      <div class="field full"><label for="event-title">Event name</label><input id="event-title" name="title" maxlength="70" placeholder="e.g. Welcome back, Montréal" required /></div>
      <div class="field"><label for="event-host">Hosted by</label><input id="event-host" name="host" maxlength="50" value="Campus Creatives" required /></div>
      <div class="field"><label for="event-category">Type of event</label><select id="event-category" name="category"><option>Social</option><option>Hangout</option><option>Networking</option><option>Workshop</option><option>Fundraiser</option><option>Other</option></select></div>
      <div class="field"><label for="event-date">Date</label><input id="event-date" name="date" type="date" min="${todayISO()}" value="${addDaysISO(14)}" required /></div>
      <div class="field"><label for="event-time">Start time</label><input id="event-time" name="time" type="time" value="18:30" required /></div>
      <div class="field full"><label for="event-location">Where</label><input id="event-location" name="location" maxlength="100" placeholder="Venue, address, or online" required /></div>
      <div class="field full"><label for="event-capacity">Guest limit <span class="optional">(optional)</span></label><input id="event-capacity" name="capacity" type="number" min="1" max="9999" placeholder="Leave blank for no limit" /><span class="field-hint">This helps guests know if space is limited.</span></div>
      <div class="field full"><label for="event-description">Public note for invite guests <span class="optional">(optional)</span></label><textarea id="event-description" name="description" maxlength="500" placeholder="What should guests know before they RSVP?"></textarea><span class="field-hint">This note appears on the public invite page.</span></div>
    </div><hr class="form-divider" /><div class="form-actions"><button class="secondary-button" type="button" data-action="go-view" data-view="events">Cancel</button><div class="guide-target create-guide-target"><button class="primary-button" type="submit">Create invite ${icon('arrow', 15)}</button>${inviteGuide}</div></div></form>
    <aside class="help-card"><span class="stat-icon red">${icon('sparkles')}</span><h3>Then you’re ready to share</h3><p>Your event gets a single RSVP page and a live guest list. Try the whole flow right here.</p><div class="help-steps"><div class="help-step"><b>1</b><span>Add the event details</span></div><div class="help-step"><b>2</b><span>Copy the invite link</span></div><div class="help-step"><b>3</b><span>See replies as they come in</span></div></div></aside></div>`;
  document.querySelector('#create-event-form').addEventListener('submit', createEvent);
  document.querySelector('#event-title').focus();
}

// Turn the form fields into an event record, save it, and move straight to its detail page.
function createEvent(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const newEvent = {
    id: `event-${Date.now().toString(36)}`,
    title: String(form.get('title')).trim(), host: String(form.get('host')).trim(),
    category: String(form.get('category')), date: String(form.get('date')), time: String(form.get('time')),
    location: String(form.get('location')).trim(), capacity: String(form.get('capacity')).trim(),
    description: String(form.get('description')).trim(), theme: ['rose', 'blue', 'gold', 'red'][state.events.length % 4], createdAt: Date.now(),
  };
  state.events.push(newEvent);
  state.activeEventId = newEvent.id;
  state.view = 'detail';
  if (state.tutorialStep === 'createInvite') {
    state.tutorialStep = 'share';
    state.tutorialEventId = newEvent.id;
  }
  saveState();
  render(true);
  showToast('Your event invite is ready.');
}

function deleteEvent(eventId) {
  const event = state.events.find((item) => item.id === eventId);
  if (!event || !window.confirm(`Delete "${event.title}" and its RSVP replies? This cannot be undone.`)) return;
  state.events = state.events.filter((item) => item.id !== eventId);
  state.guests = state.guests.filter((guest) => guest.eventId !== eventId);
  if (state.tutorialStep === 'share' && state.tutorialEventId === eventId) {
    state.tutorialStep = 'create';
    state.tutorialEventId = null;
  }
  state.activeEventId = null;
  state.view = 'events';
  saveState();
  render(true);
  showToast('Event and its RSVP replies deleted.');
}

// Shared table-row template used by the per-event and all-events guest lists.
function renderGuestRows(guests) {
  if (!guests.length) return '<tr><td colspan="4" class="table-empty">No guest replies yet. Share the invite to get things started.</td></tr>';
  return guests.map((guest) => `<tr><td><div class="guest-name"><span class="guest-avatar">${guestAvatar(guest.name)}</span>${escapeHtml(guest.name)}</div></td><td>${escapeHtml(guest.email)}</td><td><span class="status-pill ${statusClass(guest.status)}">${statusLabel(guest.status)}</span></td><td>${guest.note ? escapeHtml(guest.note) : '<span style="color:#a0a8b4">—</span>'}</td></tr>`).join('');
}

// Event detail view: summarize one event and show the replies attached to its ID.
function renderDetail() {
  const event = getActiveEvent();
  if (!event) { state.view = 'events'; return renderDashboard(); }
  const counts = eventCounts(event.id);
  const guests = state.guests.filter((guest) => guest.eventId === event.id).sort((a, b) => b.updatedAt - a.updatedAt);
  const capacity = Number(event.capacity) || 0;
  const shareGuide = state.tutorialStep === 'share' && state.tutorialEventId === event.id
    ? renderGuideBubble('3', 'Share the link', 'Copy it, then paste it into a text, email, or group chat. This prototype keeps event data on this device, so guests on other devices cannot RSVP yet.', 'down')
    : '';
  content.innerHTML = `<section class="page-heading"><button class="quiet-button" data-action="go-view" data-view="events">← Back to events</button><span></span></section>
    <section class="detail-hero"><div class="detail-hero-copy"><p class="eyebrow">${escapeHtml(event.category)} · ${escapeHtml(formatDate(event.date))}</p><h1>${escapeHtml(event.title)}</h1><p>${icon('pin', 13)} ${escapeHtml(event.location)} &nbsp; · &nbsp; ${icon('clock', 13)} ${escapeHtml(formatTime(event.time))}</p></div><div class="detail-actions"><button class="secondary-button button-small" data-action="preview-invite" data-id="${escapeHtml(event.id)}">${icon('eye', 14)} Preview invite</button><button class="secondary-button button-small" data-action="copy-link" data-id="${escapeHtml(event.id)}">${icon('link', 14)} Copy invite link</button><button class="danger-button button-small" data-action="delete-event" data-id="${escapeHtml(event.id)}">${icon('trash', 14)} Delete event</button></div></section>
    <section class="detail-metrics"><article class="detail-metric"><span>Going</span><strong>${counts.attending}</strong></article><article class="detail-metric"><span>Maybe</span><strong>${counts.maybe}</strong></article><article class="detail-metric"><span>Can’t make it</span><strong>${counts.declined}</strong></article><article class="detail-metric"><span>Space remaining</span><strong>${capacity ? Math.max(capacity - counts.attending, 0) : '—'}</strong></article></section>
    <section class="panel-card"><div class="panel-card-head"><div><h2>Guest list</h2><p>${guests.length} ${guests.length === 1 ? 'reply' : 'replies'} · Updates as guests respond</p></div><button class="quiet-button button-small" data-action="go-view" data-view="guests">View all guests ${icon('arrow', 13)}</button></div><div class="guest-table-wrap"><table class="guest-table"><thead><tr><th>Name</th><th>Email</th><th>Response</th><th>Note</th></tr></thead><tbody>${renderGuestRows(guests)}</tbody></table></div></section>
    <div class="copy-row ${shareGuide ? 'share-guide-target' : ''}"><code>${escapeHtml(getInviteUrl(event.id))}</code><button class="secondary-button button-small" data-action="copy-link" data-id="${escapeHtml(event.id)}">${icon('link', 13)} Copy link</button>${shareGuide}</div>`;
}

// Guest-list view: apply the event/search filters once, then reuse that same group for cards and table.
function renderGuestList() {
  const selected = state.guestEventFilter;
  const events = sortEvents(state.events);
  const selectedEvent = state.events.find((event) => event.id === selected);
  const query = state.guestSearch.toLowerCase();
  const filtered = state.guests.filter((guest) => {
    const event = state.events.find((item) => item.id === guest.eventId);
    return (!selectedEvent || guest.eventId === selected) && (!query || `${guest.name} ${guest.email} ${event?.title || ''}`.toLowerCase().includes(query));
  }).sort((a, b) => b.updatedAt - a.updatedAt);
  const totalReplies = filtered;
  const goingReplies = filtered.filter((guest) => guest.status === 'attending');
  const maybeReplies = filtered.filter((guest) => guest.status === 'maybe');
  const rows = filtered.map((guest) => {
    const event = state.events.find((item) => item.id === guest.eventId);
    return `<tr><td><div class="guest-name"><span class="guest-avatar">${guestAvatar(guest.name)}</span>${escapeHtml(guest.name)}</div></td><td>${escapeHtml(guest.email)}</td><td><span class="status-pill ${statusClass(guest.status)}">${statusLabel(guest.status)}</span></td><td>${escapeHtml(event?.title || 'Event')}</td><td>${escapeHtml(formatDate(event?.date, { month: 'short', day: 'numeric' }) || '')}</td></tr>`;
  }).join('') || '<tr><td colspan="5" class="table-empty">No guest replies match this view yet.</td></tr>';
  content.innerHTML = `<section class="page-heading"><div><p class="eyebrow">THE PEOPLE</p><h1>Guest list${headingSpider}</h1><p>Every response, gathered in one place.</p></div></section>
    <section class="stats-grid guest-stat-grid" aria-label="Guest response summaries">${renderGuestStat('Total replies', totalReplies, 'users', 'red', 'Every RSVP')}${renderGuestStat('Going', goingReplies, 'check', '', 'Confirmed guests')}${renderGuestStat('Maybe', maybeReplies, 'clock', 'gold', 'Still deciding')}</section>
    <div class="guest-list-header"><select class="guest-event-select" aria-label="Filter by event" data-change="guest-event-filter"><option value="all">All events</option>${events.map((event) => `<option value="${escapeHtml(event.id)}" ${selected === event.id ? 'selected' : ''}>${escapeHtml(event.title)}</option>`).join('')}</select><label class="search-box">${icon('search', 14)}<input type="search" placeholder="Search names or events..." aria-label="Search guests" value="${escapeHtml(state.guestSearch)}" data-input="guest-search"></label></div>
    <section class="panel-card"><div class="panel-card-head"><div><h2>All replies</h2><p>Guests are grouped by the event they’re joining.</p></div></div><div class="guest-table-wrap"><table class="guest-table"><thead><tr><th>Name</th><th>Email</th><th>Response</th><th>Event</th><th>Date</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

// A summary card plus its hover/focus preview. The preview intentionally shows no more than ten people.
function renderGuestStat(label, guests, iconName, tone, subtitle) {
  const previewId = `preview-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const entries = guests.slice(0, 10).map((guest) => `<li><span class="guest-preview-avatar">${guestAvatar(guest.name)}</span><span class="guest-preview-copy"><strong>${escapeHtml(guest.name)}</strong><small>${escapeHtml(guest.email)}</small></span></li>`).join('');
  const previewContent = guests.length
    ? `<ul class="guest-preview-list">${entries}</ul>${guests.length > 10 ? `<div class="guest-preview-foot">Showing 10 of ${guests.length} replies</div>` : `<div class="guest-preview-foot">${guests.length} ${guests.length === 1 ? 'reply' : 'replies'}</div>`}`
    : `<div class="guest-preview-empty">No ${label.toLowerCase()} yet.</div>`;
  return `<article class="stat-card has-preview" tabindex="0" aria-describedby="${previewId}" aria-label="${escapeHtml(label)}: ${guests.length}. Focus or hover to preview guests"><span class="stat-icon ${tone}">${icon(iconName)}</span><div class="stat-copy"><span class="stat-label">${escapeHtml(label)}</span><strong class="stat-value">${guests.length}</strong></div><span class="stat-hint">${escapeHtml(subtitle)} · hover to preview</span><button class="guest-preview-toggle" data-action="toggle-guest-preview" aria-expanded="false" aria-controls="${previewId}">Preview guests</button><div class="hover-preview guest-hover-preview" id="${previewId}" role="region" aria-label="${escapeHtml(label)} guest preview"><div class="guest-preview-head"><div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(subtitle)}</small></div><span>${guests.length}</span></div>${previewContent}</div></article>`;
}

// Attendee-facing invite view. The same event record used by the organizer view fills this page.
function renderInvite() {
  const event = getActiveEvent();
  if (!event) {
    content.innerHTML = `<div class="not-found"><div class="empty-illustration">${icon('search', 22)}</div><h1>This invite took a wrong turn</h1><p>We couldn’t find that event. Ask the organizer to share a fresh invite link.</p><button class="secondary-button" data-action="leave-invite">Back to the event desk</button></div>`;
    return;
  }
  const existing = state.guests.find((guest) => guest.eventId === event.id && guest.email === state.prefillEmail);
  content.innerHTML = `<div class="guest-page"><div class="guest-topline"><div class="guest-brand">${wordmark}</div><button class="quiet-button" data-action="leave-invite">${icon('close', 14)} Back to organizer</button></div>
    <article class="invite-shell"><div class="invite-cover theme-${escapeHtml(event.theme || 'rose')}"><span class="cover-sticker">${escapeHtml(event.category)} · YOU’RE INVITED</span></div><div class="invite-content">
      <div class="invite-heading-row"><div><p class="eyebrow">${escapeHtml(event.host || 'Your host')} invites you</p><h1>${escapeHtml(event.title)}</h1></div><span class="invite-kind">RSVPete event</span></div>
      <div class="invite-meta"><span>${icon('calendar', 14)}${escapeHtml(formatDate(event.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))}</span><span>${icon('clock', 14)}${escapeHtml(formatTime(event.time))}</span><span>${icon('pin', 14)}${escapeHtml(event.location)}</span></div>
      ${event.description ? `<p class="invite-description">${escapeHtml(event.description)}</p>` : ''}<hr class="invite-divider" />
      <form class="invite-form" id="rsvp-form"><h2 class="rsvp-title">Can you make it?</h2><p class="rsvp-intro">Let your host know. You can update your response later.</p><div class="choice-grid" role="group" aria-label="Choose your RSVP response">
        <button type="button" class="choice-button" data-action="select-rsvp" data-status="attending" aria-pressed="${existing?.status === 'attending'}">${icon('check', 14)} I’m going</button>
        <button type="button" class="choice-button" data-action="select-rsvp" data-status="maybe" aria-pressed="${existing?.status === 'maybe'}">${icon('clock', 14)} Maybe</button>
        <button type="button" class="choice-button" data-action="select-rsvp" data-status="declined" aria-pressed="${existing?.status === 'declined'}">${icon('close', 14)} Can’t make it</button>
      </div><input type="hidden" name="status" value="${escapeHtml(existing?.status || '')}" /><div class="form-grid">
        <div class="field"><label for="guest-name">Your name</label><input id="guest-name" name="name" maxlength="60" autocomplete="name" value="${escapeHtml(existing?.name || '')}" placeholder="First and last name" required /></div>
        <div class="field"><label for="guest-email">Email address</label><input id="guest-email" name="email" type="email" maxlength="120" autocomplete="email" value="${escapeHtml(existing?.email || '')}" placeholder="you@example.com" required /></div>
        <div class="field full"><label for="guest-note">A note for the host <span class="optional">(optional)</span></label><textarea id="guest-note" name="note" maxlength="240" placeholder="Anything the organizer should know?">${escapeHtml(existing?.note || '')}</textarea></div>
      </div><div class="invite-submit-row"><small>Your details are shared with the event organizer so they can plan for guests.</small><button class="primary-button" type="submit">Send my RSVP ${icon('arrow', 15)}</button></div><div class="invite-success" id="rsvp-success" role="status"></div></form>
    </div></article><p style="text-align:center;color:#99a2af;font-size:9px;margin:13px 0 0">A little more together, with RSVPete.</p></div>`;
  document.querySelector('#rsvp-form').addEventListener('submit', submitRsvp);
}

// Save a response by event + email. If that person already replied, update their existing record.
function submitRsvp(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const status = String(form.get('status'));
  if (!['attending', 'maybe', 'declined'].includes(status)) {
    showToast('Choose a response before sending your RSVP.');
    return;
  }
  const name = String(form.get('name')).trim();
  const email = String(form.get('email')).trim().toLowerCase();
  const note = String(form.get('note')).trim();
  const eventId = state.activeEventId;
  const existing = state.guests.find((guest) => guest.eventId === eventId && guest.email.toLowerCase() === email);
  if (existing) Object.assign(existing, { name, status, note, updatedAt: Date.now() });
  else state.guests.push({ id: `guest-${Date.now().toString(36)}`, eventId, name, email, status, note, updatedAt: Date.now() });
  state.prefillEmail = email;
  saveState();
  const message = document.querySelector('#rsvp-success');
  message.textContent = `Thanks, ${name.split(' ')[0]} — your response is ${statusLabel(status).toLowerCase()}. You can update it any time from this invite.`;
  message.classList.add('is-visible');
  message.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showToast('RSVP saved for this event.');
}

// Spider-Man is a separate transition illustration; the smaller hanging spider remains on page headings.
const swingHero = `<svg class="swing-hero" viewBox="0 0 170 138" aria-hidden="true">
  <path class="swing-thread" d="M135 0 C132 20 119 36 105 52" />
  <g class="swing-body">
    <path class="swing-blue" d="M82 77 Q71 90 58 101 L43 112 Q38 117 43 121 L49 120 Q57 117 67 111 L91 97 Q104 88 106 77Z"/>
    <path class="swing-blue" d="M94 82 Q108 89 121 98 L139 101 Q146 102 146 107 Q145 112 138 113 L117 112 Q103 109 88 102 L77 94Z"/>
    <path class="swing-blue" d="M86 58 Q73 52 61 47 L48 50 Q43 51 41 47 Q40 43 46 41 L63 38 Q76 39 91 46Z"/>
    <path class="swing-blue" d="M94 56 Q105 49 114 44 L126 47 Q131 49 133 45 Q134 41 129 39 L115 34 Q105 35 90 44Z"/>
    <path class="swing-red" d="M79 49 Q87 43 99 48 L108 62 L101 83 Q94 91 82 84 L74 69Z"/>
    <path class="swing-red" d="M82 50 Q87 44 95 45 L103 50 Q99 55 92 57 Q86 55 82 50Z"/>
    <ellipse class="swing-red" cx="92" cy="39" rx="12" ry="14" transform="rotate(-18 92 39)"/>
    <path class="swing-lens" d="M83 36 Q88 31 91 34 L87 39Z"/><path class="swing-lens" d="M94 32 Q100 31 102 35 L97 38Z"/>
    <path class="swing-red" d="M42 45 Q37 43 36 39 L40 36 Q43 39 47 39Z"/><path class="swing-red" d="M128 42 Q132 40 136 38 L140 41 Q136 46 131 47Z"/>
    <path class="swing-web" d="M84 57l14 17M99 55 82 75M83 63l17-1M86 70l12-9M88 75l8-15M91 58q5 2 6 7M85 68q7 1 11 6"/>
  </g>
</svg>`;

// Add the moving illustration above the new view. CSS also wipes the new content in from left to right.
function runPageTransition() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.querySelector('#comic-transition');
  layer.innerHTML = `<div class="comic-swipe"></div>${swingHero}`;
  layer.classList.remove('is-active');
  void layer.offsetWidth;
  layer.classList.add('is-active');
  window.setTimeout(() => layer.classList.remove('is-active'), 980);
}

// One router for the prototype: render the requested page, then optionally play the comic reveal.
function render(animate = false) {
  syncChrome();
  if (state.view === 'events') renderDashboard();
  else if (state.view === 'create') renderCreate();
  else if (state.view === 'detail') renderDetail();
  else if (state.view === 'guests') renderGuestList();
  else if (state.view === 'invite') renderInvite();
  if (animate) {
    content.classList.remove('page-reveal');
    void content.offsetWidth;
    content.classList.add('page-reveal');
    content.addEventListener('animationend', () => content.classList.remove('page-reveal'), { once: true });
    runPageTransition();
  }
}

// Short-lived feedback for actions such as saving an RSVP or copying a link.
function showToast(message) {
  const region = document.querySelector('#toast-region');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.append(toast);
  window.setTimeout(() => toast.remove(), 2900);
}

// The share URL contains the event ID. Clipboard API is preferred; the textarea is an older-browser fallback.
async function copyInviteLink(eventId) {
  const url = getInviteUrl(eventId);
  try {
    await navigator.clipboard.writeText(url);
    completeShareGuide(eventId);
    showToast('Invite link copied.');
  } catch (error) {
    const input = document.createElement('textarea');
    input.value = url;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    let copied = false;
    try {
      copied = document.execCommand && document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
    input.remove();
    if (copied) completeShareGuide(eventId);
    showToast(copied ? 'Invite link copied.' : 'Open the invite preview to copy its address.');
  }
}

function completeShareGuide(eventId) {
  if (state.tutorialStep !== 'share' || state.tutorialEventId !== eventId) return;
  state.tutorialStep = 'done';
  state.tutorialEventId = null;
  saveState();
  render();
}

// Touch devices cannot hover. A visible Preview button opens one preview at a time;
// closing the others avoids several popovers piling on top of each other.
function closeTouchPreviews(keepOpen = null) {
  document.querySelectorAll('.create-preview-wrap.is-open, .has-preview.is-open').forEach((wrapper) => {
    if (wrapper === keepOpen) return;
    wrapper.classList.remove('is-open');
    wrapper.querySelector('.preview-toggle-button, .guest-preview-toggle')?.setAttribute('aria-expanded', 'false');
  });
}

function toggleTouchPreview(button) {
  const wrapper = button.closest('.create-preview-wrap, .has-preview');
  const shouldOpen = !wrapper.classList.contains('is-open');
  closeTouchPreviews(wrapper);
  wrapper.classList.toggle('is-open', shouldOpen);
  button.setAttribute('aria-expanded', String(shouldOpen));
}

// The app replaces its page HTML while navigating, so one document-level listener handles all page buttons.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) {
    // Keep a preview open while someone taps inside it; close it when they tap elsewhere.
    if (!event.target.closest('.create-preview-wrap.is-open, .has-preview.is-open')) closeTouchPreviews();
    return;
  }
  const { action, view, id, status } = button.dataset;
  if (action === 'toggle-create-preview' || action === 'toggle-guest-preview') { toggleTouchPreview(button); return; }
  closeTouchPreviews();
  if (action === 'go-view') {
    if (view === 'create' && state.tutorialStep === 'create') {
      state.tutorialStep = 'createInvite';
      saveState();
    } else if (view === 'events' && state.tutorialStep === 'createInvite') {
      state.tutorialStep = 'create';
      saveState();
    }
    state.view = view;
    if (view === 'events') state.eventSearch = '';
    render(true);
  }
  else if (action === 'open-event') {
    state.activeEventId = id; state.view = 'detail'; render(true);
  }
  else if (action === 'delete-event') deleteEvent(id);
  else if (action === 'preview-invite') { state.activeEventId = id; state.view = 'invite'; render(true); }
  else if (action === 'copy-link') copyInviteLink(id);
  else if (action === 'select-rsvp') {
    // The hidden field is what submitRsvp reads; aria-pressed keeps the button styling accessible.
    document.querySelectorAll('.choice-button').forEach((choice) => choice.setAttribute('aria-pressed', String(choice.dataset.status === status)));
    document.querySelector('input[name="status"]').value = status;
  } else if (action === 'leave-invite') { state.view = 'events'; state.activeEventId = null; state.prefillEmail = ''; render(true); }
});

// Escape is a quick keyboard way to dismiss an open touch preview.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeTouchPreviews();
});

function rerenderSearchView(input, renderView, selector) {
  const { selectionStart, selectionEnd, selectionDirection } = input;
  renderView();
  const replacement = document.querySelector(selector);
  replacement?.focus();
  if (selectionStart !== null && selectionEnd !== null) {
    replacement?.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
  }
}

// Search fields re-render their own view after each keystroke, so restore the caret as well as focus.
document.addEventListener('input', (event) => {
  if (event.target.dataset.input === 'event-search') {
    state.eventSearch = event.target.value;
    rerenderSearchView(event.target, renderDashboard, '[data-input="event-search"]');
  }
  if (event.target.dataset.input === 'guest-search') {
    state.guestSearch = event.target.value;
    rerenderSearchView(event.target, renderGuestList, '[data-input="guest-search"]');
  }
});
// Select menus only re-render after a user chooses a different filter.
document.addEventListener('change', (event) => {
  if (event.target.dataset.change === 'event-filter') { state.eventFilter = event.target.value; renderDashboard(); }
  if (event.target.dataset.change === 'guest-event-filter') { state.guestEventFilter = event.target.value; renderGuestList(); }
});

// A copied invite link includes ?event=...&invite=1, so opening it starts on that public-facing invite.
const params = new URLSearchParams(window.location.search);
if (params.get('invite') === '1' && params.get('event')) {
  state.view = 'invite';
  state.activeEventId = params.get('event');
}
render();
