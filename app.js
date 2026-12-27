const initialPosts = [
  { id: 1, name: 'An Nhiên', initials: 'AN', color: 'avatar-pink', handle: '@annhien', time: '12 phút trước', scope: 'public', body: 'Chiều nay mình tìm một quán cà phê yên tĩnh để đọc sách. Ai có góc nhỏ nào hay ở quanh đây không? ☕', tags: ['#sách', '#càphê'], likes: 8, comments: 3 },
  { id: 2, name: 'Bảo Minh', initials: 'BM', color: 'avatar-blue', handle: '@baominh', time: '1 giờ trước', scope: 'friends', body: 'Cuối tuần rảnh rồi! Nhóm mình làm một buổi vẽ linh tinh và nghe nhạc nhé 🎨', art: 'Một buổi chiều chậm rãi', artIcon: '✿', likes: 12, comments: 5 },
  { id: 3, name: 'Gia Hân', initials: 'GH', color: 'avatar-lime', handle: '@giahan', time: '3 giờ trước', scope: 'public', body: 'Đi bộ một vòng công viên buổi sáng làm tâm trạng tốt hơn hẳn. Chúc mọi người một ngày thật nhẹ nhàng 🌿', art: 'Những điều nhỏ làm ngày vui', artIcon: '☼', likes: 16, comments: 4 },
  { id: 4, name: 'Khánh Linh', initials: 'KL', color: 'avatar-lilac', handle: '@khanhlinh', time: 'Hôm qua', scope: 'friends', body: 'Mình đã gửi ảnh buổi triển lãm hôm qua vào nhóm bạn. Hẹn cả nhà dịp khác nhé! 💜', tags: ['#cuốituần'], likes: 5, comments: 2 }
];

const people = [
  { name: 'Thảo An', initials: 'TA', color: 'avatar-orange', detail: 'Thích vẽ, cà phê và những buổi đi dạo.', meta: '4 sở thích chung' },
  { name: 'Quốc Nam', initials: 'QN', color: 'avatar-green', detail: 'Âm nhạc, chạy bộ và khám phá món mới.', meta: '3 sở thích chung' },
  { name: 'Mai Phương', initials: 'MP', color: 'avatar-lilac', detail: 'Đọc sách, làm gốm và chụp ảnh film.', meta: '2 sở thích chung' },
  { name: 'Đức Anh', initials: 'ĐA', color: 'avatar-blue', detail: 'Thích game indie, phim và công nghệ.', meta: '3 sở thích chung' },
  { name: 'Yến Vy', initials: 'YV', color: 'avatar-pink', detail: 'Cây xanh, nấu ăn và chia sẻ playlist.', meta: '5 sở thích chung' },
  { name: 'Hoàng Long', initials: 'HL', color: 'avatar-orange', detail: 'Bóng rổ, du lịch gần và cà phê rang.', meta: '2 sở thích chung' }
];

const chatSeed = {
  'An Nhiên': [
    { mine: false, text: 'Cuối tuần này bạn có muốn đi xem triển lãm không?', time: '19:04' },
    { mine: true, text: 'Nghe hay đó! Mình xem lịch rồi nhắn bạn nha.', time: '19:08' },
    { mine: false, text: 'Oki, mình gửi địa điểm sau nhé ✨', time: '19:10' }
  ],
  'Bảo Minh': [{ mine: false, text: 'Tối nay có buổi nghe nhạc trong nhóm đó!', time: '18:42' }],
  'Gia Hân': [{ mine: true, text: 'Ảnh hôm qua đẹp quá 🌿', time: 'Hôm qua' }],
  'Khánh Linh': [{ mine: false, text: 'Cảm ơn bạn đã chia sẻ playlist!', time: 'Hôm qua' }]
};

let posts = [...initialPosts];
let activeScope = 'public';
let activeChat = 'An Nhiên';
let meetings = [
  { title: 'Góc trò chuyện cuối tuần', date: '2026-12-29', time: '19:30', host: 'An Nhiên', kind: 'Bạn bè được mời' },
  { title: 'Cùng nghe nhạc thư giãn', date: '2026-12-31', time: '20:00', host: 'Bảo Minh', kind: 'Nhóm bạn' }
];
let callInterval = null;
let currentCall = '';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function initialsFor(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || '?';
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  $('#toastRegion').append(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

function postMarkup(post) {
  const scopeLabel = post.scope === 'public' ? '◉ Chung' : '♧ Bạn bè';
  const tags = (post.tags || []).map(tag => `<span class="post-tag">${escapeHtml(tag)}</span>`).join('');
  const art = post.art ? `<div class="post-art ${post.id % 2 ? '' : 'art-mint'}"><h4>${escapeHtml(post.art)}</h4><span aria-hidden="true">${escapeHtml(post.artIcon || '✦')}</span></div>` : '';
  return `<article class="post-card card" data-post-id="${post.id}">
    <div class="post-header"><span class="avatar ${escapeHtml(post.color || 'avatar-lilac')}">${escapeHtml(post.initials || initialsFor(post.name))}</span><div class="post-author"><strong>${escapeHtml(post.name)}</strong><span>${escapeHtml(post.handle || '@thanhvien')} · ${escapeHtml(post.time)}</span></div><span class="post-visibility">${scopeLabel}</span><button class="post-more" aria-label="Tùy chọn bản tin" data-report="${post.id}">···</button></div>
    <p class="post-body">${escapeHtml(post.body)}</p>${art}${tags ? `<div>${tags}</div>` : ''}
    <div class="post-actions"><button class="post-action ${post.liked ? 'liked' : ''}" data-like="${post.id}" aria-pressed="${Boolean(post.liked)}">♡ <span>${post.likes}</span> Thích</button><button class="post-action" data-comment="${post.id}">▱ <span>${post.comments}</span> Bình luận</button><button class="post-action" data-share="${post.id}">↗ Chia sẻ</button></div>
  </article>`;
}

function renderFeed() {
  const visible = posts.filter(post => post.scope === activeScope);
  const html = visible.length ? visible.map(postMarkup).join('') : '<div class="card empty-state"><span>✦</span><strong>Chưa có bản tin nào ở đây</strong><p>Hãy chia sẻ một điều nhỏ để bắt đầu cuộc trò chuyện.</p></div>';
  const homeFeed = $('#homeFeed');
  const newsFeed = $('#newsFeed');
  if (homeFeed) homeFeed.innerHTML = html;
  if (newsFeed) newsFeed.innerHTML = html;
  $$('[data-feed-scope]').forEach(button => {
    const active = button.dataset.feedScope === activeScope;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function renderPeople() {
  $('#peopleGrid').innerHTML = people.map(person => `<article class="person-card card"><span class="avatar ${person.color}">${escapeHtml(person.initials)}</span><h3>${escapeHtml(person.name)}</h3><p>${escapeHtml(person.detail)}</p><div class="person-meta">✦ ${escapeHtml(person.meta)}</div><button class="button button-soft" data-friend="${escapeHtml(person.name)}">＋ Kết bạn</button></article>`).join('');
}

function renderChatList(filter = '') {
  const names = Object.keys(chatSeed).filter(name => name.toLowerCase().includes(filter.toLowerCase()));
  $('#chatList').innerHTML = names.map((name, index) => {
    const color = ['avatar-pink', 'avatar-blue', 'avatar-lime', 'avatar-lilac'][index % 4];
    const last = chatSeed[name].at(-1)?.text || 'Bắt đầu trò chuyện';
    return `<button class="chat-list-item ${activeChat === name ? 'active' : ''}" data-chat="${escapeHtml(name)}"><span class="avatar ${color}">${escapeHtml(initialsFor(name))}</span><span class="chat-list-copy"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(last)}</span></span><span class="chat-time">${index === 0 ? '19:10' : 'Hôm qua'}</span></button>`;
  }).join('') || '<p class="empty-chat">Không tìm thấy cuộc trò chuyện.</p>';
}

function renderMessages() {
  const colorMap = { 'An Nhiên': 'avatar-pink', 'Bảo Minh': 'avatar-blue', 'Gia Hân': 'avatar-lime', 'Khánh Linh': 'avatar-lilac' };
  const initials = initialsFor(activeChat);
  $('#chatName').textContent = activeChat;
  $('#chatAvatar').textContent = initials;
  $('#chatAvatar').className = `avatar ${colorMap[activeChat] || 'avatar-lilac'}`;
  const messages = chatSeed[activeChat] || [];
  $('#messageHistory').innerHTML = `<span class="message-day">Hôm nay</span>${messages.map(message => `<div class="message-row ${message.mine ? 'mine' : ''}">${message.mine ? '' : `<span class="avatar ${colorMap[activeChat] || 'avatar-lilac'}">${escapeHtml(initials)}</span>`}<div><div class="message-bubble">${escapeHtml(message.text)}</div><div class="message-time">${escapeHtml(message.time)}</div></div></div>`).join('')}`;
  $('#messageHistory').scrollTop = $('#messageHistory').scrollHeight;
  renderChatList($('#chatSearch')?.value || '');
}

function meetingDateLabel(value) {
  const date = new Date(`${value}T12:00:00`);
  return { day: new Intl.DateTimeFormat('vi-VN', { day: '2-digit' }).format(date), month: new Intl.DateTimeFormat('vi-VN', { month: 'short' }).format(date).replace('.', '').toUpperCase() };
}

function renderMeetings() {
  const sorted = [...meetings].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  $('#meetingsList').innerHTML = sorted.map((meeting, index) => {
    const date = meetingDateLabel(meeting.date);
    return `<article class="meeting-row"><div class="meeting-date-card"><strong>${date.day}</strong><span>${date.month}</span></div><div class="meeting-row-copy"><strong>${escapeHtml(meeting.title)}</strong><span>◷ ${escapeHtml(meeting.time)} · ${escapeHtml(meeting.host)} · ${escapeHtml(meeting.kind)}</span></div><button class="button button-soft" data-join-meeting="${index}">Tham gia</button></article>`;
  }).join('') || '<div class="card empty-state"><span>▦</span><strong>Chưa có lịch gặp nào</strong><p>Tạo buổi hẹn đầu tiên của bạn.</p></div>';
}

function setView(view) {
  const target = document.getElementById(`view-${view}`);
  if (!target) return;
  $$('.view').forEach(section => {
    const active = section === target;
    section.classList.toggle('view-active', active);
    section.hidden = !active;
  });
  $$('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  const names = { home: 'Trang chủ', friends: 'Bạn bè', messages: 'Tin nhắn', calls: 'Cuộc gọi', meetings: 'Hội họp', news: 'Bản tin' };
  document.title = `${names[view] || 'Gần nhau'} — Gần nhau`;
  if (view === 'messages') renderMessages();
  if (view === 'news') renderFeed();
  if (view === 'meetings') renderMeetings();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startCall(name) {
  currentCall = name;
  $('#callTitle').textContent = `Đang gọi ${name}`;
  $('#callAvatar').textContent = initialsFor(name);
  $('#callStatus').textContent = 'Mic và camera chưa được truy cập.';
  $('#micButton').classList.remove('is-on');
  $('#cameraButton').classList.remove('is-on');
  $('#micButton').setAttribute('aria-pressed', 'false');
  $('#cameraButton').setAttribute('aria-pressed', 'false');
  openDialog($('#callDialog'));
}

function reportPrototypeAction(label) {
  showToast(`${label} trong bản xem trước — dữ liệu chưa được gửi đi.`);
}

$$('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
$$('[data-view-link]').forEach(button => button.addEventListener('click', () => setView(button.dataset.viewLink)));

$('#signupButton').addEventListener('click', () => openDialog($('#signupDialog')));
$('#heroJoinButton').addEventListener('click', () => openDialog($('#signupDialog')));
$('#signupForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#displayName').value.trim();
  if (name.length < 2) return;
  const initials = initialsFor(name);
  $('#sidebarName').textContent = name;
  $('#sidebarStatus').textContent = 'Đã tham gia bản xem trước';
  $('#sidebarAvatar').textContent = initials;
  $('#composerAvatar').textContent = initials;
  $('#greetingName').textContent = name.split(/\s+/)[0];
  closeDialog($('#signupDialog'));
  showToast(`Chào ${name}! Hồ sơ demo đã sẵn sàng.`);
});

$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => closeDialog(button.closest('dialog'))));
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(dialog); }));

$$('[data-open-meeting]').forEach(button => button.addEventListener('click', () => {
  const dateInput = $('#meetingDate');
  if (!dateInput.value) dateInput.value = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  openDialog($('#meetingDialog'));
}));

$('#meetingForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  meetings.push({ title: String(data.get('title')).trim(), date: String(data.get('date')), time: String(data.get('time')), host: $('#sidebarName').textContent === 'Khách ghé thăm' ? 'Bạn' : $('#sidebarName').textContent, kind: $('#meetingVisibility').value });
  renderMeetings();
  closeDialog($('#meetingDialog'));
  event.currentTarget.reset();
  showToast('Đã thêm buổi gặp vào lịch xem trước.');
  setView('meetings');
});

$$('[data-feed-scope]').forEach(button => button.addEventListener('click', () => {
  activeScope = button.dataset.feedScope;
  renderFeed();
}));

$('#publishPost').addEventListener('click', () => {
  const text = $('#postText').value.trim();
  if (!text) { $('#postText').focus(); showToast('Hãy viết vài dòng trước khi đăng.'); return; }
  const name = $('#sidebarName').textContent === 'Khách ghé thăm' ? 'Bạn' : $('#sidebarName').textContent;
  const post = { id: Date.now(), name, initials: initialsFor(name), color: 'avatar-self', handle: '@ban', time: 'Vừa xong', scope: $('#postVisibility').value, body: text, tags: [], likes: 0, comments: 0 };
  posts.unshift(post);
  $('#postText').value = '';
  activeScope = post.scope;
  renderFeed();
  showToast(post.scope === 'public' ? 'Bản tin đã xuất hiện trong mục Chung.' : 'Bản tin đã chia sẻ riêng với bạn bè.');
});

document.addEventListener('click', event => {
  const friendButton = event.target.closest('[data-friend]');
  if (friendButton) {
    if (!friendButton.classList.contains('sent')) {
      friendButton.classList.add('sent');
      friendButton.textContent = '✓ Đã gửi';
      friendButton.setAttribute('aria-label', `Đã gửi lời mời kết bạn đến ${friendButton.dataset.friend}`);
      showToast(`Đã gửi lời mời kết bạn đến ${friendButton.dataset.friend} trong bản xem trước.`);
    }
    return;
  }
  const chatButton = event.target.closest('[data-chat]');
  if (chatButton) {
    activeChat = chatButton.dataset.chat;
    setView('messages');
    renderMessages();
    return;
  }
  const callButton = event.target.closest('[data-call]');
  if (callButton) { startCall(callButton.dataset.call); return; }
  const likeButton = event.target.closest('[data-like]');
  if (likeButton) {
    const post = posts.find(item => String(item.id) === likeButton.dataset.like);
    if (post) { post.liked = !post.liked; post.likes += post.liked ? 1 : -1; renderFeed(); }
    return;
  }
  const commentButton = event.target.closest('[data-comment]');
  if (commentButton) { showToast('Phần bình luận sẽ được kết nối trong bản có máy chủ.'); return; }
  const shareButton = event.target.closest('[data-share]');
  if (shareButton) { showToast('Chia sẻ bản tin sẽ có trong phiên bản kết nối.'); return; }
  const reportButton = event.target.closest('[data-report]');
  if (reportButton) { showToast('Đã mở tùy chọn báo cáo bản demo. Trong sản phẩm thật, nội dung sẽ được gửi đến đội ngũ kiểm duyệt.'); return; }
  const joinButton = event.target.closest('[data-join-meeting]');
  if (joinButton) { reportPrototypeAction('Tham gia hội họp'); return; }
});

$('#messageForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#messageInput');
  const text = input.value.trim();
  if (!text) return;
  chatSeed[activeChat] ||= [];
  chatSeed[activeChat].push({ mine: true, text, time: new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(new Date()) });
  input.value = '';
  renderMessages();
  showToast('Tin nhắn mẫu đã thêm vào cuộc trò chuyện trên màn hình.');
});

$('#chatSearch').addEventListener('input', event => renderChatList(event.target.value));
$('#newMessageButton').addEventListener('click', () => { setView('friends'); showToast('Chọn một người bạn để mở cuộc trò chuyện.'); });
$('#discoverButton').addEventListener('click', () => { showToast('Đang xem các gợi ý kết bạn bên dưới.'); $('#peopleGrid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
$('#focusComposer').addEventListener('click', () => { setView('home'); $('#postText').focus(); });

$('#micButton').addEventListener('click', event => {
  const button = event.currentTarget;
  const on = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(on));
  button.classList.toggle('is-on', on);
  $('small', button).textContent = on ? 'Mic bật (demo)' : 'Bật mic';
  $('#callStatus').textContent = on ? 'Nút mic đang ở trạng thái bật trong giao diện demo; chưa phát âm thanh đi.' : 'Mic và camera chưa được truy cập.';
});

$('#cameraButton').addEventListener('click', event => {
  const button = event.currentTarget;
  const on = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(on));
  button.classList.toggle('is-on', on);
  $('small', button).textContent = on ? 'Camera bật (demo)' : 'Bật camera';
  $('#callStatus').textContent = on ? 'Đây chỉ là trạng thái camera mô phỏng; chưa truy cập camera của thiết bị.' : 'Mic và camera chưa được truy cập.';
});

$('#endCallButton').addEventListener('click', () => {
  closeDialog($('#callDialog'));
  showToast(`Đã đóng giao diện cuộc gọi với ${currentCall}.`);
  currentCall = '';
});

$('#inviteButton').addEventListener('click', async () => {
  const invite = 'Tham gia Gần nhau — cùng kết nối và trò chuyện!';
  try { await navigator.clipboard.writeText(invite); showToast('Đã sao chép lời mời vào bộ nhớ tạm.'); }
  catch { showToast(invite); }
});

$('#guidelinesButton').addEventListener('click', () => openDialog($('#infoDialog')));
$('#footerGuidelines').addEventListener('click', () => openDialog($('#infoDialog')));
$('#globalSearch').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    const query = event.currentTarget.value.trim().toLowerCase();
    if (!query) return;
    const person = people.find(item => item.name.toLowerCase().includes(query));
    if (person) { setView('friends'); showToast(`Đã tìm thấy ${person.name} trong gợi ý.`); }
    else { activeScope = 'public'; setView('news'); renderFeed(); showToast('Đang hiển thị bản tin chung.'); }
  }
});

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('#globalSearch').focus();
  }
  if (event.key === 'Escape') {
    $$('.modal[open]').forEach(dialog => closeDialog(dialog));
  }
});

renderFeed();
renderPeople();
renderMessages();
renderMeetings();

