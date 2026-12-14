// Real backend for Tayfa: email sign-in, crews with invite links, live crew chat,
// photo posts with likes and comments, report and block.
// index.html loads it only when config.js has a Supabase URL and anon key; without them Tayfa stays the demo.
const cfg = window.TAYFA_CONFIG || {};
const A = window.Tayfa;

Object.assign(A.T, {
  login_title: ["سجّل دخولك", "Sign in", "Giriş yap", "Têkeve", "ورود", "Вход", "Connexion", "साइन इन"],
  email: ["الإيميل", "Email", "E-posta", "E-peyam", "ایمیل", "Эл. почта", "E-mail", "ईमेल"],
  send_code: ["ابعتلي كود", "Send me a code", "Kod gönder", "Kodê bişîne", "کد را بفرست", "Прислать код", "Recevoir un code", "कोड भेजें"],
  code_sent: ["بعتنالك إيميل على {x}. اكبس الرابط اللي فيه، أو اكتب الكود إذا لقيته", "We emailed {x}. Tap the link in it, or type the code if there is one", "{x} adresine e-posta gönderdik. İçindeki bağlantıya dokun ya da kod varsa yaz", "Me e-peyamek ji {x} re şand. Girêdanê bitikîne, an kodê binivîse ger hebe", "به {x} ایمیل زدیم. روی لینکش بزن یا اگر کد دارد واردش کن", "Мы написали на {x}. Нажми ссылку в письме или введи код, если он есть", "Nous avons écrit à {x}. Touche le lien, ou saisis le code s'il y en a un", "{x} पर ईमेल भेजा। उसमें लिंक दबाएं, या कोड हो तो लिखें"],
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
A.NOTABS.push('login', 'welcome', 'newpass');

const st = { sb: null, session: null, profile: null, crews: null, crewId: A.store.get('crew', null),
  msgs: {}, names: {}, chan: null, chanCrew: null, posts: null, liked: new Set(), urls: {},
  authMode: 'login', recovery: false, mine: null, busy: false, draft: { blob: null, url: null, cap: '' }, loading: new Set() };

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
  // only crews you belong to: an admin can read every crew, but their own app lists just theirs
  const { data, error } = await st.sb.from('crew_members').select('crews(id,name,invite_code,created_by)').eq('user_id', uid()).order('joined_at');
  if (error) throw error;
  st.crews = data.map(x => x.crews).filter(Boolean);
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
      if (m.user_id !== uid()) A.sfx?.('msg');
      if (on('chat')) { render(); scrollChat(); A.live?.readCrew(c); }
    })
    .subscribe();
}
async function loadPosts() {
  if (!st.crews) await loadCrews();
  if (!st.crews.length) { st.posts = []; return; }
  const { data, error } = await st.sb.from('posts')
    .select('id,crew_id,user_id,caption,image_path,created_at,profiles(name),crews(name),likes(count),comments(count)')
    .in('crew_id', st.crews.map(c => c.id)).order('created_at', { ascending: false }).limit(30);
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
// Instagram-style accounts: email + password, log in with email or username
const USER_RE = /^[a-z0-9._]{3,30}$/;
const authShell = (inner, foot) => `<div class="auth fade"><div class="auth-box">
  <div style="display:flex;flex-direction:column;align-items:center;gap:8px;margin-bottom:8px">${A.appIcon(64)}<div class="logo" style="font-size:28px;font-weight:600">${t('brand')}</div></div>
  ${inner}</div>${foot ? `<div class="auth-box" style="text-align:center;font-size:14px;flex-direction:row;justify-content:center;gap:6px">${foot}</div>` : ''}</div>`;
const field = (name, label, attrs = '') => {
  const input = `<input class="sel" name="${name}" placeholder="${label}" aria-label="${label}" ${attrs}>`;
  if (!attrs.includes('type="password"')) return input;
  // Show / Hide toggle, like Instagram
  return `<div dir="ltr" style="position:relative">${input.replace('class="sel"', 'class="sel" style="padding-inline-end:72px"')}<button type="button" class="pw-eye" data-pw-eye aria-pressed="false">${t('show_pw')}</button></div>`;
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pw-eye]');
  if (!b) return;
  const inp = b.parentElement.querySelector('input');
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  b.textContent = t(show ? 'hide_pw' : 'show_pw');
  b.setAttribute('aria-pressed', String(show));
  inp.focus();
});
const errLine = `<p class="auth-err" role="alert" style="margin:0;color:#E5484D;font-size:13px;text-align:center;min-height:1em"></p>`;
const unameField = (value = '') => `<div style="position:relative">${field('username', t('username'), `dir="ltr" maxlength="30" autocomplete="username" autocapitalize="none" spellcheck="false" required data-rl-uname value="${esc(value)}"`)}<span class="uname-ok" aria-live="polite" style="position:absolute;inset-inline-end:14px;top:12px;font-size:14px"></span></div>`;

A.R.login = () => {
  const m = st.authMode;
  if (m === 'signup') return authShell(`<p class="mu" style="margin:0 0 4px;text-align:center;font-size:15px">${t('signup_sub')}</p>
    <form data-rform="signup" class="auth-form">
      ${field('email', t('email'), 'type="email" autocomplete="email" dir="ltr" required')}
      ${field('name', t('full_name'), 'maxlength="40" autocomplete="name" required')}
      ${unameField()}
      ${field('password', t('password'), 'type="password" autocomplete="new-password" minlength="6" required dir="ltr"')}
      <p class="mu" style="margin:0;font-size:12px">${t('user_rules')}</p>
      <button class="btn pri">${t('signup_btn')}</button>${errLine}</form>`,
    `<span>${t('have_account')}</span><button class="b logo" data-rl-act="mode-login">${t('login_link')}</button>`);
  if (m === 'forgot') return authShell(`<p class="mu" style="margin:0 0 4px;text-align:center;font-size:15px">${t('forgot_sub')}</p>
    <form data-rform="forgot" class="auth-form">${field('email', t('email'), 'type="email" autocomplete="email" dir="ltr" required')}<button class="btn pri">${t('send_link')}</button>${errLine}</form>`,
    `<button class="b logo" data-rl-act="mode-login">${t('back_login')}</button>`);
  return authShell(`<form data-rform="login" class="auth-form">
      ${field('id', t('id_field'), 'autocomplete="username" dir="ltr" autocapitalize="none" spellcheck="false" required')}
      ${field('password', t('password'), 'type="password" autocomplete="current-password" required dir="ltr"')}
      <button class="btn pri">${t('login_btn')}</button>${errLine}</form>
      <button class="mu" style="align-self:center;font-size:13px" data-rl-act="mode-forgot">${t('forgot')}</button>`,
    `<span>${t('no_account')}</span><button class="b logo" data-rl-act="mode-signup">${t('signup_link')}</button>`);
};

A.R.newpass = () => authShell(`<p class="b" style="margin:0;text-align:center;font-size:17px">${t('new_pw')}</p>
  <form data-rform="newpass" class="auth-form">${field('password', t('new_pw'), 'type="password" autocomplete="new-password" minlength="6" required dir="ltr"')}<button class="btn pri">${t('save_pw')}</button>${errLine}</form>`);

// also asks people who signed up before usernames existed to pick one
A.R.welcome = () => authShell(`<p class="b" style="margin:0;text-align:center;font-size:17px">${t('profile_title')}</p>
  <form data-rform="profile" class="auth-form">
  ${field('name', t('full_name'), `maxlength="40" required autocomplete="name" value="${esc(st.profile?.name || '')}"`)}
  ${unameField(st.profile?.username || '')}
  <p class="mu" style="margin:0;font-size:12px">${t('user_rules')}</p>
  ${A.S.student ? `<p class="mu" style="margin:0">${esc(A.uniName())} · ${t('mj_' + A.S.major)} · ${t('year_n', { n: num(A.S.year) })}</p>` : ''}
  <button class="btn pri">${t('start')}</button>${errLine}</form>`);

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
      <div class="row" style="gap:16px"><button class="row tap" data-rl-like="${p.id}" aria-pressed="${liked}" aria-label="like" style="gap:6px;font-weight:600;font-size:14px">${I('heart', liked ? 'var(--like)' : 'var(--ink)', 26, liked ? 'var(--like)' : 'none')}${num(likes)}</button><button class="row tap" data-rl-cmt="${p.id}" style="gap:6px;font-size:14px;font-weight:600">${I('chat')}${num(cmts)}</button></div>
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
A.R.settings = () => origSettings().replace(/<\/div>\s*$/, `${st.profile?.is_admin ? `<a class="btn pri" href="#admin">${t('admin')}</a>` : ''}<button class="btn sec" data-rl-act="logout">${t('logout')}</button></div>`);

/* ---------- profile ---------- */
async function loadMine() {
  const { data, error } = await st.sb.from('posts').select('id,image_path,caption,created_at').eq('user_id', uid()).order('created_at', { ascending: false }).limit(60);
  if (error) throw error;
  st.mine = data;
  if (data.length) {
    const { data: s } = await st.sb.storage.from('photos').createSignedUrls(data.map(p => p.image_path), 3600);
    (s || []).forEach(x => { if (x.signedUrl) st.urls[x.path] = x.signedUrl; });
  }
}

A.R.profile = () => {
  const p = st.profile;
  if (!st.mine) once('mine', loadMine);
  if (!st.crews) once('crews', loadCrews);
  const stat = (n, k) => `<div style="text-align:center"><div class="b" style="font-size:18px;font-variant-numeric:tabular-nums">${n == null ? '–' : num(n)}</div><div class="mu">${t(k)}</div></div>`;
  return `<div class="hd"><h1><bdi dir="ltr">${esc(p.username)}</bdi></h1>${p.is_admin ? `<a class="chip" href="#admin">${t('admin')}</a>` : ''}<a class="ib" href="#settings" aria-label="${t('settings')}">${I('gear')}</a></div>
  <div class="pad">
    <div class="row" style="gap:24px">${rav(p.id, p.name, 84)}<div class="f1" style="display:flex;justify-content:space-around">${stat(st.mine?.length, 'posts_n')}${stat(st.crews?.length, 'crews_n')}</div></div>
    <div><div class="b"><bdi>${esc(p.name)}</bdi></div>${p.uni ? `<div class="mu"><bdi>${esc(p.uni)}</bdi></div>` : ''}</div>
    <div class="g2"><button class="btn sec" data-rl-act="editProfile">${t('edit_profile')}</button><a class="btn sec" href="#crews">${t('my_crews')}</a></div>
    ${!st.mine ? `<p class="mu">${t('loading')}</p>` : !st.mine.length
      ? `<div class="card" style="flex-direction:column;align-items:stretch;text-align:center"><p class="mu" style="margin:0">${t('no_my_posts')}</p><a class="btn pri" href="#post">${t('new_post')}</a></div>`
      : `<div class="pgrid">${st.mine.map(x => `<div>${st.urls[x.image_path] ? `<img src="${esc(st.urls[x.image_path])}" alt="${esc(x.caption || '')}" loading="lazy">` : ''}</div>`).join('')}</div>`}
  </div>`;
};

function openProfileEdit() {
  const p = st.profile;
  openSheet(`<div class="b" style="font-size:18px">${t('edit_profile')}</div>
    <form data-rl-pform class="auth-form">
      <label class="lbl">${t('full_name')}<input class="sel" name="name" maxlength="40" required value="${esc(p.name)}"></label>
      <label class="lbl">${t('username')}<input class="sel" name="username" dir="ltr" maxlength="30" required autocapitalize="none" spellcheck="false" value="${esc(p.username)}"></label>
      <p class="mu" style="margin:0;font-size:12px">${t('user_rules')}</p>
      <button class="btn pri">${t('save')}</button>${errLine}</form>`);
}

function openPwChange() {
  openSheet(`<div class="b" style="font-size:18px">${t('change_pw')}</div>
    <form data-rl-pwform class="auth-form">${field('password', t('new_pw'), 'type="password" autocomplete="new-password" minlength="6" required dir="ltr"')}<button class="btn pri">${t('save_pw')}</button>${errLine}</form>`);
}

A.sheetIn.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.dataset.rlPform == null && f.dataset.rlPwform == null) return;
  e.preventDefault();
  const btn = f.querySelector('button.pri'), err = f.querySelector('.auth-err');
  const say = (k) => { btn.disabled = false; err.textContent = t(k); };
  btn.disabled = true;
  if (f.dataset.rlPwform != null) {
    const pw = f.elements.password.value;
    if (pw.length < 6) return say('pw_short');
    const { error } = await st.sb.auth.updateUser({ password: pw });
    if (error) return say(/different|same/i.test(error.message) ? 'pw_same' : 'failed');
    closeSheet(); toast(t('pw_ok')); return;
  }
  const name = f.elements.name.value.trim(), username = f.elements.username.value.trim().toLowerCase();
  if (!name) return say('failed');
  if (!USER_RE.test(username)) return say('user_rules');
  const { error } = await st.sb.from('profiles').update({ name, username }).eq('id', uid());
  if (error) return say(error.code === '23505' ? 'user_taken' : 'failed');
  Object.assign(st.profile, { name, username }); st.names[uid()] = name;
  closeSheet(); toast(t('saved')); render();
});

// username field: lowercase as you type, then show whether it is free
let unameTimer;
A.view.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.rlUname == null) return;
  const v = el.value.toLowerCase().replace(/\s/g, '');
  if (v !== el.value) el.value = v;
  const mark = el.parentElement.querySelector('.uname-ok');
  mark.textContent = '';
  clearTimeout(unameTimer);
  if (!USER_RE.test(v) || v === st.profile?.username) return;
  unameTimer = setTimeout(async () => {
    const { data } = await st.sb.rpc('username_available', { u: v });
    if (el.value === v) { mark.textContent = data ? '✓' : '✗'; mark.style.color = data ? 'var(--q3)' : '#E5484D'; mark.title = t(data ? 'user_free' : 'user_taken'); }
  }, 400);
});

const settingsWithAdmin = A.R.settings;
A.R.settings = () => settingsWithAdmin().replace(`<button class="btn sec" data-rl-act="logout">`, `<button class="btn sec" data-rl-act="changePw">${t('change_pw')}</button><button class="btn sec" data-rl-act="logout">`);

Object.assign(A.T, {
  show_pw: ["إظهار", "Show", "Göster", "Nîşan bide", "نمایش", "Показать", "Afficher", "दिखाएँ"],
  hide_pw: ["إخفاء", "Hide", "Gizle", "Veşêre", "پنهان", "Скрыть", "Masquer", "छिपाएँ"],
  id_field: ["الإيميل أو اسم المستخدم", "Email or username", "E-posta veya kullanıcı adı", "E-peyam an navê bikarhêner", "ایمیل یا نام کاربری", "Почта или имя пользователя", "E-mail ou nom d'utilisateur", "ईमेल या यूज़रनेम"],
  password: ["كلمة السر", "Password", "Şifre", "Şîfre", "رمز عبور", "Пароль", "Mot de passe", "पासवर्ड"],
  login_btn: ["فوت", "Log in", "Giriş yap", "Têkeve", "ورود", "Войти", "Se connecter", "लॉग इन"],
  forgot: ["نسيت كلمة السر؟", "Forgot password?", "Şifreni mi unuttun?", "Şîfre ji bîr kir?", "رمز را فراموش کردی؟", "Забыли пароль?", "Mot de passe oublié ?", "पासवर्ड भूल गए?"],
  no_account: ["ما عندك حساب؟", "Don't have an account?", "Hesabın yok mu?", "Hesabê te tune?", "حساب نداری؟", "Нет аккаунта?", "Pas de compte ?", "अकाउंट नहीं है?"],
  signup_link: ["سجّل", "Sign up", "Kaydol", "Tomar bibe", "ثبت‌نام", "Регистрация", "S'inscrire", "साइन अप"],
  have_account: ["عندك حساب؟", "Have an account?", "Hesabın var mı?", "Hesabê te heye?", "حساب داری؟", "Уже есть аккаунт?", "Déjà un compte ?", "अकाउंट है?"],
  login_link: ["فوت", "Log in", "Giriş yap", "Têkeve", "ورود", "Войти", "Se connecter", "लॉग इन"],
  signup_sub: ["سجّل لتشوف شو عم تعمل طايفتك", "Sign up to see what your crew is up to", "Ekibinin neler yaptığını görmek için kaydol", "Tomar bibe da bibînî koma te çi dike", "ثبت‌نام کن تا ببینی گروهت چه می‌کند", "Зарегистрируйся и смотри, чем занята твоя компания", "Inscris-toi pour voir ce que fait ta bande", "देखने के लिए साइन अप करें कि आपका ग्रुप क्या कर रहा है"],
  full_name: ["الاسم الكامل", "Full name", "Ad soyad", "Navê temam", "نام کامل", "Полное имя", "Nom complet", "पूरा नाम"],
  username: ["اسم المستخدم", "Username", "Kullanıcı adı", "Navê bikarhêner", "نام کاربری", "Имя пользователя", "Nom d'utilisateur", "यूज़रनेम"],
  signup_btn: ["أنشئ حساب", "Sign up", "Kaydol", "Hesab çêke", "ثبت‌نام", "Зарегистрироваться", "S'inscrire", "साइन अप करें"],
  user_rules: ["اسم المستخدم: حروف إنجليزية صغيرة وأرقام و . و _ ، من 3 لـ 30", "Username: lowercase letters, numbers, . and _, 3 to 30 long", "Kullanıcı adı: küçük harf, rakam, . ve _, 3–30 karakter", "Navê bikarhêner: tîpên biçûk, hejmar, . û _, 3 heta 30", "نام کاربری: حروف کوچک انگلیسی، عدد، . و _، ۳ تا ۳۰", "Имя: строчные латинские буквы, цифры, . и _, от 3 до 30", "Nom d'utilisateur : minuscules, chiffres, . et _, 3 à 30", "यूज़रनेम: छोटे अक्षर, अंक, . और _, 3 से 30"],
  user_taken: ["اسم المستخدم مأخوذ، جرّب غيره", "That username is taken", "Bu kullanıcı adı alınmış", "Ev nav hatiye girtin", "این نام کاربری گرفته شده", "Это имя уже занято", "Ce nom est déjà pris", "यह यूज़रनेम ले लिया गया है"],
  user_free: ["متاح", "Available", "Uygun", "Vala ye", "آزاد است", "Свободно", "Disponible", "उपलब्ध"],
  email_taken: ["في حساب بهالإيميل، فوت بدل ما تسجّل", "There's already an account with this email, log in instead", "Bu e-postayla bir hesap var, giriş yap", "Bi vê e-peyamê hesab heye, têkeve", "با این ایمیل حساب هست، وارد شو", "С этой почтой уже есть аккаунт, войди", "Un compte existe déjà avec cet e-mail, connecte-toi", "इस ईमेल से अकाउंट है, लॉग इन करें"],
  pw_short: ["كلمة السر لازم تكون 6 أحرف أو أكتر", "Password needs at least 6 characters", "Şifre en az 6 karakter olmalı", "Şîfre herî kêm 6 tîp", "رمز حداقل ۶ کاراکتر", "Пароль от 6 символов", "6 caractères minimum", "पासवर्ड कम से कम 6 अक्षर"],
  pw_same: ["هي نفس كلمة السر القديمة", "That's your current password", "Bu zaten mevcut şifren", "Ev şîfreya te ya niha ye", "این همان رمز فعلی است", "Это текущий пароль", "C'est ton mot de passe actuel", "यह मौजूदा पासवर्ड है"],
  bad_login: ["الإيميل أو اسم المستخدم أو كلمة السر غلط", "Wrong email, username or password", "E-posta, kullanıcı adı veya şifre yanlış", "E-peyam, nav an şîfre şaş e", "ایمیل، نام کاربری یا رمز اشتباه است", "Неверная почта, имя или пароль", "E-mail, nom ou mot de passe incorrect", "ईमेल, यूज़रनेम या पासवर्ड गलत"],
  too_many: ["محاولات كتير، جرّب بعد ربع ساعة", "Too many tries, wait 15 minutes", "Çok fazla deneme, 15 dakika bekle", "Pir ceribandin, 15 deqîqe bisekine", "تلاش زیاد، ۱۵ دقیقه صبر کن", "Слишком много попыток, подожди 15 минут", "Trop d'essais, attends 15 minutes", "बहुत कोशिशें, 15 मिनट रुकें"],
  check_email: ["بعتنالك إيميل تأكيد، افتحه وبعدين فوت", "We sent a confirmation email, open it and then log in", "Onay e-postası gönderdik, açıp giriş yap", "Me e-peyama pejirandinê şand, veke û têkeve", "ایمیل تأیید فرستادیم، بازش کن و وارد شو", "Мы отправили письмо, подтверди и войди", "E-mail de confirmation envoyé, ouvre-le puis connecte-toi", "पुष्टि ईमेल भेजा, खोलें फिर लॉग इन करें"],
  forgot_sub: ["اكتب إيميلك ومنبعتلك رابط لتغيير كلمة السر", "Enter your email and we'll send you a link to reset your password", "E-postanı yaz, şifre sıfırlama bağlantısı gönderelim", "E-peyama xwe binivîse, em girêdanekê bişînin", "ایمیلت را بنویس تا لینک تغییر رمز بفرستیم", "Введи почту, пришлём ссылку для сброса", "Saisis ton e-mail pour recevoir un lien", "ईमेल डालें, रीसेट लिंक भेजेंगे"],
  send_link: ["ابعت الرابط", "Send link", "Bağlantı gönder", "Girêdanê bişîne", "ارسال لینک", "Отправить ссылку", "Envoyer le lien", "लिंक भेजें"],
  back_login: ["رجوع لتسجيل الدخول", "Back to log in", "Girişe dön", "Vegere têketinê", "بازگشت به ورود", "Назад ко входу", "Retour à la connexion", "लॉग इन पर वापस"],
  reset_sent: ["إذا في حساب بهالإيميل، بعتنالو رابط", "If an account uses this email, we sent it a link", "Bu e-postayla hesap varsa bağlantı gönderdik", "Ger hesab hebe, me girêdan şand", "اگر حسابی باشد، لینک فرستادیم", "Если аккаунт есть, ссылка отправлена", "Si un compte existe, un lien a été envoyé", "अगर अकाउंट है, तो लिंक भेजा गया"],
  new_pw: ["كلمة سر جديدة", "New password", "Yeni şifre", "Şîfreya nû", "رمز جدید", "Новый пароль", "Nouveau mot de passe", "नया पासवर्ड"],
  save_pw: ["احفظ كلمة السر", "Save password", "Şifreyi kaydet", "Şîfreyê tomar bike", "ذخیره رمز", "Сохранить пароль", "Enregistrer", "पासवर्ड सेव करें"],
  pw_ok: ["انحفظت كلمة السر", "Password saved", "Şifre kaydedildi", "Şîfre hate tomarkirin", "رمز ذخیره شد", "Пароль сохранён", "Mot de passe enregistré", "पासवर्ड सेव हुआ"],
  posts_n: ["منشورات", "Posts", "Gönderi", "Şandî", "پست", "Публикации", "Posts", "पोस्ट"],
  crews_n: ["طوايف", "Crews", "Ekip", "Kom", "گروه", "Компании", "Bandes", "ग्रुप"],
  edit_profile: ["تعديل الملف", "Edit profile", "Profili düzenle", "Profîlê biguherîne", "ویرایش پروفایل", "Редактировать", "Modifier le profil", "प्रोफ़ाइल बदलें"],
  no_my_posts: ["لسا ما نشرت شي", "You haven't posted yet", "Henüz paylaşım yapmadın", "Te hîn tiştek neweşandiye", "هنوز پستی نگذاشتی", "Ты ещё ничего не публиковал", "Tu n'as encore rien publié", "अभी कोई पोस्ट नहीं"],
});

/* ---------- gate ---------- */
A.gate = (h) => {
  const [name, arg] = h.split('-');
  if (name === 'setup') return null;
  if (!st.session) {
    if (name === 'join' && arg) sessionStorage.setItem('tayfa_join', arg);
    return name === 'login' ? null : 'login';
  }
  if (st.recovery) return name === 'newpass' ? null : 'newpass';
  if (!st.profile?.username) return name === 'welcome' ? null : 'welcome';
  if (st.profile.banned) return name === 'banned' ? null : 'banned';
  if (name === 'admin' && !st.profile.is_admin) return 'feed';
  if (name === 'banned') return 'feed';
  if (name === 'login' || name === 'welcome' || name === 'newpass') return 'feed';
  return null;
};

/* ---------- actions ---------- */
async function afterSignIn() {
  await loadProfile();
  const pending = sessionStorage.getItem('tayfa_join');
  if (st.profile && pending) { sessionStorage.removeItem('tayfa_join'); location.hash = 'join-' + pending; render(); return; } // the hash may already be this link, so no hashchange fires
  location.hash = st.profile?.username ? 'feed' : 'welcome';
  render();
}

A.view.addEventListener('submit', async (e) => {
  const f = e.target, kind = f.dataset.rform;
  if (!kind) return;
  e.preventDefault();
  const val = (n) => (f.elements[n]?.value || '').trim();
  // auth forms keep what was typed: show progress and errors in place instead of re-rendering
  const btn = f.querySelector('button.pri');
  const say = (key, ok) => { if (btn) btn.disabled = false; const p = f.querySelector('.auth-err'); if (p) { p.textContent = t(key); p.style.color = ok ? 'var(--mu)' : '#E5484D'; } };
  const pw = f.elements.password?.value || '';
  if (btn && ['login', 'signup', 'forgot', 'newpass', 'profile'].includes(kind)) { say(''); btn.disabled = true; }
  try {
    if (kind === 'login') {
      let email = val('id');
      if (!email.includes('@')) {
        const { data, error } = await st.sb.rpc('login_email', { u: email, p: pw });
        if (error) return say(error.code === 'P0429' ? 'too_many' : 'failed');
        email = data;
      }
      const { data, error } = email ? await st.sb.auth.signInWithPassword({ email, password: pw }) : { error: {} };
      if (error) return say(/rate|too many/i.test(error.message || '') ? 'too_many' : 'bad_login');
      st.session = data.session; await afterSignIn();
    } else if (kind === 'signup') {
      const username = val('username').toLowerCase();
      if (!USER_RE.test(username)) return say('user_rules');
      if (pw.length < 6) return say('pw_short');
      const { data: free } = await st.sb.rpc('username_available', { u: username });
      if (free === false) return say('user_taken');
      const S = A.S;
      const meta = { name: val('name'), username, uni: S.student ? A.uniName() : '', major: S.student ? S.major : '', year: S.student ? String(S.year) : '' };
      const { data, error } = await st.sb.auth.signUp({ email: val('email'), password: pw, options: { data: meta, emailRedirectTo: location.origin + location.pathname } });
      if (error) return say(/registered|exists/i.test(error.message) ? 'email_taken' : /password/i.test(error.message) ? 'pw_short' : /database error/i.test(error.message) ? 'user_taken' : 'failed');
      if (!data.session) return say('check_email', true);
      st.session = data.session; await afterSignIn();
    } else if (kind === 'forgot') {
      const { error } = await st.sb.auth.resetPasswordForEmail(val('email'), { redirectTo: location.origin + location.pathname });
      if (error) return say(/rate/i.test(error.message) ? 'too_many' : 'failed');
      say('reset_sent', true);
    } else if (kind === 'newpass') {
      if (pw.length < 6) return say('pw_short');
      const { error } = await st.sb.auth.updateUser({ password: pw });
      if (error) return say(/different|same/i.test(error.message) ? 'pw_same' : 'failed');
      st.recovery = false; toast(t('pw_ok')); location.hash = 'feed'; render();
    } else if (kind === 'profile') {
      const username = val('username').toLowerCase();
      if (!USER_RE.test(username)) return say('user_rules');
      const S = A.S, row = { id: uid(), name: val('name'), username, uni: S.student ? A.uniName() : null, major: S.student ? S.major : null, year: S.student ? +S.year : null };
      // insert, not upsert: people may not write the id column on update (schema.sql column grants)
      let { error } = await st.sb.from('profiles').insert(row);
      if (error?.code === '23505' && !/username/.test(`${error.message} ${error.details}`)) ({ error } = await st.sb.from('profiles').update({ name: row.name, username }).eq('id', row.id));
      if (error) return say(error.code === '23505' ? 'user_taken' : 'failed');
      await afterSignIn();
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
      A.sfx?.('send');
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
      had ? st.liked.delete(id) : (st.liked.add(id), A.sfx?.('like'));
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
    if (d.rlAct?.startsWith('mode-')) { st.authMode = d.rlAct.slice(5); render(); return; }
    if (d.rlAct === 'editProfile') return openProfileEdit();
    if (d.rlAct === 'changePw') return openPwChange();
    if (d.rlAct === 'logout') {
      await st.sb.auth.signOut();
      Object.assign(st, { session: null, profile: null, crews: null, posts: null, mine: null, msgs: {}, crewId: null, authMode: 'login' });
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
    st.draft = { blob: null, url: null, cap: '' }; st.posts = null; st.mine = null;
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

/* ---------- admin ---------- */
Object.assign(A.T, {
  admin: ["لوحة المشرف", "Admin panel", "Yönetici paneli", "Panela rêveberê", "پنل مدیر", "Панель админа", "Panneau admin", "एडमिन पैनल"],
  ad_overview: ["نظرة عامة", "Overview", "Genel bakış", "Nêrîna giştî", "نمای کلی", "Обзор", "Vue d'ensemble", "ओवरव्यू"],
  ad_reports: ["البلاغات", "Reports", "Şikayetler", "Gilî", "گزارش‌ها", "Жалобы", "Signalements", "रिपोर्ट"],
  ad_users: ["المستخدمين", "Users", "Kullanıcılar", "Bikarhêner", "کاربران", "Пользователи", "Utilisateurs", "यूज़र्स"],
  ad_s_users: ["مستخدمين", "Users", "Kullanıcı", "Bikarhêner", "کاربر", "Пользователи", "Utilisateurs", "यूज़र्स"],
  ad_s_new: ["جداد هالأسبوع", "New this week", "Bu hafta yeni", "Vê hefteyê nû", "جدید این هفته", "Новых за неделю", "Nouveaux cette semaine", "इस हफ्ते नए"],
  ad_s_crews: ["طوايف", "Crews", "Ekip", "Kom", "گروه", "Компаний", "Bandes", "ग्रुप"],
  ad_s_posts: ["منشورات", "Posts", "Gönderi", "Şandî", "پست", "Публикаций", "Posts", "पोस्ट"],
  ad_s_msgs: ["رسائل هالأسبوع", "Messages this week", "Bu hafta mesaj", "Peyamên vê hefteyê", "پیام این هفته", "Сообщений за неделю", "Messages cette semaine", "इस हफ्ते मैसेज"],
  ad_s_open: ["بلاغات مفتوحة", "Open reports", "Açık şikayet", "Giliyên vekirî", "گزارش باز", "Открытых жалоб", "Signalements ouverts", "खुली रिपोर्ट"],
  ad_s_banned: ["محظورين", "Banned", "Yasaklı", "Qedexekirî", "مسدود", "Заблокировано", "Bannis", "बैन"],
  ad_no_reports: ["ما في بلاغات مفتوحة", "No open reports", "Açık şikayet yok", "Gilî tune", "گزارش بازی نیست", "Открытых жалоб нет", "Aucun signalement ouvert", "कोई खुली रिपोर्ट नहीं"],
  ad_reported: ["{a} بلّغ عن {b}", "{a} reported {b}", "{a}, {b} kişisini şikayet etti", "{a} gilî li {b} kir", "{a} از {b} گزارش داد", "{a} пожаловался на {b}", "{a} a signalé {b}", "{a} ने {b} की रिपोर्ट की"],
  ad_del_post: ["احذف المنشور", "Delete post", "Gönderiyi sil", "Şandiyê jê bibe", "حذف پست", "Удалить публикацию", "Supprimer le post", "पोस्ट हटाएं"],
  ad_ban: ["احظر", "Ban", "Yasakla", "Qedexe bike", "مسدود کن", "Заблокировать", "Bannir", "बैन करें"],
  ad_unban: ["فك الحظر", "Unban", "Yasağı kaldır", "Qedexeyê rake", "رفع مسدودی", "Разблокировать", "Débannir", "बैन हटाएं"],
  ad_resolve: ["خلص، سكّر البلاغ", "Close report", "Şikayeti kapat", "Giliyê bigire", "بستن گزارش", "Закрыть жалобу", "Clore", "रिपोर्ट बंद करें"],
  ad_banned_tag: ["محظور", "Banned", "Yasaklı", "Qedexekirî", "مسدود", "Заблокирован", "Banni", "बैन"],
  ad_admin_tag: ["مشرف", "Admin", "Yönetici", "Rêvebir", "مدیر", "Админ", "Admin", "एडमिन"],
  ad_search: ["دوّر بالاسم", "Search by name", "İsimle ara", "Bi navê bigere", "جستجوی نام", "Поиск по имени", "Chercher un nom", "नाम से खोजें"],
  ad_done: ["تم", "Done", "Tamam", "Çêbû", "انجام شد", "Готово", "Fait", "हो गया"],
  ad_sure_ban: ["أكيد بدك تحظر {x}؟ ما رح يقدر ينشر أو يحكي", "Ban {x}? They won't be able to post or chat", "{x} yasaklansın mı? Paylaşım ve mesaj yapamaz", "{x} qedexe bibe? Nikare biweşîne an biaxive", "{x} مسدود شود؟ دیگر نمی‌تواند پست یا پیام بدهد", "Заблокировать {x}? Не сможет писать и публиковать", "Bannir {x} ? Plus de posts ni de messages", "{x} को बैन करें? पोस्ट या चैट नहीं कर पाएंगे"],
  ad_sure_del: ["أكيد بدك تحذف المنشور؟ ما فيك ترجّعه", "Delete this post? This can't be undone", "Gönderi silinsin mi? Geri alınamaz", "Şandî jê bibe? Venagere", "پست حذف شود؟ برگشت‌پذیر نیست", "Удалить публикацию? Это нельзя отменить", "Supprimer ce post ? Action définitive", "पोस्ट हटाएं? वापस नहीं होगा"],
  banned_title: ["حسابك موقوف", "Your account is suspended", "Hesabın askıya alındı", "Hesabê te hate rawestandin", "حساب شما معلق شده", "Аккаунт заблокирован", "Ton compte est suspendu", "आपका अकाउंट सस्पेंड है"],
  banned_msg: ["ما فيك تنشر أو تحكي هلق. إذا شايف في غلط، احكي مع إدارة طايفة", "You can't post or chat right now. If this is a mistake, contact Tayfa", "Şu an paylaşım ya da mesaj yapamazsın. Hata olduğunu düşünüyorsan Tayfa ile iletişime geç", "Niha nikarî biweşînî an biaxivî. Ger şaşî ye, bi Tayfa re têkilî dayne", "فعلاً نمی‌توانی پست یا پیام بدهی. اگر اشتباه است با طایفه تماس بگیر", "Сейчас нельзя писать и публиковать. Если это ошибка, напиши в Tayfa", "Tu ne peux plus publier ni discuter. Si c'est une erreur, contacte Tayfa", "अभी आप पोस्ट या चैट नहीं कर सकते। गलती लगे तो Tayfa से संपर्क करें"],
});
A.NOTABS.push('admin', 'banned');

const adm = { tab: 'overview', stats: null, reports: null, users: null, q: '' };
const admReset = () => Object.assign(adm, { stats: null, reports: null, users: null });

async function admLoad() {
  if (adm.tab === 'overview') {
    const { data, error } = await st.sb.rpc('admin_stats');
    if (error) throw error;
    adm.stats = data;
  } else if (adm.tab === 'reports') {
    const { data, error } = await st.sb.from('reports')
      .select('id,reason,created_at,post_id,reported_user,by:profiles!reports_reporter_fkey(name),who:profiles!reports_reported_user_fkey(name,banned),posts(caption,image_path),messages(body)')
      .eq('resolved', false).order('created_at', { ascending: false }).limit(50);
    if (error) throw error;
    adm.reports = data;
    const paths = data.map(r => r.posts?.image_path).filter(Boolean);
    if (paths.length) {
      const { data: s } = await st.sb.storage.from('photos').createSignedUrls(paths, 3600);
      (s || []).forEach(x => { if (x.signedUrl) st.urls[x.path] = x.signedUrl; });
    }
  } else {
    let q = st.sb.from('profiles').select('id,name,uni,banned,is_admin,created_at').order('created_at', { ascending: false }).limit(100);
    if (adm.q) q = q.ilike('name', `%${adm.q.replace(/[%_,()]/g, '')}%`);
    const { data, error } = await q;
    if (error) throw error;
    adm.users = data;
  }
}

A.R.admin = () => {
  const tabs = ['overview', 'reports', 'users'].map(k => `<button class="chip ${adm.tab === k ? 'on' : ''}" data-adm-tab="${k}">${t('ad_' + k)}</button>`).join('');
  const top = `${head(t('admin'), 'settings')}<div class="pad"><div class="row" style="gap:8px;flex-wrap:wrap">${tabs}</div>`;
  const data = adm.tab === 'overview' ? adm.stats : adm.tab === 'reports' ? adm.reports : adm.users;
  if (!data) { once('adm-' + adm.tab, admLoad); return top + `<p class="mu">${t('loading')}</p></div>`; }

  if (adm.tab === 'overview') {
    const s = adm.stats, cell = (k, v, hot) => `<div class="card" style="flex-direction:column;align-items:flex-start;gap:4px${hot ? ';background:var(--y);color:#1F2328' : ''}"><span style="font-size:28px;font-weight:600;font-variant-numeric:tabular-nums">${num(v)}</span><span style="font-size:13px;${hot ? '' : 'color:var(--mu)'}">${t(k)}</span></div>`;
    return top + `<div class="g2">${cell('ad_s_users', s.users)}${cell('ad_s_new', s.new_users)}${cell('ad_s_crews', s.crews)}${cell('ad_s_posts', s.posts)}${cell('ad_s_msgs', s.messages)}${cell('ad_s_open', s.reports, s.reports > 0)}${cell('ad_s_banned', s.banned)}</div></div>`;
  }

  if (adm.tab === 'reports') {
    if (!adm.reports.length) return top + `<p class="mu" style="text-align:center;margin-top:24px">${t('ad_no_reports')}</p></div>`;
    return top + adm.reports.map(r => {
      const img = r.posts?.image_path && st.urls[r.posts.image_path];
      return `<div class="card" style="flex-direction:column;align-items:stretch;gap:8px">
        <div class="b" style="font-size:14px">${t('ad_reported', { a: `<bdi>${esc(r.by?.name || '?')}</bdi>`, b: `<bdi>${esc(r.who?.name || '?')}</bdi>` })}${r.who?.banned ? ` <span class="tag">${t('ad_banned_tag')}</span>` : ''}</div>
        <div class="mu" style="font-size:12px" dir="ltr">${new Date(r.created_at).toLocaleString()}</div>
        ${r.reason ? `<div style="font-size:14px"><bdi>${esc(r.reason)}</bdi></div>` : ''}
        ${img ? `<img src="${esc(img)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px">` : ''}
        ${r.posts?.caption ? `<div class="mu" style="font-size:14px"><bdi>${esc(r.posts.caption)}</bdi></div>` : ''}
        ${r.messages?.body ? `<div class="mu" style="font-size:14px"><bdi>${esc(r.messages.body)}</bdi></div>` : ''}
        <div class="row" style="gap:8px;flex-wrap:wrap">
          ${r.post_id ? `<button class="btn sec" style="min-height:40px;font-size:13px;color:#E5484D" data-adm="delpost" data-id="${r.id}">${t('ad_del_post')}</button>` : ''}
          ${r.reported_user && !r.who?.banned ? `<button class="btn sec" style="min-height:40px;font-size:13px;color:#E5484D" data-adm="ban" data-uid="${r.reported_user}" data-name="${esc(r.who?.name || '')}">${t('ad_ban')}</button>` : ''}
          <button class="btn pri" style="min-height:40px;font-size:13px" data-adm="resolve" data-id="${r.id}">${t('ad_resolve')}</button>
        </div></div>`;
    }).join('') + '</div>';
  }

  return top + `<form data-adm-search class="row"><input class="in" name="q" value="${esc(adm.q)}" placeholder="${t('ad_search')}" aria-label="${t('ad_search')}" autocomplete="off"></form>` +
    adm.users.map(u => `<div class="card">${rav(u.id, u.name, 40)}<div class="f1" style="min-width:0"><div class="b"><bdi>${esc(u.name)}</bdi> ${u.is_admin ? `<span class="tag">${t('ad_admin_tag')}</span>` : ''}${u.banned ? `<span class="tag" style="color:#E5484D">${t('ad_banned_tag')}</span>` : ''}</div><div class="mu" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><bdi>${esc(u.uni || '')}</bdi></div></div>
      ${u.id === uid() ? '' : `<button class="btn sec" style="min-height:36px;font-size:13px;padding:0 12px;background:var(--bg)${u.banned ? '' : ';color:#E5484D'}" data-adm="${u.banned ? 'unban' : 'ban'}" data-uid="${u.id}" data-name="${esc(u.name)}">${t(u.banned ? 'ad_unban' : 'ad_ban')}</button>`}</div>`).join('') + '</div>';
};

A.R.banned = () => `<div class="pad fade" style="padding-top:80px;text-align:center;align-items:center">${A.appIcon(72)}<h1 style="margin:0;font-size:22px;font-weight:600">${t('banned_title')}</h1><p class="mu" style="margin:0">${t('banned_msg')}</p><button class="btn sec" data-rl-act="logout">${t('logout')}</button></div>`;

A.view.addEventListener('click', async (e) => {
  const tab = e.target.closest('[data-adm-tab]');
  if (tab) { adm.tab = tab.dataset.admTab; admReset(); render(); return; }
  const b = e.target.closest('[data-adm]');
  if (!b) return;
  const { adm: act, id, uid: who, name } = b.dataset;
  try {
    if (act === 'ban' && !confirm(t('ad_sure_ban', { x: name || '?' }))) return;
    if (act === 'delpost' && !confirm(t('ad_sure_del'))) return;
    b.disabled = true;
    if (act === 'ban' || act === 'unban') {
      const { error } = await st.sb.rpc('admin_set_banned', { u: who, b: act === 'ban' });
      if (error) throw error;
    } else if (act === 'delpost') {
      const r = adm.reports.find(x => x.id === +id);
      if (r.posts?.image_path) await st.sb.storage.from('photos').remove([r.posts.image_path]);
      const { error } = await st.sb.from('posts').delete().eq('id', r.post_id);
      if (error) throw error;
      await st.sb.rpc('admin_resolve_report', { r: r.id });
      st.posts = null;
    } else if (act === 'resolve') {
      const { error } = await st.sb.rpc('admin_resolve_report', { r: +id });
      if (error) throw error;
    }
    toast(t('ad_done')); admReset(); render();
  } catch (err) { b.disabled = false; fail(err); }
});
A.view.addEventListener('submit', (e) => {
  if (e.target.dataset.admSearch == null) return;
  e.preventDefault(); e.stopImmediatePropagation();
  adm.q = (e.target.elements.q.value || '').trim(); adm.users = null; render();
}, true);

/* ---------- start ---------- */
async function init() {
  // shortcut: supabase-js is loaded from a CDN on the 2.x line; pin an exact version or bundle it before a large launch
  const { createClient } = await import(cfg.client || 'https://esm.sh/@supabase/supabase-js@2');
  st.sb = createClient(cfg.url, cfg.anonKey);
  // getSession also finishes a sign-in from the email link (#access_token=... in the address)
  const { data } = await st.sb.auth.getSession();
  if (/type=recovery/.test(location.hash)) st.recovery = true;
  if (/(access_token|error_description)=/.test(location.hash)) {
    if (location.hash.includes('error')) setTimeout(() => toast(t('wrong_code')), 300);
    history.replaceState(null, '', location.pathname);
  }
  st.session = data.session;
  if (st.session) await loadProfile();
  st.sb.auth.onAuthStateChange((ev, session) => {
    st.session = session;
    if (ev === 'PASSWORD_RECOVERY') { st.recovery = true; setTimeout(render); }
  });
  render();
}

A.rl = { st, rav, once, uid, crew, loadCrews, fail, loadingView, on, scrollChat, field, USER_RE };
import('./live.js').catch(fail);

init().catch((e) => {
  console.error(e);
  A.view.innerHTML = `<div class="pad" style="padding-top:60px;text-align:center"><p>${t('failed')}</p><button class="btn pri" onclick="location.reload()">${t('back')}</button></div>`;
});

// the demo security page has a pretend password form; in real mode it opens the real one
const demoSecurity = A.R.security;
A.R.security = () => demoSecurity().replace(/<form data-form="pw"[\s\S]*?<\/form>/, `<button class="btn pri" data-rl-act="changePw">${t('change_pw')}</button>`);
