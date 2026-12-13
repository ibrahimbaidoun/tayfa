// Real backend for Tayfa: email sign-in, crews with invite links, live crew chat,
// photo posts with likes and comments, report and block.
// index.html loads it only when config.js has a Supabase URL and anon key; without them Tayfa stays the demo.
const cfg = window.TAYFA_CONFIG || {};
const A = window.Tayfa;

Object.assign(A.T, {
  login_title: ["سجّل دخولك", "Sign in", "Giriş yap", "Têkeve", "ورود", "Вход", "Connexion", "साइन इन"],
  email: ["الإيميل", "Email", "E-posta", "E-peyam", "ایمیل", "Эл. почта", "E-mail", "ईमेल"],
  send_code: ["ابعتلي كود", "Send me a code", "Kod gönder", "Kodê bişîne", "کد را بفرست", "Прислать код", "Recevoir un code", "कोड भेजें"],
  code_sent: ["بعتنالك كود على {x}", "We sent a code to {x}", "{x} adresine kod gönderdik", "Me kod ji {x} re şand", "کد به {x} فرستاده شد", "Код отправлен на {x}", "Code envoyé à {x}", "{x} पर कोड भेजा"],
  enter_code: ["الكود من الإيميل", "Code from the email", "E-postadaki kod", "Koda ji e-peyamê", "کد ایمیل", "Код из письма", "Code reçu par e-mail", "ईमेल वाला कोड"],
  verify: ["تأكيد", "Confirm", "Onayla", "Piştrast bike", "تأیید", "Подтвердить", "Valider", "पुष्टि करें"],
  wrong_code: ["الكود غلط أو انتهى، جرّب مرة تانية", "Wrong or expired code, try again", "Kod yanlış ya da süresi doldu, tekrar dene", "Kod şaş e an qediya, dîsa biceribîne", "کد اشتباه یا منقضی است، دوباره امتحان کن", "Неверный или просроченный код, попробуй снова", "Code incorrect ou expiré, réessaie", "कोड गलत या एक्सपायर, फिर कोशिश करें"],
  other_email: ["إيميل تاني", "Use another email", "Başka e-posta", "E-peyameke din", "ایمیل دیگر", "Другая почта", "Autre e-mail", "दूसरा ईमेल"],
  your_name: ["اسمك", "Your name", "Adın", "Navê te", "اسمت", "Твоё имя", "Ton prénom", "आपका नाम"],
  profile_title: ["عرّفنا عليك", "Tell us about you", "Kendini tanıt", "Xwe bide nasîn", "خودت را معرفی کن", "Расскажи о себе", "Présente-toi", "अपने बारे में बताएं"],
  my_crews: ["طوايفي", "My crews", "Ekiplerim", "Komên min", "گروه‌های من", "Мои компании", "Mes bandes", "मेरे ग्रुप"],
  new_crew: ["طايفة جديدة", "New crew", "Yeni ekip", "Koma nû", "گروه جدید", "Новая компания", "Nouvelle bande", "नया ग्रुप"],
  crew_name: ["اسم الطايفة", "Crew name", "Ekip adı", "Navê komê", "نام گروه", "Название компании", "Nom de la bande", "ग्रुप का नाम"],
  create: ["أنشئ", "Create", "Oluştur", "Biafirîne", "ساختن", "Создать", "Créer", "बनाएं"],
  join_code: ["عندك كود دعوة؟", "Have an invite code?", "Davet kodun var mı?", "Koda vexwendinê heye?", "کد دعوت داری؟", "Есть код приглашения?", "Un code d'invitation ?", "इनवाइट कोड है?"],
  join_btn: ["انضم", "Join", "Katıl", "Tevlî bibe", "عضو شو", "Вступить", "Rejoindre", "जुड़ें"],
  invite: ["اعزم بالرابط", "Invite with a link", "Bağlantıyla davet et", "Bi girêdanê vexwîne", "دعوت با لینک", "Пригласить по ссылке", "Inviter par lien", "लिंक से बुलाएं"],
  no_crew: ["لسا ما عندك طايفة. أنشئ وحدة أو انضم بكود", "No crew yet. Create one or join with a code", "Henüz ekibin yok. Bir tane oluştur ya da kodla katıl", "Hîn koma te tune. Yekê biafirîne an bi kodê tevlî bibe", "هنوز گروهی نداری. یکی بساز یا با کد عضو شو", "Пока нет компании. Создай или вступи по коду", "Pas encore de bande. Crée-en une ou rejoins avec un code", "अभी कोई ग्रुप नहीं। नया बनाएं या कोड से जुड़ें"],
  no_msgs: ["ما في رسائل لسا، ابدأ الحكي", "No messages yet, say something", "Henüz mesaj yok, bir şey yaz", "Hîn peyam tune, tiştekî bibêje", "هنوز پیامی نیست، شروع کن", "Сообщений пока нет, напиши первым", "Pas encore de messages, lance la discussion", "अभी कोई मैसेज नहीं, कुछ कहें"],
  no_posts: ["ما في منشورات بطوايفك لسا", "No posts in your crews yet", "Ekiplerinde henüz gönderi yok", "Di komên te de hîn şandî tune", "هنوز پستی در گروه‌هایت نیست", "В твоих компаниях пока нет публикаций", "Pas encore de posts dans tes bandes", "आपके ग्रुप्स में अभी कोई पोस्ट नहीं"],
  post_to: ["انشر بطايفة", "Post to crew", "Ekibe paylaş", "Ji komê re biweşîne", "انتشار در گروه", "Опубликовать в компании", "Publier dans la bande", "ग्रुप में पोस्ट करें"],
  logout: ["تسجيل خروج", "Log out", "Çıkış yap", "Derkeve", "خروج از حساب", "Выйти", "Se déconnecter", "लॉग आउट"],
  failed: ["ما زبط، جرّب كمان مرة", "That didn't work, try again", "Olmadı, tekrar dene", "Nebû, dîsa biceribîne", "نشد، دوباره امتحان کن", "Не получилось, попробуй ещё раз", "Ça n'a pas marché, réessaie", "नहीं हुआ, फिर कोशिश करें"],
  joined: ["صرت بالطايفة", "You joined the crew", "Ekibe katıldın", "Tu tevlî komê bûyî", "به گروه پیوستی", "Ты в компании", "Tu as rejoint la bande", "आप ग्रुप में जुड़ गए"],
  bad_invite: ["كود الدعوة مو صحيح", "That invite code isn't valid", "Davet kodu geçersiz", "Koda vexwendinê ne derbasdar e", "کد دعوت معتبر نیست", "Неверный код приглашения", "Code d'invitation invalide", "इनवाइट कोड सही नहीं है"],
  loading: ["عم يحمّل…", "Loading…", "Yükleniyor…", "Tê barkirin…", "در حال بارگذاری…", "Загрузка…", "Chargement…", "लोड हो रहा है…"],
});
A.NOTABS.push('login', 'welcome');

const st = { sb: null, session: null, profile: null, crews: null, crewId: A.store.get('crew', null),
  msgs: {}, names: {}, chan: null, chanCrew: null, posts: null, liked: new Set(), urls: {},
  loginEmail: '', busy: false, draft: { blob: null, url: null, cap: '' }, loading: new Set() };

const { t, esc, num, I, head, toast, openSheet, closeSheet, render } = A;
const on = (name) => (location.hash.slice(1) || 'feed').split('-')[0] === name;
const uid = () => st.session?.user?.id;
const crew = () => st.crews?.find(c => c.id === st.crewId) || st.crews?.[0] || null;
const fail = (e) => { console.error(e); toast(t('failed')); };
const loadingView = () => `<div class="pad"><p class="mu" style="text-align:center;margin-top:40px">${t('loading')}</p></div>`;

// Initials avatar with a stable color per person.
const rav = (id, name, size = 40) => {
  const n = [...(id || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 3 + 1;
  return `<span class="av" style="width:${size}px;height:${size}px;background:var(--p${n});color:var(--q${n});font-size:${Math.round(size * .42)}px">${esc((name || '?').trim()[0] || '?')}</span>`;
};

// Run a loader once per key and re-render when it finishes.
function once(key, fn) {
  if (st.loading.has(key)) return;
  st.loading.add(key);
  fn().catch(fail).finally(() => { st.loading.delete(key); render(); });
}

/* ---------- data ---------- */
async function loadProfile() {
  const { data, error } = await st.sb.from('profiles').select('*').eq('id', uid()).maybeSingle();
  if (error) throw error;
  st.profile = data;
}
async function loadCrews() {
  const { data, error } = await st.sb.from('crews').select('id,name,invite_code,created_by').order('created_at');
  if (error) throw error;
  st.crews = data;
  if (!crew()) st.crewId = null; else st.crewId = crew().id;
}
async function loadMessages(c) {
  const [m, mem] = await Promise.all([
    st.sb.from('messages').select('id,user_id,body,created_at').eq('crew_id', c).order('created_at', { ascending: false }).limit(100),
    st.sb.from('crew_members').select('user_id,profiles(name)').eq('crew_id', c),
  ]);
  if (m.error) throw m.error;
  if (mem.error) throw mem.error;
  mem.data.forEach(x => { st.names[x.user_id] = x.profiles?.name; });
  st.msgs[c] = m.data.reverse();
  subscribe(c);
}
function subscribe(c) {
  if (st.chanCrew === c) return;
  if (st.chan) st.sb.removeChannel(st.chan);
  st.chanCrew = c;
  st.chan = st.sb.channel('crew-' + c)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'crew_id=eq.' + c }, async ({ new: m }) => {
      const list = st.msgs[c] || (st.msgs[c] = []);
      if (list.some(x => x.id === m.id)) return;
      if (!st.names[m.user_id]) {
        const { data } = await st.sb.from('profiles').select('name').eq('id', m.user_id).maybeSingle();
        st.names[m.user_id] = data?.name;
      }
      list.push(m);
      if (on('chat')) { render(); scrollChat(); }
    })
    .subscribe();
}
async function loadPosts() {
  const { data, error } = await st.sb.from('posts')
    .select('id,crew_id,user_id,caption,image_path,created_at,profiles(name),crews(name),likes(count),comments(count)')
    .order('created_at', { ascending: false }).limit(30);
  if (error) throw error;
  st.posts = data;
  const ids = data.map(p => p.id);
  if (ids.length) {
    const [mine, signed] = await Promise.all([
      st.sb.from('likes').select('post_id').eq('user_id', uid()).in('post_id', ids),
      st.sb.storage.from('photos').createSignedUrls(data.map(p => p.image_path), 3600),
    ]);
    if (mine.error) throw mine.error;
    st.liked = new Set(mine.data.map(x => x.post_id));
    (signed.data || []).forEach(s => { if (s.signedUrl) st.urls[s.path] = s.signedUrl; });
  }
}

/* ---------- screens ---------- */
A.R.login = () => {
  const codeStep = !!st.loginEmail;
  return `<div class="pad fade" style="padding-top:48px;min-height:100%">
  <div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px">${A.appIcon(72)}
  <h1 style="margin:0;font-size:24px;font-weight:600">${t('login_title')}</h1>
  ${codeStep ? `<p class="mu" style="margin:0"><bdi dir="ltr">${t('code_sent', { x: esc(st.loginEmail) })}</bdi></p>` : ''}</div>
  ${codeStep
    ? `<form data-rform="code" style="display:flex;flex-direction:column;gap:12px"><label class="lbl">${t('enter_code')}<input class="sel" name="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="10" required style="text-align:center;font-size:22px;letter-spacing:4px"></label><button class="btn pri" ${st.busy ? 'disabled' : ''}>${t('verify')}</button><button type="button" class="btn sec" data-rl-act="otherEmail">${t('other_email')}</button></form>`
    : `<form data-rform="email" style="display:flex;flex-direction:column;gap:12px"><label class="lbl">${t('email')}<input class="sel" name="email" type="email" autocomplete="email" dir="ltr" required style="text-align:end"></label><button class="btn pri" ${st.busy ? 'disabled' : ''}>${t('send_code')}</button></form>`}
  </div>`;
};

A.R.welcome = () => `<div class="pad fade" style="padding-top:48px;min-height:100%">
  <h1 style="margin:0;font-size:24px;font-weight:600">${t('profile_title')}</h1>
  <form data-rform="profile" style="display:flex;flex-direction:column;gap:12px"><label class="lbl">${t('your_name')}<input class="sel" name="name" maxlength="40" required autocomplete="given-name"></label>
  ${A.S.student ? `<p class="mu" style="margin:0">${esc(A.uniName())} · ${t('mj_' + A.S.major)} · ${t('year_n', { n: num(A.S.year) })}</p>` : ''}
  <button class="btn pri">${t('start')}</button></form></div>`;

A.R.crews = () => {
  if (!st.crews) { once('crews', loadCrews); return head(t('my_crews')) + loadingView(); }
  const cur = crew();
  return `${head(t('my_crews'))}<div class="pad">
  ${st.crews.length ? st.crews.map(c => `<div class="card"><span class="ico" style="background:var(--bg)">${I('user', 'currentColor', 22)}</span>
    <button class="f1 b" style="text-align:start" data-rl-crew="${c.id}">${esc(c.name)}</button>
    ${cur && c.id === cur.id ? `<span class="tag">✓</span>` : ''}
    <button class="btn sec" style="min-height:40px;font-size:13px;padding:0 12px;background:var(--bg)" data-rl-invite="${c.id}">${t('invite')}</button></div>`).join('')
    : `<p class="mu" style="margin:0">${t('no_crew')}</p>`}
  <form data-rform="crew" class="card" style="flex-direction:column;align-items:stretch"><label class="lbl">${t('new_crew')}<input class="sel" name="name" maxlength="40" required placeholder="${t('crew_name')}"></label><button class="btn pri">${t('create')}</button></form>
  <form data-rform="join" class="card" style="flex-direction:column;align-items:stretch"><label class="lbl">${t('join_code')}<input class="sel" name="code" maxlength="20" required dir="ltr" autocomplete="off"></label><button class="btn sec" style="background:var(--bg)">${t('join_btn')}</button></form>
  </div>`;
};

let joining = null;
A.R.join = (code) => {
  if (joining !== code) {
    joining = code;
    st.sb.rpc('join_crew', { code }).then(({ data, error }) => {
      if (error) { toast(t('bad_invite')); location.hash = 'crews'; return; }
      st.crewId = data; A.store.set('crew', data); st.crews = null; st.posts = null;
      toast(t('joined')); location.hash = 'chat';
    });
  }
  return loadingView();
};

A.R.chat = () => {
  if (!st.crews) { once('crews', loadCrews); return head(t('crew')) + loadingView(); }
  const c = crew();
  if (!c) return A.R.crews();
  const msgs = st.msgs[c.id];
  if (!msgs) once('msgs' + c.id, () => loadMessages(c.id));
  const me = uid();
  return `${head(`<span style="display:block">${esc(c.name)}</span>`, 'feed', `<a class="chip" href="#crews">${t('my_crews')}</a>`)}
  <div class="pad" id="msgs" style="gap:12px">${!msgs ? `<p class="mu">${t('loading')}</p>` : !msgs.length ? `<p class="mu" style="text-align:center">${t('no_msgs')}</p>` : msgs.map(m => {
    const mine = m.user_id === me, name = st.names[m.user_id] || '?';
    return `<div class="row" style="align-items:flex-end;${mine ? 'align-self:flex-end' : ''}">${mine ? '' : rav(m.user_id, name, 32)}<div style="max-width:260px;display:flex;flex-direction:column;gap:2px">${mine ? '' : `<span class="mu" style="font-size:12px">${esc(name)}</span>`}<div style="padding:8px 12px;border-radius:20px;${mine ? 'border-end-end-radius:6px' : 'border-end-start-radius:6px'};background:${mine ? 'var(--b)' : 'var(--gr)'};color:${mine ? '#fff' : 'var(--ink)'};font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere"><bdi>${esc(m.body)}</bdi></div></div></div>`;
  }).join('')}</div>
  <form data-rform="msg" class="row" style="position:sticky;bottom:0;padding:8px 12px;background:var(--bg);border-top:1px solid var(--ln)"><input class="in" name="body" maxlength="2000" aria-label="${t('type_msg')}" placeholder="${t('type_msg')}" autocomplete="off" required><button class="ib" style="background:var(--b)" aria-label="${t('sent')}">${I('send', '#fff', 20, 'none', 'fl')}</button></form>`;
};
function scrollChat() { const m = document.getElementById('msgs'); if (m?.lastElementChild) m.lastElementChild.scrollIntoView({ block: 'end' }); }

A.R.feed = () => {
  if (!st.posts) once('posts', loadPosts);
  const me = uid();
  const top = `<div class="hd">${A.appIcon(34)}<h1 style="font-size:22px">${t('brand')}</h1><a class="ib" href="#post" aria-label="${t('new_post')}">${I('plus')}</a><a class="ib" href="#crews" aria-label="${t('my_crews')}">${I('user')}</a><a class="ib" href="#chat" aria-label="${t('messages')}">${I('chat')}</a></div>`;
  if (!st.posts) return top + loadingView();
  return `${top}<div class="pad">${!st.posts.length
    ? `<div class="card" style="flex-direction:column;align-items:stretch;text-align:center"><p class="mu" style="margin:0">${t('no_posts')}</p><a class="btn pri" href="#post">${t('new_post')}</a></div>`
    : st.posts.map(p => {
      const liked = st.liked.has(p.id), likes = p.likes?.[0]?.count || 0, cmts = p.comments?.[0]?.count || 0, name = p.profiles?.name || '?';
      return `<article style="display:flex;flex-direction:column;gap:8px;margin-top:4px"><div class="row">${rav(p.user_id, name, 38)}<div class="f1"><div class="b" style="font-size:15px"><bdi>${esc(name)}</bdi></div><div class="mu" style="font-size:12px"><bdi>${esc(p.crews?.name || '')}</bdi></div></div>${p.user_id === me ? '' : `<button class="ib" style="width:36px" data-rl-opts="${p.id}" aria-label="${t('options')}">${I('gear', 'var(--mu)', 18)}</button>`}</div>
      ${st.urls[p.image_path] ? `<img src="${esc(st.urls[p.image_path])}" alt="" loading="lazy" style="width:100%;border-radius:16px;display:block;max-height:440px;object-fit:cover;background:var(--gr)">` : ''}
      <div class="row" style="gap:16px"><button class="row tap" data-rl-like="${p.id}" aria-pressed="${liked}" aria-label="like" style="gap:6px;font-weight:600;font-size:14px">${I('heart', liked ? 'var(--y)' : 'var(--ink)', 26, liked ? 'var(--y)' : 'none')}${num(likes)}</button><button class="row tap" data-rl-cmt="${p.id}" style="gap:6px;font-size:14px;font-weight:600">${I('chat')}${num(cmts)}</button></div>
      ${p.caption ? `<div style="font-size:15px"><span class="b"><bdi>${esc(name)}</bdi></span> <bdi>${esc(p.caption)}</bdi></div>` : ''}</article>`;
    }).join('')}</div>`;
};

A.R.post = () => {
  if (!st.crews) { once('crews', loadCrews); return head(t('new_post')) + loadingView(); }
  if (!st.crews.length) return A.R.crews();
  const d = st.draft, cur = crew();
  return `${head(t('new_post'))}<div class="pad">
  <label class="tap" style="border-radius:24px;overflow:hidden;background:var(--gr);min-height:${d.url ? 0 : 260}px;display:grid;place-items:center;cursor:pointer;position:relative">${d.url ? `<img src="${d.url}" alt="" style="width:100%;display:block;max-height:420px;object-fit:cover">` : `<span style="display:flex;flex-direction:column;align-items:center;gap:8px">${I('plus', 'currentColor', 40)}<span class="b">${t('pick_photo')}</span></span>`}<input type="file" accept="image/*" data-rl-file style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="${t('pick_photo')}"></label>
  <textarea data-rl-cap rows="3" maxlength="500" placeholder="${t('caption')}" style="border-radius:16px;border:1.5px solid var(--ln);background:var(--bg);color:var(--ink);padding:12px 16px;font:inherit;font-size:16px;resize:none">${esc(d.cap)}</textarea>
  <label class="lbl">${t('post_to')}<select class="sel" data-rl-postcrew>${st.crews.map(c => `<option value="${c.id}" ${c.id === cur.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
  <button class="btn pri" data-rl-act="publish" ${d.blob && !st.busy ? '' : 'disabled style="opacity:.5"'}>${t('publish')}</button></div>`;
};

const origSettings = A.R.settings;
A.R.settings = () => origSettings().replace(/<\/div>\s*$/, `<button class="btn sec" data-rl-act="logout">${t('logout')}</button></div>`);

/* ---------- gate ---------- */
A.gate = (h) => {
  const [name, arg] = h.split('-');
  if (name === 'setup') return null;
  if (!st.session) {
    if (name === 'join' && arg) sessionStorage.setItem('tayfa_join', arg);
    return name === 'login' ? null : 'login';
  }
  if (!st.profile) return name === 'welcome' ? null : 'welcome';
  if (name === 'login' || name === 'welcome') return 'feed';
  return null;
};

/* ---------- actions ---------- */
async function afterSignIn() {
  await loadProfile();
  const pending = sessionStorage.getItem('tayfa_join');
  if (st.profile && pending) { sessionStorage.removeItem('tayfa_join'); location.hash = 'join-' + pending; return; }
  location.hash = st.profile ? 'feed' : 'welcome';
  render();
}

A.view.addEventListener('submit', async (e) => {
  const f = e.target, kind = f.dataset.rform;
  if (!kind) return;
  e.preventDefault();
  const val = (n) => (f.elements[n]?.value || '').trim();
  try {
    if (kind === 'email') {
      st.busy = true; render();
      const { error } = await st.sb.auth.signInWithOtp({ email: val('email'), options: { shouldCreateUser: true } });
      st.busy = false;
      if (error) throw error;
      st.loginEmail = val('email') || st.loginEmail; render();
    } else if (kind === 'code') {
      const { data, error } = await st.sb.auth.verifyOtp({ email: st.loginEmail, token: val('code'), type: 'email' });
      if (error) { toast(t('wrong_code')); return; }
      st.session = data.session; st.loginEmail = '';
      await afterSignIn();
    } else if (kind === 'profile') {
      const S = A.S, row = { id: uid(), name: val('name'), uni: S.student ? A.uniName() : null, major: S.student ? S.major : null, year: S.student ? +S.year : null };
      const { error } = await st.sb.from('profiles').upsert(row);
      if (error) throw error;
      st.profile = row; await afterSignIn();
    } else if (kind === 'crew') {
      const { data, error } = await st.sb.from('crews').insert({ name: val('name') }).select('id').single();
      if (error) throw error;
      st.crewId = data.id; A.store.set('crew', data.id); st.crews = null; render();
    } else if (kind === 'join') {
      location.hash = 'join-' + encodeURIComponent(val('code').toLowerCase());
    } else if (kind === 'msg') {
      const c = crew(), body = val('body');
      if (!c || !body) return;
      f.reset();
      const { data, error } = await st.sb.from('messages').insert({ crew_id: c.id, body }).select('id,user_id,body,created_at').single();
      if (error) throw error;
      const list = st.msgs[c.id] || (st.msgs[c.id] = []);
      if (!list.some(x => x.id === data.id)) list.push(data);
      st.names[data.user_id] = st.profile.name;
      render(); scrollChat(); document.querySelector('[data-rform=msg] input')?.focus();
    }
  } catch (err) { st.busy = false; fail(err); render(); }
});

A.view.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-rl-act],[data-rl-crew],[data-rl-invite],[data-rl-like],[data-rl-cmt],[data-rl-opts]');
  if (!b) return;
  const d = b.dataset;
  try {
    if (d.rlCrew) { st.crewId = d.rlCrew; A.store.set('crew', d.rlCrew); location.hash = 'chat'; return; }
    if (d.rlInvite) {
      const c = st.crews.find(x => x.id === d.rlInvite);
      const link = location.origin + location.pathname + '#join-' + c.invite_code;
      if (navigator.share) { navigator.share({ title: t('brand'), text: c.name, url: link }).catch(() => {}); }
      else { await navigator.clipboard.writeText(link); toast(t('copied')); }
      return;
    }
    if (d.rlLike) {
      const id = +d.rlLike, p = st.posts.find(x => x.id === id), had = st.liked.has(id);
      had ? st.liked.delete(id) : st.liked.add(id);
      p.likes = [{ count: (p.likes?.[0]?.count || 0) + (had ? -1 : 1) }];
      render();
      const { error } = had ? await st.sb.from('likes').delete().eq('post_id', id).eq('user_id', uid()) : await st.sb.from('likes').insert({ post_id: id });
      if (error) { had ? st.liked.add(id) : st.liked.delete(id); p.likes = [{ count: p.likes[0].count + (had ? 1 : -1) }]; throw error; }
      return;
    }
    if (d.rlCmt) return openComments(+d.rlCmt);
    if (d.rlOpts) {
      const p = st.posts.find(x => x.id === +d.rlOpts);
      openSheet(`<div class="b" style="font-size:18px">${t('options')}</div>
        <button class="btn sec" style="justify-content:flex-start;color:#E5484D" data-rl-report="${p.id}">${I('gear', 'currentColor', 20)} ${t('report')}</button>
        <button class="btn sec" style="justify-content:flex-start;color:#E5484D" data-rl-block="${p.user_id}">${I('user', 'currentColor', 20)} ${t('block')}</button>
        <button class="btn sec" data-close>${t('back')}</button>`);
      return;
    }
    if (d.rlAct === 'otherEmail') { st.loginEmail = ''; render(); return; }
    if (d.rlAct === 'logout') {
      await st.sb.auth.signOut();
      Object.assign(st, { session: null, profile: null, crews: null, posts: null, msgs: {}, crewId: null });
      A.store.set('crew', null); location.hash = 'login'; render(); return;
    }
    if (d.rlAct === 'publish') return publish();
  } catch (err) { fail(err); render(); }
});

A.view.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.rlPostcrew != null) { st.crewId = el.value; A.store.set('crew', el.value); return; }
  if (el.dataset.rlFile == null) return;
  const file = el.files?.[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const sc = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    c.toBlob((blob) => {
      if (st.draft.url) URL.revokeObjectURL(st.draft.url);
      st.draft.blob = blob; st.draft.url = URL.createObjectURL(blob); render();
    }, 'image/jpeg', .82);
  };
  img.src = URL.createObjectURL(file);
});
A.view.addEventListener('input', (e) => { if (e.target.dataset.rlCap != null) st.draft.cap = e.target.value; });

async function publish() {
  const c = crew(), d = st.draft;
  if (!c || !d.blob || st.busy) return;
  st.busy = true; render();
  try {
    const path = `${c.id}/${crypto.randomUUID()}.jpg`;
    const up = await st.sb.storage.from('photos').upload(path, d.blob, { contentType: 'image/jpeg' });
    if (up.error) throw up.error;
    const { error } = await st.sb.from('posts').insert({ crew_id: c.id, caption: d.cap.trim() || null, image_path: path });
    if (error) { await st.sb.storage.from('photos').remove([path]); throw error; }
    if (d.url) URL.revokeObjectURL(d.url);
    st.draft = { blob: null, url: null, cap: '' }; st.posts = null;
    toast(t('posted')); location.hash = 'feed';
  } catch (err) { fail(err); }
  finally { st.busy = false; render(); }
}

async function openComments(postId) {
  const { data, error } = await st.sb.from('comments').select('id,user_id,body,profiles(name)').eq('post_id', postId).order('created_at').limit(200);
  if (error) return fail(error);
  const row = (c) => `<div class="row" style="align-items:flex-start">${rav(c.user_id, c.profiles?.name, 32)}<div><span class="b"><bdi>${esc(c.profiles?.name || '?')}</bdi></span> <bdi>${esc(c.body)}</bdi></div></div>`;
  openSheet(`<div class="b" style="font-size:18px">${t('comments')}</div><div id="rlist" style="display:flex;flex-direction:column;gap:12px">${data.map(row).join('')}</div>
    <form data-rl-cform="${postId}" class="row"><input class="in" maxlength="500" placeholder="${t('add_comment')}" aria-label="${t('add_comment')}" autocomplete="off" required><button class="ib" style="background:var(--b)" aria-label="${t('sent')}">${I('send', '#fff', 20, 'none', 'fl')}</button></form>`);
  st.commentRow = row;
}

A.sheetIn.addEventListener('submit', async (e) => {
  const f = e.target, postId = +f.dataset.rlCform;
  if (!postId) return;
  e.preventDefault();
  const inp = f.querySelector('input'), body = inp.value.trim();
  if (!body) return;
  const { error } = await st.sb.from('comments').insert({ post_id: postId, body });
  if (error) return fail(error);
  inp.value = '';
  document.getElementById('rlist')?.insertAdjacentHTML('beforeend', st.commentRow({ user_id: uid(), body, profiles: { name: st.profile.name } }));
  const p = st.posts?.find(x => x.id === postId);
  if (p) p.comments = [{ count: (p.comments?.[0]?.count || 0) + 1 }];
});

A.sheetIn.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-rl-report],[data-rl-block]');
  if (!b) return;
  closeSheet();
  if (b.dataset.rlReport) {
    const p = st.posts.find(x => x.id === +b.dataset.rlReport);
    const { error } = await st.sb.from('reports').insert({ post_id: p.id, reported_user: p.user_id });
    if (error) return fail(error);
    toast(t('reported'));
  } else {
    const { error } = await st.sb.from('blocks').insert({ blocked: b.dataset.rlBlock });
    if (error && error.code !== '23505') return fail(error);
    st.posts = null; st.msgs = {}; toast(t('blocked_ok')); render();
  }
});

/* ---------- start ---------- */
async function init() {
  // shortcut: supabase-js is loaded from a CDN on the 2.x line; pin an exact version or bundle it before a large launch
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  st.sb = createClient(cfg.url, cfg.anonKey);
  const { data } = await st.sb.auth.getSession();
  st.session = data.session;
  if (st.session) await loadProfile();
  st.sb.auth.onAuthStateChange((_ev, session) => { st.session = session; });
  render();
}

init().catch((e) => {
  console.error(e);
  A.view.innerHTML = `<div class="pad" style="padding-top:60px;text-align:center"><p>${t('failed')}</p><button class="btn pri" onclick="location.reload()">${t('back')}</button></div>`;
});
