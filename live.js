// Tayfa v1 live features: app sounds, notifications, the "Who among us?" party game,
// the outing wheel, voice rooms, people search and the real settings page.
// real.js loads it after sign-in support is ready; everything here runs on the user's own Supabase session.
const A = window.Tayfa;
const { st, rav, once, uid, crew, loadCrews, fail, loadingView, on } = A.rl;
const { t, esc, num, I, head, toast, render } = A;
const VERSION = '1.0.0';

/* ---------- translations ---------- */
Object.assign(A.T, {
  sound: ["أصوات التطبيق", "App sounds", "Uygulama sesleri", "Dengên sepanê", "صداهای برنامه", "Звуки", "Sons de l'appli", "ऐप की आवाज़ें"],
  push: ["إشعارات على الجهاز", "Device notifications", "Cihaz bildirimleri", "Agahdariyên amûrê", "اعلان روی دستگاه", "Уведомления на устройстве", "Notifications sur l'appareil", "डिवाइस नोटिफ़िकेशन"],
  push_sub: ["بتوصلك لما تكون برّا التطبيق وهو مفتوح بالخلفية", "Shown while the app is open in the background", "Uygulama arka planda açıkken gösterilir", "Dema sepan li paşperdeyê vekirî ye", "وقتی برنامه در پس‌زمینه باز است", "Когда приложение открыто в фоне", "Quand l'appli est ouverte en arrière-plan", "जब ऐप बैकग्राउंड में खुला हो"],
  push_blocked: ["الإشعارات مسكّرة من المتصفح، فتّحها من إعداداته", "Notifications are blocked in your browser settings", "Bildirimler tarayıcı ayarlarında engelli", "Agahdarî di mîhengên gerokê de hatine girtin", "اعلان‌ها در تنظیمات مرورگر مسدود است", "Уведомления заблокированы в браузере", "Notifications bloquées dans le navigateur", "ब्राउज़र सेटिंग में नोटिफ़िकेशन बंद हैं"],
  on_: ["شغّال", "On", "Açık", "Vekirî", "روشن", "Вкл", "Activé", "चालू"],
  off_: ["مطفي", "Off", "Kapalı", "Girtî", "خاموش", "Выкл", "Désactivé", "बंद"],
  version: ["الإصدار", "Version", "Sürüm", "Guhertoya", "نسخه", "Версия", "Version", "वर्ज़न"],
  account: ["الحساب", "Account", "Hesap", "Hesab", "حساب", "Аккаунт", "Compte", "अकाउंट"],
  n_like: ["{x} عجبه منشورك", "{x} liked your post", "{x} gönderini beğendi", "{x} şandiya te ecibandiye", "{x} پستت را پسندید", "{x} нравится твоя публикация", "{x} a aimé ton post", "{x} को आपकी पोस्ट पसंद आई"],
  n_comment: ["{x} علّق على منشورك", "{x} commented on your post", "{x} gönderine yorum yaptı", "{x} li ser şandiya te şîrove kir", "{x} روی پستت نظر داد", "{x} прокомментировал(а) твою публикацию", "{x} a commenté ton post", "{x} ने आपकी पोस्ट पर कमेंट किया"],
  n_join: ["{x} انضم لـ {c}", "{x} joined {c}", "{x}, {c} ekibine katıldı", "{x} tevlî {c} bû", "{x} به {c} پیوست", "{x} теперь в {c}", "{x} a rejoint {c}", "{x} {c} में जुड़े"],
  n_message: ["{x} بـ {c}: {n} رسائل جديدة", "{x} in {c}: {n} new messages", "{c} içinde {x}: {n} yeni mesaj", "{x} li {c}: {n} peyamên nû", "{x} در {c}: {n} پیام تازه", "{x} в {c}: новых сообщений {n}", "{x} dans {c} : {n} nouveaux messages", "{c} में {x}: {n} नए मैसेज"],
  n_message1: ["{x} بـ {c}: رسالة جديدة", "{x} in {c}: new message", "{c} içinde {x}: yeni mesaj", "{x} li {c}: peyama nû", "{x} در {c}: پیام تازه", "{x} в {c}: новое сообщение", "{x} dans {c} : nouveau message", "{c} में {x}: नया मैसेज"],
  no_notifs: ["ما في إشعارات لسا", "No notifications yet", "Henüz bildirim yok", "Hîn agahdarî tune", "هنوز اعلانی نیست", "Уведомлений пока нет", "Pas encore de notifications", "अभी कोई नोटिफ़िकेशन नहीं"],
  ago_now: ["هلق", "now", "şimdi", "niha", "الان", "сейчас", "maintenant", "अभी"],
  ago_m: ["من {n} د", "{n}m", "{n} dk", "{n} xl", "{n} دقیقه", "{n} мин", "{n} min", "{n} मि"],
  ago_h: ["من {n} س", "{n}h", "{n} sa", "{n} st", "{n} ساعت", "{n} ч", "{n} h", "{n} घं"],
  ago_d: ["من {n} يوم", "{n}d", "{n} g", "{n} r", "{n} روز", "{n} д", "{n} j", "{n} दि"],
  // games
  g_who_sub: ["سؤال، بتصوّتوا كلكن، وبيطلع مين الطايفة شايفتو", "A question, everyone votes, and the crew finds out who it means", "Bir soru, herkes oy verir, ekip kimi kastettiğini görür", "Pirsek, her kes deng dide, kom dibîne mebest kî ye", "یک سؤال، همه رأی می‌دهند و معلوم می‌شود منظور کیست", "Вопрос, все голосуют, и видно, кого имеет в виду компания", "Une question, tout le monde vote, et la bande découvre qui c'est", "एक सवाल, सब वोट करते हैं, और पता चलता है ग्रुप किसे मानता है"],
  wheel_sub: ["مين بيدفع؟ مين بيختار المحل؟ خلّي العجلة تقرّر", "Who pays? Who picks the place? Let the wheel decide", "Kim ödüyor? Yeri kim seçiyor? Çark karar versin", "Kî dide? Kî cih hildibijêre? Bila çerx biryar bide", "کی حساب می‌کند؟ کی جا را انتخاب می‌کند؟ بگذار چرخ تصمیم بگیرد", "Кто платит? Кто выбирает место? Пусть решит колесо", "Qui paie ? Qui choisit ? Laisse la roue décider", "कौन पैसे देगा? जगह कौन चुनेगा? पहिया तय करेगा"],
  live_now: ["{n} أونلاين هلق", "{n} online now", "Şu an {n} çevrimiçi", "Niha {n} serhêl", "{n} نفر آنلاین", "Сейчас онлайн: {n}", "{n} en ligne", "{n} अभी ऑनलाइन"],
  in_lobby: ["بالغرفة", "In the lobby", "Lobide", "Di lobiyê de", "در لابی", "В лобби", "Dans le salon", "लॉबी में"],
  start: ["ابدأ اللعبة", "Start the game", "Oyunu başlat", "Lîstikê dest pê bike", "شروع بازی", "Начать игру", "Lancer la partie", "गेम शुरू करें"],
  bots_fill: ["إذا ما في حدا كفاية، بيكمّلوا معك بوتات", "If not enough people join, bots fill in", "Yeterli kişi yoksa botlar tamamlar", "Ger têra mirovan tune bin, bot tevlî dibin", "اگر نفر کافی نباشد، ربات‌ها اضافه می‌شوند", "Если людей мало, добавятся боты", "S'il manque du monde, des bots complètent", "लोग कम हों तो बॉट जुड़ जाएंगे"],
  bot: ["بوت", "Bot", "Bot", "Bot", "ربات", "Бот", "Bot", "बॉट"],
  need_two: ["لازم تكونوا 2 على الأقل. ابعت للطايفة لتفوت", "You need at least 2 players. Call the crew in", "En az 2 oyuncu gerekli. Ekibi çağır", "Herî kêm 2 lîstikvan lazim e. Komê gazî bike", "حداقل ۲ نفر لازم است. گروه را صدا کن", "Нужно минимум 2 игрока. Позови компанию", "Il faut au moins 2 joueurs. Appelle la bande", "कम से कम 2 खिलाड़ी चाहिए। ग्रुप को बुलाएं"],
  call_crew: ["ابعت دعوة بشات الطايفة", "Invite the crew in chat", "Ekip sohbetinde davet et", "Di sohbeta komê de vexwîne", "دعوت در چت گروه", "Позвать в чате компании", "Inviter dans le chat de la bande", "ग्रुप चैट में बुलाएं"],
  game_invite_msg: ["تعالوا نلعب «مين فينا؟» بالألعاب، أنا بالغرفة", "Come play Who among us? in Games, I'm in the lobby", "Oyunlar'da Hangimiz? oynayalım, lobideyim", "Werin em li Lîstikan «Kî ji me?» bilîzin, ez li lobiyê me", "بیایید «کدام‌مان؟» بازی کنیم، من در لابی‌ام", "Го играть в «Кто из нас?» в Играх, я в лобби", "Venez jouer à Qui de nous ? dans Jeux, je suis dans le salon", "गेम्स में 'हममें से कौन?' खेलें, मैं लॉबी में हूँ"],
  sent_ok: ["انبعتت", "Sent", "Gönderildi", "Hate şandin", "فرستاده شد", "Отправлено", "Envoyé", "भेजा गया"],
  round_of: ["الجولة {n} من {m}", "Round {n} of {m}", "Tur {n}/{m}", "Ger {n} ji {m}", "دور {n} از {m}", "Раунд {n} из {m}", "Manche {n} sur {m}", "राउंड {n} / {m}"],
  voted_n: ["صوّت {n} من {m}", "{n} of {m} voted", "{m} kişiden {n} oy verdi", "{n} ji {m} deng dan", "{n} از {m} رأی دادند", "Проголосовали {n} из {m}", "{n} sur {m} ont voté", "{m} में से {n} ने वोट किया"],
  wait_host: ["ناطرين {x}", "Waiting for {x}", "{x} bekleniyor", "Li benda {x}", "منتظر {x}", "Ждём {x}", "On attend {x}", "{x} का इंतज़ार"],
  next: ["التالي", "Next", "Sonraki", "Pêş", "بعدی", "Дальше", "Suivant", "अगला"],
  crew_says: ["الطايفة بتقول:", "The crew says:", "Ekip diyor ki:", "Kom dibêje:", "گروه می‌گوید:", "Компания считает:", "La bande dit :", "ग्रुप कहता है:"],
  votes: ["{n} أصوات", "{n} votes", "{n} oy", "{n} deng", "{n} رأی", "голосов: {n}", "{n} votes", "{n} वोट"],
  most_titles: ["{x} أخد أكتر ألقاب", "{x} got the most titles", "En çok unvanı {x} aldı", "{x} herî zêde nasnav girt", "{x} بیشترین لقب را گرفت", "Больше всех титулов у {x}", "{x} a eu le plus de titres", "{x} को सबसे ज़्यादा टाइटल मिले"],
  play_again: ["العب كمان مرة", "Play again", "Tekrar oyna", "Dîsa bilîze", "دوباره بازی کن", "Ещё раз", "Rejouer", "फिर से खेलें"],
  host_left: ["صاحب اللعبة طلع", "The host left", "Oyunu kuran çıktı", "Mazûvan derket", "میزبان رفت", "Ведущий вышел", "L'hôte est parti", "होस्ट चला गया"],
  restart: ["ابدأ من جديد", "Start over", "Baştan başla", "Ji nû ve dest pê bike", "از نو", "Начать заново", "Recommencer", "फिर से शुरू"],
  q6: ["مين بيضيّع أغراضو دايماً؟", "Who always loses their stuff?", "Eşyalarını hep kim kaybediyor?", "Kî her tim tiştên xwe winda dike?", "کی همیشه وسایلش را گم می‌کند؟", "Кто вечно всё теряет?", "Qui perd toujours ses affaires ?", "अपना सामान हमेशा कौन खोता है?"],
  q7: ["مين أحسن واحد بيطبخ؟", "Who's the best cook?", "En iyi yemeği kim yapar?", "Kî herî baş xwarinê çêdike?", "کی بهترین آشپز است؟", "Кто лучше всех готовит?", "Qui cuisine le mieux ?", "सबसे अच्छा खाना कौन बनाता है?"],
  q8: ["مين بيرد عالرسائل آخر واحد؟", "Who replies to messages last?", "Mesajlara en son kim cevap verir?", "Kî herî dawî bersiva peyaman dide?", "کی دیرتر از همه جواب پیام می‌دهد؟", "Кто отвечает на сообщения позже всех?", "Qui répond aux messages en dernier ?", "मैसेज का जवाब सबसे आख़िर में कौन देता है?"],
  q9: ["مين رح يسافر حول العالم؟", "Who'll travel the world?", "Dünyayı kim gezecek?", "Kî dê li dinyayê bigere?", "کی دور دنیا را می‌گردد؟", "Кто объедет весь мир?", "Qui fera le tour du monde ?", "दुनिया कौन घूमेगा?"],
  q10: ["مين بيعرف كل الأخبار قبل الكل؟", "Who hears all the news first?", "Haberleri herkesten önce kim duyar?", "Kî hemû nûçeyan berî her kesî dibihîze?", "کی همه خبرها را زودتر می‌فهمد؟", "Кто первым узнаёт все новости?", "Qui apprend toutes les nouvelles en premier ?", "सारी ख़बरें सबसे पहले किसे पता चलती हैं?"],
  members_load: ["عم نجيب أسماء الطايفة…", "Getting the crew…", "Ekip yükleniyor…", "Kom tê barkirin…", "در حال آوردن گروه…", "Загружаем компанию…", "On récupère la bande…", "ग्रुप लोड हो रहा है…"],
  // voice rooms
  room_of: ["غرفة {c}", "{c} room", "{c} odası", "Odeya {c}", "اتاق {c}", "Комната {c}", "Salon {c}", "{c} रूम"],
  in_room_n: ["{n} بالغرفة", "{n} in the room", "Odada {n} kişi", "{n} di odeyê de", "{n} نفر در اتاق", "В комнате: {n}", "{n} dans le salon", "रूम में {n}"],
  room_empty: ["فاضية، فوت وابدأ الحكي", "Empty. Jump in and start talking", "Boş. Gir ve konuşmaya başla", "Vala ye. Kevê û dest bi axaftinê bike", "خالی است. وارد شو و حرف بزن", "Пусто. Заходи и начинай разговор", "Vide. Entre et lance la discussion", "खाली है। आइए और बात शुरू करें"],
  join_voice: ["فوت عالصوت", "Join voice", "Sese katıl", "Tevlî dengê bibe", "ورود به صدا", "Войти в голос", "Rejoindre le vocal", "वॉइस में जुड़ें"],
  mute: ["اكتم", "Mute", "Sessize al", "Bêdeng bike", "بی‌صدا", "Выкл. микрофон", "Couper", "म्यूट"],
  unmute: ["احكي", "Unmute", "Sesi aç", "Deng veke", "صدادار", "Вкл. микрофон", "Activer", "अनम्यूट"],
  mic_denied: ["لازم تسمح للمايك لتحكي", "Allow the microphone to talk", "Konuşmak için mikrofona izin ver", "Ji bo axaftinê destûrê bide mîkrofonê", "برای حرف زدن اجازه میکروفون بده", "Разреши доступ к микрофону", "Autorise le micro pour parler", "बात करने के लिए माइक की अनुमति दें"],
  voice_note: ["الصوت بيروح مباشرة بين الأجهزة وما منسجّل شي", "Voice goes straight between devices and nothing is recorded", "Ses doğrudan cihazlar arasında gider, hiçbir şey kaydedilmez", "Deng rasterast di navbera amûran de diçe û tiştek nayê tomarkirin", "صدا مستقیم بین دستگاه‌ها می‌رود و چیزی ضبط نمی‌شود", "Голос идёт напрямую между устройствами, ничего не записывается", "La voix passe directement entre les appareils, rien n'est enregistré", "आवाज़ सीधे डिवाइसों के बीच जाती है, कुछ रिकॉर्ड नहीं होता"],
  back_room: ["رجوع", "Back", "Geri dön", "Vegere", "بازگشت", "Вернуться", "Retour", "वापस"],
  in_voice: ["بالغرفة: {c}", "In {c}", "{c} odasında", "Li {c}", "در {c}", "В {c}", "Dans {c}", "{c} में"],
  you: ["أنت", "You", "Sen", "Tu", "تو", "Ты", "Toi", "आप"],
  // explore
  search_people: ["دوّر على اسم أو يوزر", "Search a name or username", "İsim veya kullanıcı adı ara", "Li nav an navê bikarhêner bigere", "جستجوی نام یا نام کاربری", "Имя или ник", "Chercher un nom ou un pseudo", "नाम या यूज़रनेम खोजें"],
  people_crews: ["ناس من طوايفك", "People from your crews", "Ekiplerindeki kişiler", "Mirovên ji komên te", "آدم‌های گروه‌هایت", "Люди из твоих компаний", "Les gens de tes bandes", "आपके ग्रुप्स के लोग"],
  invite_to: ["اعزمه على {c}", "Invite to {c}", "{c} ekibine davet et", "Vexwîne {c}", "دعوت به {c}", "Позвать в {c}", "Inviter dans {c}", "{c} में बुलाएं"],
  open_dash: ["افتح لوحة التحكم الكاملة", "Open the full dashboard", "Tam paneli aç", "Panela tevahî veke", "باز کردن داشبورد کامل", "Открыть полную панель", "Ouvrir le tableau de bord", "पूरा डैशबोर्ड खोलें"],
  maint_title: ["عم نصلّح شغلات", "We're doing some maintenance", "Bakım yapıyoruz", "Em li ser lênêrînê ne", "در حال تعمیرات هستیم", "Идут технические работы", "Maintenance en cours", "मेंटेनेंस चल रहा है"],
  maint_sub: ["طايفة راجعة قريباً. جرّب بعد شوي", "Tayfa will be back soon. Try again in a little while", "Tayfa yakında dönecek. Biraz sonra tekrar dene", "Tayfa zû vedigere. Piştî demekê dîsa biceribîne", "طایفه به‌زودی برمی‌گردد. کمی بعد دوباره امتحان کن", "Tayfa скоро вернётся. Попробуй чуть позже", "Tayfa revient bientôt. Réessaie dans un moment", "Tayfa जल्द लौटेगा। थोड़ी देर बाद कोशिश करें"],
  try_again: ["جرّب هلق", "Try now", "Şimdi dene", "Niha biceribîne", "الان امتحان کن", "Проверить", "Réessayer", "अभी कोशिश करें"],
  signups_closed: ["التسجيل مسكّر حالياً. إذا عندك حساب فوت عليه", "Sign-ups are closed right now. If you have an account, log in", "Kayıtlar şu an kapalı. Hesabın varsa giriş yap", "Tomarkirin niha girtî ye. Ger hesabê te hebe, têkeve", "ثبت‌نام فعلاً بسته است. اگر حساب داری وارد شو", "Регистрация сейчас закрыта. Если есть аккаунт, войди", "Les inscriptions sont fermées. Si tu as un compte, connecte-toi", "अभी साइन अप बंद है। अकाउंट हो तो लॉग इन करें"],
  n_announce: ["إعلان من طايفة: {x}", "From Tayfa: {x}", "Tayfa'dan: {x}", "Ji Tayfa: {x}", "از طایفه: {x}", "От Tayfa: {x}", "De Tayfa : {x}", "Tayfa से: {x}"],
  dismiss: ["سكّر", "Dismiss", "Kapat", "Bigire", "بستن", "Скрыть", "Fermer", "बंद करें"],
  posts_hidden: ["منشوراته بتبين بس لطوايفكن المشتركة", "Posts show only in crews you share", "Gönderiler yalnızca ortak ekiplerde görünür", "Şandî tenê di komên hevpar de xuya dibin", "پست‌ها فقط در گروه‌های مشترک دیده می‌شوند", "Публикации видны только в общих компаниях", "Les posts ne sont visibles que dans vos bandes communes", "पोस्ट सिर्फ़ साझा ग्रुप्स में दिखती हैं"],
});

/* ---------- sounds ---------- */
// Short tones made with WebAudio, so the app ships no sound files.
let actx;
const ac = () => { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; };
const SFX = {
  send: [[880, .06]], msg: [[660, .08], [990, .12]], like: [[520, .05], [780, .08]],
  notif: [[740, .08], [988, .08], [1318, .16]], join: [[523, .07], [659, .07], [784, .14]],
  leave: [[784, .07], [523, .14]], vote: [[600, .06]], tick: [[1200, .025]],
  win: [[523, .1], [659, .1], [784, .1], [1046, .3]],
};
const soundOn = () => A.store.get('sound', true) !== false;
A.sfx = (name) => {
  if (!soundOn()) return;
  try {
    const c = ac(); let t0 = c.currentTime + .01;
    for (const [f, d] of SFX[name] || []) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.16, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d + .02);
      t0 += d * .85;
    }
  } catch { /* no audio device: stay silent */ }
};

/* ---------- helpers ---------- */
const ago = (ts) => {
  const s = (Date.now() - new Date(ts)) / 1000;
  if (s < 60) return t('ago_now');
  if (s < 3600) return t('ago_m', { n: num(Math.floor(s / 60)) });
  if (s < 86400) return t('ago_h', { n: num(Math.floor(s / 3600)) });
  return t('ago_d', { n: num(Math.floor(s / 86400)) });
};
const myName = () => st.profile?.name || '?';
let authed = false;
async function privateChannel(topic) {
  if (!authed) { await st.sb.realtime.setAuth(); authed = true; }
  return st.sb.channel(topic, { config: { private: true, broadcast: { self: true }, presence: { key: uid() } } });
}
// the router splits the hash on '-', so ids travel without their dashes
const hid = (id) => id.replace(/-/g, '');
const go = (h) => { if (location.hash === '#' + h) render(); else location.hash = h; };

/* ---------- notifications ---------- */
const nt = { list: null, chan: null, uid: null };
async function loadNotifs() {
  const { data, error } = await st.sb.from('notifications')
    .select('id,kind,crew_id,post_id,n,read,created_at,actor,who:profiles!notifications_actor_fkey(name),crews(name)')
    .order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  nt.list = data;
  badge();
}
const unread = () => (nt.list || []).filter(x => !x.read).length;
function badge() {
  const n = unread();
  document.querySelectorAll('[data-nbadge]').forEach(b => { b.textContent = n > 9 ? '9+' : num(n); b.hidden = !n; });
  document.title = (n ? `(${n}) ` : '') + t('brand');
  if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
const nText = (x) => {
  const who = `<b><bdi>${esc(x.who?.name || '?')}</bdi></b>`, c = `<bdi>${esc(x.crews?.name || '')}</bdi>`;
  if (x.kind === 'announce') return t('n_announce', { x: `<bdi>${esc(x.body || '')}</bdi>` });
  if (x.kind === 'message') return t(x.n > 1 ? 'n_message' : 'n_message1', { x: who, c, n: num(x.n) });
  return t('n_' + x.kind, { x: who, c });
};
const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };

function startNotifs() {
  nt.uid = uid();
  once('notifs', loadNotifs);
  // postgres_changes respects RLS, so this only ever carries this person's notifications
  nt.chan = st.sb.channel('notifs-' + nt.uid)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: 'user_id=eq.' + nt.uid }, async ({ new: n }) => {
      if (!n || n.read) return;
      const inChat = n.kind === 'message' && on('chat') && crew()?.id === n.crew_id && !document.hidden;
      await loadNotifs().catch(() => {});
      if (inChat) { readCrew(n.crew_id); return; }
      if (n.kind !== 'message') A.sfx('notif');
      const x = nt.list?.find(y => y.id === n.id);
      if (x && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        navigator.serviceWorker?.ready.then(r => r.showNotification(t('brand'), { body: plain(nText(x)), icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'tayfa-' + x.id, data: { hash: hrefFor(x) } })).catch(() => {});
      }
      if (on('notifs')) render();
    })
    .subscribe();
}
function stopAll() {
  if (nt.chan) st.sb.removeChannel(nt.chan);
  nt.chan = null; nt.list = null; nt.uid = null;
  leaveVoice(); leaveGame();
  Object.values(rooms).forEach(r => st.sb.removeChannel(r.chan));
  for (const k in rooms) delete rooms[k];
  authed = false; badge();
}
function readCrew(c) {
  const hit = (nt.list || []).filter(x => !x.read && x.kind === 'message' && x.crew_id === c);
  if (!hit.length) return;
  hit.forEach(x => { x.read = true; });
  badge();
  st.sb.from('notifications').update({ read: true }).in('id', hit.map(x => x.id)).then(({ error }) => error && console.error(error));
}
A.live = { readCrew };
const hrefFor = (x) => (x.kind === 'message' || x.kind === 'join' ? 'chat' : x.kind === 'announce' ? 'notifs' : 'feed');

A.R.notifs = () => {
  if (!nt.list) { once('notifs', loadNotifs); return head(t('notifs')) + loadingView(); }
  const fresh = nt.list.filter(x => !x.read).map(x => x.id);
  if (fresh.length) {
    setTimeout(() => {
      nt.list.forEach(x => { x.read = true; }); badge();
      st.sb.from('notifications').update({ read: true }).in('id', fresh).then(({ error }) => error && console.error(error));
    }, 1200);
  }
  const askPush = 'Notification' in window && Notification.permission === 'default';
  return `${head(t('notifs'))}<div class="pad">
  ${askPush ? `<button class="card tap" data-rl-act="push" style="text-align:start"><span class="ico" style="background:var(--bg)">${I('bell', 'var(--b)', 22)}</span><div class="f1"><div class="b">${t('push')}</div><div class="mu" style="font-size:13px">${t('push_sub')}</div></div></button>` : ''}
  ${!nt.list.length ? `<p class="mu" style="text-align:center;margin-top:32px">${t('no_notifs')}</p>` : nt.list.map(x => `<button class="row tap nrow ${x.read ? '' : 'unread'}" data-rl-n="${x.id}">${rav(x.actor, x.who?.name, 44)}<div class="f1" style="font-size:14px;text-align:start">${nText(x)}<div class="mu" style="font-size:12px">${ago(x.created_at)}</div></div>${x.read ? '' : '<i class="ndot"></i>'}</button>`).join('')}
  </div>`;
};

// bell with a count in the feed header
const feed0 = A.R.feed;
A.R.feed = () => {
  const n = unread();
  const ban = appStatus?.announcement && A.store.get('banner_seen', '') !== appStatus.updated_at
    ? `<div class="abanner"><span class="f1"><bdi>${esc(appStatus.announcement)}</bdi></span><button class="ib" style="width:32px;height:32px" data-rl-act="dismissBanner" aria-label="${t('dismiss')}">${I('x', 'currentColor', 16)}</button></div>` : '';
  return feed0().replace('<div class="pad">', '<div class="pad">' + ban).replace(`<a class="ib" href="#chat"`, `<a class="ib" href="#notifs" style="position:relative" aria-label="${t('notifs')}">${I('bell')}<span class="nbadge" data-nbadge ${n ? '' : 'hidden'}>${n > 9 ? '9+' : num(n)}</span></a><a class="ib" href="#chat"`);
};
const chat0 = A.R.chat;
A.R.chat = (arg) => { const c = crew(); if (c) setTimeout(() => readCrew(c.id)); return chat0(arg); };

async function askPush() {
  if (!('Notification' in window)) return toast(t('failed'));
  const p = await Notification.requestPermission();
  if (p === 'denied') toast(t('push_blocked'));
  render();
}

/* ---------- games: Who among us? ---------- */
const QS = 10, ROUNDS = 5;
const gm = { crewId: null, chan: null, players: {}, state: null };
const lobby = () => ({ phase: 'lobby', round: 0, qs: [], votes: {}, scores: {}, host: null, players: [] });
const isHost = () => gm.state?.host === uid();
const pname = (id) => gm.state?.players.find(p => p.id === id)?.name || gm.players[id]?.name || '?';
const sendState = (s) => gm.chan?.send({ type: 'broadcast', event: 'state', payload: s });

async function joinGame(c) {
  if (gm.crewId === c) return;
  leaveGame();
  gm.crewId = c; gm.state = lobby(); gm.players = {};
  const ch = await privateChannel(`crew:${c}:game`);
  gm.chan = ch;
  ch.on('presence', { event: 'sync' }, () => {
    gm.players = {};
    for (const [id, metas] of Object.entries(ch.presenceState())) gm.players[id] = metas[0];
    // the host may have left mid-game; a player still in the round keeps it alive by restarting
    if (on('game')) render();
  })
    .on('presence', { event: 'join' }, ({ key }) => { if (key !== uid()) { A.sfx('join'); if (isHost()) sendState(gm.state); } })
    .on('broadcast', { event: 'state' }, ({ payload }) => {
      const prev = gm.state?.phase;
      gm.state = payload;
      if (payload.phase === 'q' && prev !== 'q') A.sfx('tick');
      if (payload.phase === 'reveal' && prev !== 'reveal') A.sfx('notif');
      if (payload.phase === 'end' && prev !== 'end') A.sfx('win');
      if (on('game')) render();
    })
    .on('broadcast', { event: 'vote' }, ({ payload }) => {
      if (!isHost() || gm.state.phase !== 'q') return;
      if (!gm.state.players.some(p => p.id === payload.from)) return;
      gm.state.votes[payload.from] = payload.to;
      const here = gm.state.players.filter(p => gm.players[p.id]);
      if (here.every(p => gm.state.votes[p.id])) {
        for (const to of Object.values(gm.state.votes)) gm.state.scores[to] = (gm.state.scores[to] || 0) + 1;
        gm.state.phase = 'reveal';
      }
      sendState(gm.state);
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') await ch.track({ name: myName(), at: Date.now() });
      if (status === 'CHANNEL_ERROR') { toast(t('failed')); }
    });
}
function leaveGame() {
  if (gm.chan) st.sb.removeChannel(gm.chan);
  gm.chan = null; gm.crewId = null; gm.state = null; gm.players = {};
}
// bots fill the table up to 4 so one person can play alone; the host casts their votes
const BOT_NAMES = ['Nemo', 'Zuzu', 'Pixel'];
const botVotes = (s) => { for (const b of s.players.filter(p => p.bot)) { const others = s.players.filter(p => p.id !== b.id); s.votes[b.id] = others[Math.floor(Math.random() * others.length)].id; } };
function startGame() {
  const players = Object.entries(gm.players).map(([id, p]) => ({ id, name: p.name }));
  for (let i = 0; players.length < 4; i++) players.push({ id: 'bot' + i, name: BOT_NAMES[i] + ' · ' + t('bot'), bot: true });
  const pool = Array.from({ length: QS }, (_, i) => i + 1).sort(() => Math.random() - .5);
  const s = { phase: 'q', round: 0, qs: pool.slice(0, ROUNDS), votes: {}, scores: {}, host: uid(), players };
  botVotes(s);
  sendState(s);
}
function nextRound() {
  const s = gm.state;
  if (s.round + 1 >= s.qs.length) s.phase = 'end'; else { s.round++; s.phase = 'q'; s.votes = {}; botVotes(s); }
  sendState(s);
}

const gameCard = (href, icon, title, sub, tint) => `<a class="tap gcard" href="#${href}" style="background:${tint}"><span class="ico" style="background:var(--bg)">${I(icon, 'var(--b)', 26)}</span><span class="b" style="font-size:18px">${title}</span><span class="mu" style="font-size:13px">${sub}</span></a>`;
A.R.games = () => {
  if (!st.crews) { once('crews', loadCrews); return head(t('nav_games')) + loadingView(); }
  const c = crew();
  if (!c) return `<div class="hd"><h1>${t('nav_games')}</h1></div><div class="pad"><p class="mu">${t('no_crew')}</p><a class="btn pri" href="#crews">${t('new_crew')}</a></div>`;
  return `<div class="hd"><h1>${t('nav_games')}</h1><a class="chip" href="#crews"><bdi>${esc(c.name)}</bdi></a></div><div class="pad">
  ${gameCard('game', 'game', t('whous'), t('g_who_sub'), 'var(--p1)')}
  ${gameCard('wheel', 'wheel', t('f_wheel'), t('wheel_sub'), 'var(--p2)')}
  </div>`;
};

A.R.game = () => {
  const c = crew();
  if (!c) return A.R.games();
  if (gm.crewId !== c.id) { joinGame(c.id).catch(fail); }
  const s = gm.state || lobby(), me = uid();
  const top = `<div class="hd"><a class="ib" href="#games" aria-label="${t('back')}">${I('x')}</a><h1 style="font-size:18px">${t('whous')}</h1>${s.phase === 'q' || s.phase === 'reveal' ? `<span class="mu" style="font-size:13px">${t('round_of', { n: num(s.round + 1), m: num(s.qs.length) })}</span>` : ''}</div>`;
  const online = Object.entries(gm.players);
  const hostGone = s.phase !== 'lobby' && s.host && !gm.players[s.host];
  const restart = `<button class="btn sec" data-rl-g="restart">${t('restart')}</button>`;
  if (s.phase === 'lobby') {
    return `${top}<div class="pad">
    <div class="card" style="flex-direction:column;align-items:stretch;gap:12px"><div class="mu" style="font-size:13px">${t('in_lobby')} · ${num(online.length)}</div>
    <div class="row" style="flex-wrap:wrap;gap:12px">${online.map(([id, p]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:64px">${rav(id, p.name, 52)}<span style="font-size:12px;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><bdi>${esc(id === me ? t('you') : p.name)}</bdi></span></div>`).join('')}</div></div>
    ${online.length < 4 ? `<p class="mu" style="margin:0">${t('bots_fill')}</p>` : ''}
    <button class="btn pri" data-rl-g="start">${t('start')}</button>
    <button class="btn sec" data-rl-g="invite">${I('chat', 'currentColor', 18)} ${t('call_crew')}</button></div>`;
  }
  if (s.phase === 'end') {
    const rank = s.players.map(p => [p, s.scores[p.id] || 0]).sort((a, b) => b[1] - a[1]);
    const tops = rank.filter(r => r[1] === rank[0][1]); // a tie crowns everyone on top
    return `${top}<div class="pad">
    <div class="win-card"><div class="mu">${t('finish')}</div><div style="font-size:22px;font-weight:600"><bdi>${t('most_titles', { x: esc(tops.map(([p]) => p.name).join(' · ')) })}</bdi></div><div class="row" style="justify-content:center">${tops.map(([p]) => rav(p.id, p.name, 72)).join('')}</div></div>
    ${rank.map(([p, n], i) => `<div class="card">${rav(p.id, p.name, 36)}<span class="f1 b"><bdi>${esc(p.name)}</bdi></span><span class="b" style="font-variant-numeric:tabular-nums">${t('votes', { n: num(n) })}</span></div>`).join('')}
    ${isHost() || hostGone ? `<button class="btn pri" data-rl-g="restart">${t('play_again')}</button>` : `<p class="mu" style="text-align:center">${t('wait_host', { x: esc(pname(s.host)) })}</p>`}</div>`;
  }
  const q = t('q' + s.qs[s.round]);
  if (s.phase === 'q') {
    const mine = s.votes[me], n = Object.keys(s.votes).length, playing = s.players.some(p => p.id === me);
    return `${top}<div class="pad">
    <div class="qcard">${q}</div>
    <div class="g2">${s.players.map(p => `<button class="tap vbtn ${mine === p.id ? 'on' : ''}" data-rl-vote="${p.id}" ${playing && !mine ? '' : 'disabled'} aria-pressed="${mine === p.id}">${rav(p.id, p.name, 48)}<span class="b"><bdi>${esc(p.id === me ? t('you') : p.name)}</bdi></span></button>`).join('')}</div>
    <p class="mu" style="text-align:center;margin:0">${mine ? t('voted_n', { n: num(n), m: num(s.players.length) }) : t('pick_one')}</p>
    ${hostGone ? `<p class="mu" style="text-align:center;margin:0">${t('host_left')}</p>${restart}` : ''}</div>`;
  }
  // reveal
  const tally = {};
  Object.values(s.votes).forEach(to => { tally[to] = (tally[to] || 0) + 1; });
  const rows = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const top1 = rows[0];
  return `${top}<div class="pad">
  <div class="qcard">${q}</div>
  ${top1 ? `<div class="win-card"><div class="mu">${t('crew_says')}</div>${rav(top1[0], pname(top1[0]), 72)}<div style="font-size:22px;font-weight:600"><bdi>${esc(pname(top1[0]))}</bdi></div></div>` : ''}
  ${rows.map(([id, n]) => `<div class="card">${rav(id, pname(id), 32)}<span class="f1"><bdi>${esc(pname(id))}</bdi></span><span class="b">${t('votes', { n: num(n) })}</span></div>`).join('')}
  ${isHost() ? `<button class="btn pri" data-rl-g="next">${s.round + 1 >= s.qs.length ? t('finish') : t('next')}</button>` : hostGone ? restart : `<p class="mu" style="text-align:center;margin:0">${t('wait_host', { x: esc(pname(s.host)) })}</p>`}</div>`;
};

/* ---------- games: outing wheel ---------- */
const wh = { crewId: null, members: null, pick: null, spinning: false };
A.R.wheel = () => {
  const c = crew();
  if (!c) return A.R.games();
  if (wh.crewId !== c.id) {
    wh.crewId = c.id; wh.members = null; wh.pick = null;
    once('wheel' + c.id, async () => {
      const { data, error } = await st.sb.from('crew_members').select('user_id,profiles(name)').eq('crew_id', c.id);
      if (error) throw error;
      wh.members = data.map(x => ({ id: x.user_id, name: x.profiles?.name || '?' }));
    });
  }
  const m = wh.members;
  return `<div class="hd"><a class="ib" href="#games" aria-label="${t('back')}">${I('x')}</a><h1 style="font-size:18px">${t('f_wheel')}</h1></div><div class="pad">
  <p class="mu" style="margin:0">${t('wheel_sub')}</p>
  <div class="wheel-stage"><div id="wheel-name" class="wheel-name">${wh.pick ? `<bdi>${esc(wh.pick.name)}</bdi>` : '?'}</div></div>
  ${!m ? `<p class="mu">${t('members_load')}</p>` : `<div class="row" style="flex-wrap:wrap;justify-content:center;gap:8px">${m.map(p => `<span class="chip ${wh.pick?.id === p.id ? 'on' : ''}"><bdi>${esc(p.name)}</bdi></span>`).join('')}</div>
  <button class="btn pri" data-rl-g="spin" ${m.length < 2 ? 'disabled style="opacity:.5"' : ''}>${I('wheel', '#fff', 20)} ${t('spin')}</button>`}</div>`;
};
function spin() {
  const m = wh.members;
  if (!m || m.length < 2 || wh.spinning) return;
  wh.spinning = true;
  const end = m[Math.floor(Math.random() * m.length)];
  let i = 0, delay = 50;
  const step = () => {
    const el = document.getElementById('wheel-name');
    const p = m[i++ % m.length];
    if (el) el.textContent = p.name;
    A.sfx('tick');
    delay *= 1.12;
    if (delay < 420 || p !== end) setTimeout(step, delay);
    else { wh.pick = end; wh.spinning = false; A.sfx('win'); render(); }
  };
  step();
}

/* ---------- voice rooms ---------- */
// Each crew has one room: a private channel whose presence says who is in voice,
// with WebRTC audio sent directly between people (mesh, fine for small groups).
// shortcut: STUN only; people on strict mobile networks may not hear each other until a TURN server is added
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const rooms = {}; // crewId -> { chan, people: {id: {name, muted}} }
const vc = { crewId: null, stream: null, peers: {}, muted: false, meters: {}, timer: null };
const audioBox = () => document.getElementById('rl-audio') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'rl-audio', hidden: true }));

async function roomChan(c) {
  if (rooms[c]) return rooms[c];
  const r = rooms[c] = { chan: null, people: {} };
  const ch = r.chan = await privateChannel(`crew:${c}:room`);
  ch.on('presence', { event: 'sync' }, () => {
    r.people = {};
    for (const [id, metas] of Object.entries(ch.presenceState())) r.people[id] = metas[metas.length - 1];
    if (vc.crewId === c) syncPeers();
    if (on('rooms') || on('voice')) render();
    liveBar();
  })
    .on('presence', { event: 'join' }, ({ key }) => { if (vc.crewId === c && key !== uid()) A.sfx('join'); })
    .on('presence', { event: 'leave' }, ({ key }) => { if (vc.crewId === c && key !== uid()) { A.sfx('leave'); dropPeer(key); } })
    .on('broadcast', { event: 'sig' }, ({ payload }) => { if (vc.crewId === c && payload.to === uid()) onSignal(payload).catch(console.error); })
    .subscribe();
  return r;
}
const signal = (to, data) => rooms[vc.crewId]?.chan.send({ type: 'broadcast', event: 'sig', payload: { from: uid(), to, ...data } });

function peer(id) {
  if (vc.peers[id]) return vc.peers[id];
  const pc = new RTCPeerConnection({ iceServers: ICE });
  pc.q = [];
  vc.stream.getTracks().forEach(tr => pc.addTrack(tr, vc.stream));
  pc.onicecandidate = (e) => { if (e.candidate) signal(id, { ice: e.candidate.toJSON() }); };
  pc.ontrack = (e) => {
    let el = document.getElementById('rl-a-' + id);
    if (!el) { el = document.createElement('audio'); el.id = 'rl-a-' + id; el.autoplay = true; el.playsInline = true; audioBox().appendChild(el); }
    el.srcObject = e.streams[0];
    el.play().catch(() => {});
    meter(id, e.streams[0]);
  };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') dropPeer(id); };
  return (vc.peers[id] = pc);
}
async function onSignal(p) {
  if (p.sdp) {
    const pc = peer(p.from);
    await pc.setRemoteDescription(p.sdp);
    for (const c of pc.q.splice(0)) await pc.addIceCandidate(c).catch(() => {});
    if (p.sdp.type === 'offer') {
      await pc.setLocalDescription(await pc.createAnswer());
      signal(p.from, { sdp: pc.localDescription.toJSON() });
    }
  } else if (p.ice) {
    const pc = peer(p.from);
    if (pc.remoteDescription) await pc.addIceCandidate(p.ice).catch(() => {}); else pc.q.push(p.ice);
  }
}
// the person with the smaller id calls, so each pair connects once
async function syncPeers() {
  const people = rooms[vc.crewId]?.people || {};
  for (const id of Object.keys(people)) {
    if (id === uid() || vc.peers[id] || !vc.stream) continue;
    if (uid() < id) {
      const pc = peer(id);
      await pc.setLocalDescription(await pc.createOffer());
      signal(id, { sdp: pc.localDescription.toJSON() });
    }
  }
  for (const id of Object.keys(vc.peers)) if (!people[id]) dropPeer(id);
}
function dropPeer(id) {
  vc.peers[id]?.close(); delete vc.peers[id];
  document.getElementById('rl-a-' + id)?.remove();
  delete vc.meters[id];
}
function meter(id, stream) {
  try {
    const an = ac().createAnalyser(); an.fftSize = 256;
    ac().createMediaStreamSource(stream).connect(an);
    vc.meters[id] = an;
  } catch { /* no meter on this browser */ }
}
function tickMeters() {
  const buf = new Uint8Array(128);
  for (const [id, an] of Object.entries(vc.meters)) {
    an.getByteTimeDomainData(buf);
    let sum = 0; for (const v of buf) sum += (v - 128) ** 2;
    const talking = Math.sqrt(sum / buf.length) > 6 && !(id === uid() && vc.muted);
    document.querySelectorAll(`[data-vav="${id}"]`).forEach(el => el.classList.toggle('talking', talking));
  }
}
async function joinVoice(c) {
  if (vc.crewId === c) return;
  if (vc.crewId) await leaveVoice();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch { return toast(t('mic_denied')); }
  const r = await roomChan(c);
  Object.assign(vc, { crewId: c, stream, muted: false, peers: {} });
  meter(uid(), stream);
  vc.timer = setInterval(tickMeters, 150);
  await r.chan.track({ name: myName(), muted: false });
  A.sfx('join');
  syncPeers().catch(console.error);
  render();
}
async function leaveVoice() {
  if (!vc.crewId) return;
  const r = rooms[vc.crewId];
  Object.keys(vc.peers).forEach(dropPeer);
  vc.stream?.getTracks().forEach(tr => tr.stop());
  clearInterval(vc.timer);
  Object.assign(vc, { crewId: null, stream: null, peers: {}, meters: {}, muted: false, timer: null });
  await r?.chan.untrack();
  A.sfx('leave');
  liveBar();
}
function toggleMute() {
  if (!vc.stream) return;
  vc.muted = !vc.muted;
  vc.stream.getAudioTracks().forEach(tr => { tr.enabled = !vc.muted; });
  rooms[vc.crewId]?.chan.track({ name: myName(), muted: vc.muted });
  render();
}

A.R.rooms = () => {
  if (!st.crews) { once('crews', loadCrews); return `<div class="hd"><h1>${t('rooms_title')}</h1></div>` + loadingView(); }
  st.crews.forEach(c => { if (!rooms[c.id]) roomChan(c.id).catch(fail); });
  return `<div class="hd"><h1>${t('rooms_title')}</h1></div><div class="pad">
  ${!st.crews.length ? `<p class="mu">${t('no_crew')}</p><a class="btn pri" href="#crews">${t('new_crew')}</a>` : st.crews.map((c, i) => {
    const ppl = Object.entries(rooms[c.id]?.people || {}), live = ppl.length > 0;
    return `<a class="tap rcard" href="#voice-${hid(c.id)}" style="background:${live ? 'var(--p1)' : 'var(--gr)'}"><div class="row">${live ? `<span class="pill" style="background:var(--bg)"><i class="live"></i>${t('live')}</span>` : ''}<span class="mu" style="font-size:12px">${live ? t('in_room_n', { n: num(ppl.length) }) : t('room_empty')}</span></div><span class="b" style="font-size:18px"><bdi>${t('room_of', { c: esc(c.name) })}</bdi></span>${live ? `<span class="row" style="gap:0">${ppl.slice(0, 6).map(([id, p]) => rav(id, p.name, 30)).join('')}</span>` : ''}</a>`;
  }).join('')}
  <p class="mu" style="font-size:12px;text-align:center;margin:0">${t('voice_note')}</p></div>`;
};
A.R.voice = (cid) => {
  if (!st.crews) { once('crews', loadCrews); return loadingView(); }
  const c = st.crews.find(x => hid(x.id) === cid);
  if (!c) { setTimeout(() => go('rooms')); return loadingView(); }
  if (!rooms[c.id]) roomChan(c.id).catch(fail);
  const people = Object.entries(rooms[c.id]?.people || {}), inside = vc.crewId === c.id;
  return `<div class="hd"><a class="ib" href="#rooms" aria-label="${t('back')}">${I('back')}</a><h1 style="font-size:18px"><bdi>${t('room_of', { c: esc(c.name) })}</bdi></h1>${people.length ? `<span class="pill"><i class="live"></i>${t('live')}</span>` : ''}</div>
  <div class="pad">
  ${!people.length ? `<p class="mu" style="text-align:center;margin-top:24px">${t('room_empty')}</p>` : `<div class="g3" style="row-gap:20px;text-align:center">${people.map(([id, p]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="vav" data-vav="${id}">${rav(id, p.name, 72)}${p.muted ? `<span class="vmute">${I('micoff', '#fff', 14)}</span>` : ''}</span><span class="b" style="font-size:14px"><bdi>${esc(id === uid() ? t('you') : p.name)}</bdi></span></div>`).join('')}</div>`}
  <div class="room-bar">${inside
    ? `<button class="btn sec f1" data-rl-v="leave">${t('leave')}</button><button class="ib vmic ${vc.muted ? '' : 'on'}" data-rl-v="mute" aria-pressed="${!vc.muted}" aria-label="${t(vc.muted ? 'unmute' : 'mute')}">${I(vc.muted ? 'micoff' : 'mic', vc.muted ? 'currentColor' : '#fff', 24)}</button>`
    : `<button class="btn pri f1" data-rl-v="join" data-c="${c.id}">${I('mic', '#fff', 20)} ${t('join_voice')}</button>`}</div>
  <p class="mu" style="font-size:12px;text-align:center;margin:0">${t('voice_note')}</p></div>`;
};

// small bar that keeps you in touch with the room while you use the rest of the app
function liveBar() {
  let bar = document.getElementById('livebar');
  const show = vc.crewId && !on('voice');
  if (!show) { bar?.remove(); return; }
  const c = st.crews?.find(x => x.id === vc.crewId);
  if (!bar) { bar = document.createElement('div'); bar.id = 'livebar'; document.getElementById('tabs')?.before(bar); }
  bar.innerHTML = `<i class="live"></i><span class="f1"><bdi>${t('in_voice', { c: esc(c?.name || '') })}</bdi></span><button class="chip" data-rl-v="mute">${I(vc.muted ? 'micoff' : 'mic', 'currentColor', 16)}</button><a class="chip" href="#voice-${hid(vc.crewId)}">${t('back_room')}</a>`;
}

/* ---------- explore: people ---------- */
const ex = { q: '', res: null, crewPeople: null, timer: null };
async function crewPeople() {
  if (!st.crews) await loadCrews();
  const ids = st.crews.map(c => c.id);
  if (!ids.length) { ex.crewPeople = []; return; }
  const { data, error } = await st.sb.from('crew_members').select('user_id,profiles(name,username,uni)').in('crew_id', ids);
  if (error) throw error;
  const seen = new Map();
  data.forEach(x => { if (x.user_id !== uid() && x.profiles) seen.set(x.user_id, { id: x.user_id, ...x.profiles }); });
  ex.crewPeople = [...seen.values()];
}
async function searchPeople(q) {
  const clean = q.replace(/[%,()*\\]/g, '').trim();
  if (clean.length < 2) { ex.res = null; return; }
  const { data, error } = await st.sb.from('profiles').select('id,name,username,uni').or(`username.ilike.%${clean}%,name.ilike.%${clean}%`).neq('id', uid()).not('username', 'is', null).limit(20);
  if (error) throw error;
  ex.res = data;
}
const personRow = (p) => `<a class="card tap" href="#user-${hid(p.id)}">${rav(p.id, p.name, 44)}<div class="f1"><div class="b"><bdi>${esc(p.name)}</bdi></div><div class="mu" style="font-size:13px" dir="ltr">@${esc(p.username || '')}</div></div></a>`;
const resultsHtml = () => !ex.q.trim() || ex.q.trim().length < 2 ? '' : !ex.res ? `<p class="mu">${t('loading')}</p>` : !ex.res.length ? `<p class="mu">${t('no_results')}</p>` : ex.res.map(personRow).join('');
A.R.explore = () => {
  if (!ex.crewPeople) once('crewPeople', crewPeople);
  return `<div class="hd"><h1>${t('explore')}</h1></div><div class="pad">
  <label class="search">${I('search', 'var(--mu)', 20)}<input data-rl-q class="f1" value="${esc(ex.q)}" placeholder="${t('search_people')}" aria-label="${t('search_people')}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
  <div id="rl-res" style="display:flex;flex-direction:column;gap:8px">${resultsHtml()}</div>
  ${ex.q.trim().length >= 2 ? '' : `<div class="h2">${t('people_crews')}</div>${!ex.crewPeople ? `<p class="mu">${t('loading')}</p>` : !ex.crewPeople.length ? `<p class="mu">${t('no_crew')}</p>` : ex.crewPeople.map(personRow).join('')}`}
  </div>`;
};
A.view.addEventListener('input', (e) => {
  if (e.target.dataset.rlQ == null) return;
  ex.q = e.target.value;
  clearTimeout(ex.timer);
  ex.timer = setTimeout(async () => {
    const q = ex.q;
    await searchPeople(q).catch(fail);
    if (q !== ex.q || !on('explore')) return;
    const box = document.getElementById('rl-res');
    if (box) box.innerHTML = resultsHtml();
    // the "people from your crews" list hides while searching
    const h2 = document.querySelector('#view .h2');
    if (h2 && (q.trim().length >= 2) !== !h2.isConnected) render();
  }, 300);
});

const usr = {};
A.R.user = (short) => {
  const id = (short || '').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  if (id === uid()) { setTimeout(() => go('profile')); return loadingView(); }
  const u = usr[id];
  if (!u) {
    once('user' + id, async () => {
      const [p, posts] = await Promise.all([
        st.sb.from('profiles').select('id,name,username,uni').eq('id', id).maybeSingle(),
        st.sb.from('posts').select('id,image_path,caption').eq('user_id', id).order('created_at', { ascending: false }).limit(60),
      ]);
      if (p.error) throw p.error;
      if (posts.error) throw posts.error;
      if (posts.data.length) {
        const { data: s } = await st.sb.storage.from('photos').createSignedUrls(posts.data.map(x => x.image_path), 3600);
        (s || []).forEach(x => { if (x.signedUrl) st.urls[x.path] = x.signedUrl; });
      }
      usr[id] = { p: p.data, posts: posts.data };
    });
    return head('') + loadingView();
  }
  if (!u.p) return head('') + `<div class="pad"><p class="mu">${t('no_results')}</p></div>`;
  const c = crew();
  return `${head(`<bdi dir="ltr">${esc(u.p.username || '')}</bdi>`, 'explore')}<div class="pad">
  <div class="row" style="gap:20px">${rav(u.p.id, u.p.name, 84)}<div class="f1"><div class="b" style="font-size:18px"><bdi>${esc(u.p.name)}</bdi></div>${u.p.uni ? `<div class="mu"><bdi>${esc(u.p.uni)}</bdi></div>` : ''}<div class="mu" style="font-size:13px">${num(u.posts.length)} ${t('posts_n')}</div></div></div>
  ${c ? `<button class="btn pri" data-rl-invite="${c.id}">${t('invite_to', { c: esc(c.name) })}</button>` : ''}
  ${u.posts.length ? `<div class="pgrid">${u.posts.map(x => `<div>${st.urls[x.image_path] ? `<img src="${esc(st.urls[x.image_path])}" alt="${esc(x.caption || '')}" loading="lazy">` : ''}</div>`).join('')}</div>` : `<p class="mu" style="text-align:center">${t('posts_hidden')}</p>`}
  </div>`;
};

/* ---------- settings ---------- */
const tog = (act, onState, label, sub, icon) => `<button class="card tap" data-rl-act="${act}" role="switch" aria-checked="${onState}" style="text-align:start"><span class="ico" style="background:var(--bg)">${I(icon, 'currentColor', 22)}</span><div class="f1"><div class="b">${label}</div>${sub ? `<div class="mu" style="font-size:13px">${sub}</div>` : ''}</div><span class="tog ${onState ? 'on' : ''}" aria-hidden="true"><i></i></span></button>`;
A.R.settings = () => {
  const S = A.S, cur = S.lang || document.documentElement.lang;
  const perm = 'Notification' in window ? Notification.permission : 'denied';
  return `${head(t('settings'), 'profile')}<div class="pad">
  <div class="h2">${t('language')}</div>${A.langGrid(cur)}
  <div class="h2">${t('theme')}</div><div class="row">${['light', 'dark'].map(x => `<button class="btn f1 ${S.theme === x ? 'pri' : 'sec'}" data-theme="${x}">${I(x === 'dark' ? 'star' : 'sun', 'currentColor', 18)} ${t(x)}</button>`).join('')}</div>
  <div class="h2">${t('notifs')}</div>
  ${tog('sound', soundOn(), t('sound'), '', 'vol')}
  ${tog('push', perm === 'granted', t('push'), perm === 'denied' ? t('push_blocked') : t('push_sub'), 'bell')}
  <div class="h2">${t('account')}</div>
  <button class="btn sec" data-rl-act="changePw">${t('change_pw')}</button>
  ${st.profile?.is_admin ? `<a class="btn pri" href="#admin">${t('admin')}</a>` : ''}
  <button class="btn sec" data-rl-act="logout">${t('logout')}</button>
  <p class="mu" style="text-align:center;font-size:12px;margin:8px 0 0">${t('brand')} · ${t('version')} ${VERSION}</p></div>`;
};

/* ---------- clicks ---------- */
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-rl-g],[data-rl-vote],[data-rl-v],[data-rl-n],[data-rl-act="sound"],[data-rl-act="push"]');
  if (!el) return;
  const d = el.dataset;
  try {
    if (d.rlAct === 'sound') { e.stopImmediatePropagation(); A.store.set('sound', !soundOn()); A.sfx('tick'); render(); return; }
    if (d.rlAct === 'push') {
      e.stopImmediatePropagation();
      if (!('Notification' in window) || Notification.permission === 'denied') return toast(t('push_blocked'));
      if (Notification.permission === 'granted') return toast(t('push_sub'));
      return askPush();
    }
    if (d.rlN) {
      const x = nt.list?.find(y => y.id === +d.rlN);
      if (x?.crew_id && x.kind !== 'like' && x.kind !== 'comment') { st.crewId = x.crew_id; A.store.set('crew', x.crew_id); }
      return go(x ? hrefFor(x) : 'feed');
    }
    if (d.rlVote) {
      if (gm.state?.phase !== 'q' || gm.state.votes[uid()]) return;
      gm.state.votes[uid()] = d.rlVote;
      A.sfx('vote'); render();
      gm.chan.send({ type: 'broadcast', event: 'vote', payload: { from: uid(), to: d.rlVote } });
      return;
    }
    if (d.rlG === 'start') return startGame();
    if (d.rlG === 'next') return nextRound();
    if (d.rlG === 'restart') return sendState(lobby());
    if (d.rlG === 'spin') return spin();
    if (d.rlG === 'invite') {
      const c = crew();
      const { error } = await st.sb.from('messages').insert({ crew_id: c.id, body: t('game_invite_msg') });
      if (error) throw error;
      A.sfx('send'); toast(t('sent_ok'));
      return;
    }
    if (d.rlV === 'join') return joinVoice(d.c);
    if (d.rlV === 'leave') { await leaveVoice(); return render(); }
    if (d.rlV === 'mute') { toggleMute(); liveBar(); }
  } catch (err) { fail(err); }
}, true);

/* ---------- app status set from the owner dashboard ---------- */
let appStatus = null, statusAt = 0;
async function loadStatus() {
  const { data, error } = await st.sb.rpc('app_status');
  if (error) throw error;
  const changed = JSON.stringify(data) !== JSON.stringify(appStatus);
  appStatus = data; statusAt = Date.now();
  if (changed) render();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && st.sb && Date.now() - statusAt > 30000) loadStatus().catch(console.error); });
A.R.maint = () => `<div class="auth fade"><div class="auth-box" style="text-align:center;align-items:center">${A.appIcon(64)}<div class="b" style="font-size:20px">${t('maint_title')}</div><p class="mu" style="margin:0">${t('maint_sub')}</p><button class="btn pri" data-rl-act="retryStatus">${t('try_again')}</button><button class="btn sec" data-rl-act="logout">${t('logout')}</button></div></div>`;
const login0 = A.R.login;
A.R.login = () => {
  const html = login0();
  if (st.authMode !== 'signup' || appStatus?.signups_open !== false) return html;
  return html.replace(/<form data-rform="signup"[\s\S]*?<\/form>/, `<p class="auth-err" role="alert" style="margin:0;text-align:center">${t('signups_closed')}</p>`);
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rl-act="dismissBanner"],[data-rl-act="retryStatus"]');
  if (!b) return;
  e.stopImmediatePropagation();
  if (b.dataset.rlAct === 'dismissBanner') { A.store.set('banner_seen', appStatus.updated_at); render(); }
  else loadStatus().catch(fail);
}, true);

/* ---------- routing: start live features after sign-in ---------- */
const OLD = { room: 'rooms', story: 'feed', reels: 'explore', uni: 'explore', play: 'game', fun: 'wheel', mood: 'games', food: 'feed', picks: 'feed', events: 'feed', map: 'feed', split: 'feed', streaks: 'games', league: 'games', venue: 'feed', myqr: 'crews', scan: 'crews', titles: 'profile', more: 'settings', security: 'settings' };
A.NOTABS.push('game', 'wheel', 'voice', 'maint');
const gate0 = A.gate;
A.gate = (h) => {
  const g = gate0(h);
  if (st.sb && !statusAt) { statusAt = 1; loadStatus().catch((e) => { statusAt = 0; console.error(e); }); }
  const ready = st.session && st.profile?.username && !st.profile.banned;
  if (ready && nt.uid !== uid()) { if (nt.uid) stopAll(); startNotifs(); }
  if (!st.session && nt.uid) stopAll();
  if (g) return g;
  const name = h.split('-')[0];
  if (appStatus?.maintenance && st.session && !st.profile?.is_admin) return name === 'maint' ? null : 'maint';
  if (name === 'maint') return 'feed';
  if (OLD[name]) return OLD[name]; // links saved from the old demo screens
  if (name !== 'game' && gm.crewId) leaveGame();
  setTimeout(liveBar);
  return null;
};
window.addEventListener('pagehide', () => { leaveVoice(); });
