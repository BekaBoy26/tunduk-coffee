'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, Clock3, Coffee, Instagram, MapPin, Menu as MenuIcon, Minus, Plus, Sparkles, X } from 'lucide-react';

const menuItems = [
  { name: 'Флэт уайт', detail: 'Двойной эспрессо · молоко', price: '190', category: 'coffee', image: 'photo-1461023058943-07fcbe16d735', tag: true },
  { name: 'Капучино', detail: 'Классика на овсяном или обычном', price: '180', category: 'coffee', image: 'photo-1572442388796-11668a67e53d' },
  { name: 'Фильтр дня', detail: 'Меняем зерно каждую неделю', price: '160', category: 'coffee', image: 'photo-1495474472287-4d71bcdd2085' },
  { name: 'Синнабон', detail: 'С корицей и сливочным кремом', price: '210', category: 'sweet', image: 'photo-1509440159596-0249088772ff', tag: true }
];
const photo = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const galleryImage = (src: string, width = 1200) => src.startsWith('http') ? src : photo(src, width);
const formatPhone = (value: string) => { const digits = value.replace(/\D/g, '').replace(/^996/, '').slice(0, 9); return digits ? `+996 ${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3, 6)}` : ''}${digits.length > 6 ? ` ${digits.slice(6, 9)}` : ''}` : '+996 '; };

export default function CafeLanding() {
  const t = useTranslations();
  const locale = useLocale();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [category, setCategory] = useState('all');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notice, setNotice] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; phone: string; role: string } | null>(null);
  const [dbItems, setDbItems] = useState<typeof menuItems | null>(null);
  const [dbGallery, setDbGallery] = useState<Array<{ url: string; altRu: string; altKy?: string | null }> | null>(null);
  const [cafeAddress, setCafeAddress] = useState('Бишкек, ул. Исанова, 42');
  const [cafePhone, setCafePhone] = useState('+996555123456');
  const [cafeAbout, setCafeAbout] = useState('');
  const [cafeTagline, setCafeTagline] = useState('');
  const [cafeMap, setCafeMap] = useState('https://2gis.kg/bishkek');
  const [cafeWhatsApp, setCafeWhatsApp] = useState('996555123456');
  const [cafeInstagram, setCafeInstagram] = useState('https://instagram.com');
  const items = (dbItems || menuItems).filter(item => category === 'all' || item.category === category || (category === 'sweet' && item.category === 'dessert'));
  const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const switchLocale = locale === 'ru' ? 'ky' : 'ru';
  const fallbackGallery: Array<[string, string]> = [
    ['photo-1445116572660-236099ec97a0', locale === 'ru' ? 'Утренний свет в зале' : 'Залдагы таңкы жарык'],
    ['photo-1517248135467-4c7edcad34c4', locale === 'ru' ? 'Стол для долгих встреч' : 'Узак жолугушуулар үчүн үстөл'],
    ['photo-1495474472287-4d71bcdd2085', locale === 'ru' ? 'Кофе, сваренный с вниманием' : 'Көңүл коюп демделген кофе'],
    ['photo-1501339847302-ac426a4a7cbb', locale === 'ru' ? 'Вечер под одним шаныраком' : 'Бир шаңырактын астындагы кеч']
  ];
  const gallery: Array<[string, string]> = dbGallery?.length
    ? dbGallery.map(item => [item.url, locale === 'ru' ? (item.altRu || 'Интерьер кофейни') : (item.altKy || item.altRu || 'Ички көрүнүш')])
    : fallbackGallery;

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('section-entered');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    document.querySelectorAll('.about, .menu-section, .space-section, .gallery-section, .booking-section, .reviews-section, .contact-section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' }).then(async response => response.ok ? (await response.json()).user : null).then(value => { if (value) { setUser(value); setBookingName(value.name); setBookingPhone(value.phone); } }).catch(() => undefined);
    fetch('/api/settings').then(async response => response.ok ? response.json() : null).then(value => { if (value) { if (value.address) setCafeAddress(value.address); if (value.phone) setCafePhone(value.phone); if (value.aboutRu) setCafeAbout(locale === 'ru' ? value.aboutRu : (value.aboutKy || value.aboutRu)); if (value.taglineRu) setCafeTagline(locale === 'ru' ? value.taglineRu : (value.taglineKy || value.taglineRu)); if (value.mapUrl) setCafeMap(value.mapUrl); if (value.whatsapp) setCafeWhatsApp(value.whatsapp); if (value.instagram) setCafeInstagram(value.instagram); } }).catch(() => undefined);
    fetch('/api/menu').then(async response => response.ok ? response.json() : null).then(value => {
      if (!Array.isArray(value) || !value.length) return;
      const mapped = value.flatMap((entry: { id: string; items?: Array<{ id: string; nameRu: string; descriptionRu?: string; price: number; imageUrl?: string; tags?: string[] }> }) => (entry.items || []).map(item => ({ name: item.nameRu, detail: item.descriptionRu || '', price: String(item.price), category: entry.id, image: item.imageUrl?.match(/photo-[a-zA-Z0-9-]+/)?.[0] || 'photo-1461023058943-07fcbe16d735', tag: (item.tags || []).length > 0 })));
      if (mapped.length) setDbItems(mapped as typeof menuItems);
    }).catch(() => undefined);
    fetch('/api/gallery').then(async response => response.ok ? response.json() : null).then(value => {
      if (Array.isArray(value) && value.length) setDbGallery(value);
    }).catch(() => undefined);
  }, [locale]);
  useEffect(() => {
    if (!date) return;
    let current = true;
    fetch(`/api/bookings/availability?date=${date}&guests=${guests}`)
      .then(async response => response.ok ? response.json() : null)
      .then(value => { if (current && value && Array.isArray(value.slots)) setSlots(value.slots); })
      .catch(() => { if (current) setSlots([]); });
    return () => { current = false; };
  }, [date, guests]);

  function reserve() {
    if (!date || !time) { setNotice(locale === 'ru' ? 'Выберите дату и время, чтобы продолжить.' : 'Улантуу үчүн күндү жана убакытты тандаңыз.'); return; }
    if (user) {
      void submitBooking(user.name, user.phone);
      return;
    }
    setBookingOpen(true);
  }

  async function submitBooking(nameOverride?: string, phoneOverride?: string) {
    const finalName = (nameOverride ?? bookingName).trim();
    const finalPhone = (phoneOverride ?? bookingPhone).trim();
    if (!finalName || !finalPhone) {
      setNotice(locale === 'ru' ? 'Укажите имя и телефон для брони.' : 'Брондоо үчүн атыңызды жана телефонуңузду жазыңыз.');
      return;
    }
    setBusy(true); setNotice('');
    try {
      const response = await fetch('/api/bookings', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, time, guests, name: finalName, phone: finalPhone }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message || (locale === 'ru' ? 'Не удалось оформить бронь.' : 'Брондоого мүмкүн болгон жок.'));
      setBookingOpen(false);
      setNotice(locale === 'ru' ? `Столик успешно забронирован на ${date} (${time})!` : `Үстөл ${date} (${time}) үчүн ийгиликтүү брондолду!`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Ошибка сети.'); }
    finally { setBusy(false); }
  }

  async function authenticate() {
    setAuthBusy(true); setAuthNotice('');
    try {
      const response = await fetch('/api/auth/quick-access', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: authPassword,
          name: authName.trim() || undefined,
          phone: authPhone.trim() || undefined
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || (locale === 'ru' ? 'Не удалось войти' : 'Кирүү мүмкүн болгон жок'));
      setUser(data.user);
      setBookingName(data.user.name);
      setBookingPhone(data.user.phone);
      setAuthOpen(false);
      setAuthPassword('');
      setNotice(locale === 'ru' ? `Добро пожаловать, ${data.user.name}!` : `Кош келиңиз, ${data.user.name}!`);
    } catch (error) { setAuthNotice(error instanceof Error ? error.message : 'Ошибка сети.'); }
    finally { setAuthBusy(false); }
  }

  async function logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      setUser(null);
      setNotice(locale === 'ru' ? 'Вы вышли из системы.' : 'Сиз чыктыңыз.');
    } catch {}
  }

  const businessSchema = { '@context': 'https://schema.org', '@type': 'CafeOrCoffeeShop', name: 'Tunduk Coffee', description: cafeTagline || t('hero.body'), address: { '@type': 'PostalAddress', streetAddress: cafeAddress, addressLocality: 'Бишкек', addressCountry: 'KG' }, telephone: cafePhone, openingHours: 'Mo-Su 08:00-22:00', servesCuisine: ['Coffee', 'Cafe'] };
  return <main><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }} />
    <div className="announcement"><span><span className="open-dot" /> {locale === 'ru' ? 'Открыты сегодня до 22:00' : 'Бүгүн 22:00гө чейин ачык'}</span><a href="#contacts">Бишкек · ул. Исанова, 42 <ArrowUpRight size={13} /></a></div>
    <header className="site-header">
      <Link className="brand" href={`/${locale}`} aria-label="Tunduk Coffee"><Image src="/favicon.svg" alt="" width={31} height={31} className="brand-mark" /><span className="brand-name">Tunduk Coffee</span></Link>
      <nav className={`desktop-nav ${mobileMenu ? 'is-open' : ''}`} aria-label="Основная навигация">
        <a onClick={() => setMobileMenu(false)} href="#about">{t('nav.about')}</a><a onClick={() => setMobileMenu(false)} href="#menu">{t('nav.menu')}</a><a onClick={() => setMobileMenu(false)} href="#space">{t('nav.space')}</a><a onClick={() => setMobileMenu(false)} href="#contacts">{t('nav.contacts')}</a>
        {user?.role === 'owner' && (
          <Link onClick={() => setMobileMenu(false)} href={`/${locale}/admin`} className="nav-admin-link">
            {locale === 'ru' ? 'Админ-панель' : 'Админ-панель'}
          </Link>
        )}
      </nav>
      <div className="header-actions">
        <Link className="locale-switch" href={`/${switchLocale}`} aria-label={locale === 'ru' ? 'Кыргызчага өтүү' : 'Переключить на русский'}>{locale.toUpperCase()} <ChevronDown size={13} /></Link>
        {user ? (
          <div className="header-user-block">
            {user.role === 'owner' && (
              <Link className="header-admin-btn" href={`/${locale}/admin`}>
                {locale === 'ru' ? 'Админка' : 'Админ-панель'}
              </Link>
            )}
            <button className="header-auth-btn" onClick={() => void logout()} title={locale === 'ru' ? 'Выйти' : 'Чыгуу'}>
              {user.name.split(' ')[0]} <small>({locale === 'ru' ? 'Выйти' : 'Чыгуу'})</small>
            </button>
          </div>
        ) : (
          <button className="header-auth-btn" onClick={() => setAuthOpen(true)}>
            {t('nav.login')}
          </button>
        )}
        <Link className="nav-book" href="#booking">{t('nav.book')} <ArrowUpRight size={15} /></Link>
        <button className="menu-toggle" aria-label="Открыть меню" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <MenuIcon />}</button>
      </div>
    </header>

    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-image"><Image src={photo('photo-1445116572660-236099ec97a0', 2000)} alt="Тёплый интерьер кофейни с деревянными столами" fill priority sizes="100vw" /></div>
      <div className="hero-vignette" />
      <div className="hero-content"><p className="hero-eyebrow"><span className="mini-sun"><Sparkles size={13} /></span> {t('hero.eyebrow')} <span className="eyebrow-line" /></p><h1 id="hero-title">{(cafeTagline ? cafeTagline.replace('. ', '.\n') : t('hero.title')).split('\n').map((line, i) => <span key={line}>{line}{i === 0 && <br />}</span>)}</h1><p className="hero-copy">{t('hero.body')}</p><div className="hero-buttons"><a href="#booking" className="button button-light">{t('hero.reserve')} <ArrowRight size={17} /></a><a href="#menu" className="text-link light-link">{t('hero.explore')} <ArrowDown size={15} /></a></div></div>
      <div className="hero-side-note"><span>42°52&apos; С · Бишкек</span><span className="side-rule" /> <span>Таң эрте · жай темп</span></div>
      <div className="hero-bottom"><span>{t('hero.address')}</span><span className="scroll-cue"><span /> scroll to wander</span><span>01 — 04</span></div>
    </section>

    <section className="about section-wrap" id="about"><div className="about-image-wrap"><Image src={photo('photo-1517248135467-4c7edcad34c4', 1100)} alt="Небольшой уютный зал кофейни" fill sizes="(max-width: 760px) 100vw, 48vw" /><span className="image-note">Кел, төргө өт</span></div><div className="about-copy"><span className="section-label"><span className="label-dot" />{t('about.label')}</span><h2>{t('about.title')}</h2><p className="lead-copy">{cafeAbout || t('about.body')}</p><div className="perks"><div><span className="perk-symbol"><Coffee size={19} /></span><span><strong>{t('about.fresh')}</strong><small>{t('about.freshText')}</small></span></div><div><span className="perk-symbol"><Sparkles size={19} /></span><span><strong>{t('about.bakery')}</strong><small>{t('about.bakeryText')}</small></span></div><div><span className="perk-symbol"><Clock3 size={19} /></span><span><strong>{t('about.quiet')}</strong><small>{t('about.quietText')}</small></span></div></div><a className="text-link dark-link" href="#space">{locale === 'ru' ? 'Почувствовать место' : 'Биздин жайды сезиңиз'} <ArrowRight size={16} /></a></div></section>

    <section className="menu-section" id="menu"><div className="menu-heading"><div><span className="section-label"><span className="label-dot" />{t('menu.label')}</span><h2>{t('menu.title')}</h2></div><a href="#booking" className="round-link" aria-label={t('menu.all')}><ArrowUpRight size={20} /></a></div><div className="menu-toolbar"><div className="menu-tabs" role="tablist" aria-label={t('menu.label')}>{[['all', t('menu.all')], ['coffee', t('menu.coffee')], ['tea', t('menu.tea')], ['breakfast', t('menu.food')], ['sweet', t('menu.sweet')]].map(([key, label]) => <button key={key} role="tab" aria-selected={category === key} className={category === key ? 'active' : ''} onClick={() => setCategory(key)}>{label}</button>)}</div><span className="menu-currency">* {locale === 'ru' ? 'цены в сомах' : 'баалар сом менен'}</span></div><div className="menu-list">{items.map((item, index) => <article className="menu-item" key={item.name}><div className="menu-item-image"><Image src={photo(item.image, 700)} alt={item.name} fill sizes="(max-width: 760px) 42vw, 22vw" />{item.tag && <span className="item-tag">{t('menu.popular')}</span>}</div><div className="menu-item-meta"><div><span className="menu-index">0{index + 1}</span><h3>{item.name}</h3><p>{item.detail}</p></div><span className="menu-price">{item.price} <small>{t('menu.currency')}</small></span></div></article>)}</div><div className="menu-foot"><span className="menu-asterisk">✳</span><p>{locale === 'ru' ? 'Меню меняется вместе с сезоном. Спросите бариста, что особенно хорошо сегодня.' : 'Меню мезгилге жараша өзгөрөт. Бүгүнкү өзгөчө даамды баристадан сураңыз.'}</p><a href="#booking" className="text-link dark-link">{locale === 'ru' ? 'Сесть за стол' : 'Үстөлгө отуруу'} <ArrowRight size={15} /></a></div></section>

    <section className="space-section" id="space"><div className="space-backdrop"><Image src={photo('photo-1441986300917-64674bd600d8', 2000)} alt="Тёплый свет в кофейне вечером" fill sizes="100vw" /></div><div className="space-content"><span className="section-label light-label"><span className="label-dot" />{t('space.label')}</span><h2>{t('space.title')}</h2><p>{t('space.body')}</p><a href="#contacts" className="button button-outline">{locale === 'ru' ? 'Посмотреть, как добраться' : 'Кантип келүүнү көрүү'} <ArrowUpRight size={16} /></a></div><div className="space-caption"><span>Жайыңды тап</span><span>02 / КОФЕХАНА</span></div></section>
    <section className="gallery-section" aria-label={t('space.label')}><div className="gallery-head"><span className="section-label"><span className="label-dot" />{locale === 'ru' ? 'Место в деталях' : 'Жайдын майда көрүнүштөрү'}</span><span>{locale === 'ru' ? 'Взгляните поближе' : 'Жакындан караңыз'}</span></div><div className="gallery-grid">{gallery.map(([id, alt], index) => <button className={`gallery-image gallery-${index + 1}`} key={id} onClick={() => setLightbox(index)} aria-label={alt}><Image unoptimized src={galleryImage(id)} alt={alt} fill sizes="(max-width: 700px) 50vw, 30vw" /><span>{alt}</span></button>)}</div></section>

    <section className="booking-section" id="booking"><div className="booking-intro"><span className="section-label"><span className="label-dot" />{t('booking.label')}</span><h2>{t('booking.title')}</h2><p>{t('booking.note')}</p><div className="booking-mini-photo"><Image src={photo('photo-1554118811-1e0d58224f24', 800)} alt="Кофейный столик у окна" fill sizes="(max-width: 760px) 80vw, 30vw" /></div></div><div className="booking-form"><div className="form-top"><span>{locale === 'ru' ? 'Выберите место и время' : 'Орунду жана убакытты тандаңыз'}</span><span className="form-step">01 <span>/</span> 02</span></div><label className="field-label" htmlFor="booking-date">{t('booking.date')}</label><div className="date-input"><CalendarDays size={18} /><input id="booking-date" type="date" value={date} min={today} onChange={event => setDate(event.target.value)} /></div><div className="guest-row"><span className="field-label">{t('booking.guests')}</span><div className="guest-control"><button type="button" aria-label="Меньше гостей" onClick={() => setGuests(Math.max(1, guests - 1))}><Minus size={15} /></button><span>{guests}</span><button type="button" aria-label="Больше гостей" onClick={() => setGuests(Math.min(10, guests + 1))}><Plus size={15} /></button></div></div><span className="field-label slots-label">{t('booking.time')}</span><div className="slots">{slots.map(slot => <button type="button" aria-pressed={time === slot} className={time === slot ? 'selected' : ''} key={slot} onClick={() => setTime(slot)}>{slot}</button>)}</div>{notice && <p className="form-notice" role="status">{notice}</p>}<button type="button" onClick={reserve} className="button booking-submit">{user ? (locale === 'ru' ? 'Забронировать в один клик' : 'Бир чыкылдатуу менен брондоо') : t('booking.submit')} <ArrowRight size={17} /></button><p className="booking-fine">{user ? (locale === 'ru' ? `Бронь оформится на: ${user.name} (${user.phone})` : `Брондоо: ${user.name} (${user.phone})`) : (locale === 'ru' ? 'На следующем шаге укажете имя и телефон — аккаунт не нужен.' : 'Кийинки кадамда атыңызды жана телефонуңузду жазыңыз — аккаунт талап кылынбайт.')}</p></div></section>

    <section className="reviews-section"><div className="reviews-title"><span className="section-label"><span className="label-dot" />{t('reviews.label')}</span><h2>{t('reviews.title')}</h2><div className="review-count">03 <span>голоса из зала</span></div></div><div className="review-quote"><span className="quote-mark">“</span><blockquote>Здесь никто никуда не торопит. Заходишь на кофе, а остаёшься до самого вечера.</blockquote><div className="review-by"><span className="review-avatar">А</span><span><strong>Алина К.</strong><small>Заходит по субботам</small></span><span className="review-stars">★★★★★</span></div></div><div className="review-stack"><div className="review-small"><span>★★★★★</span><p>«Тёплый хлеб с утра — уже план на день»</p><small>Бакыт · гость кофейни</small></div><div className="review-small"><span>★★★★★</span><p>«Наконец-то место, где хорошо и работать, и молчать»</p><small>Мээрим · гость кофейни</small></div></div></section>

    <section className="contact-section" id="contacts"><div className="contact-main"><span className="section-label light-label"><span className="label-dot" />{t('contact.label')}</span><h2>{t('contact.title')}</h2><a href={cafeMap} target="_blank" rel="noreferrer" className="button button-light">{t('contact.map')} <ArrowUpRight size={16} /></a></div><div className="contact-details"><div><span>{t('contact.address')}</span><p>{cafeAddress}</p><a href={cafeMap} target="_blank" rel="noreferrer">42.8746° N, 74.5898° E <ArrowUpRight size={13} /></a></div><div><span>{t('contact.hours')}</span><p>08:00 — 22:00</p><small><span className="open-dot" /> {locale === 'ru' ? 'Сейчас открыты' : 'Азыр ачык'}</small></div><div><span>{locale === 'ru' ? 'Связаться' : 'Байланыш'}</span><p><a href={`tel:${cafePhone.replace(/[^+\d]/g, '')}`}>{cafePhone}</a></p><a href={cafeInstagram} target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a></div></div><div className="map-art" aria-label="Схематичная карта центра Бишкека"><div className="map-lines"><span /><span /><span /><span /><span /></div><span className="map-pin"><MapPin size={18} fill="currentColor" /></span><span className="map-label">Түндүк coffee</span><span className="map-street street-a">Исанова</span><span className="map-street street-b">Боконбаева</span><span className="map-street street-c">Токтогула</span><span className="map-compass">N ↑</span></div></section>

    <footer className="site-footer"><div className="footer-brand"><Link className="brand" href={`/${locale}`}><Image src="/favicon.svg" alt="" width={31} height={31} className="brand-mark" /><span className="brand-name">Tunduk Coffee</span></Link><p>{t('footer.line')}</p></div><div className="footer-nav"><a href="#about">{t('nav.about')}</a><a href="#menu">{t('nav.menu')}</a><a href="#booking">{t('nav.booking')}</a><a href="#contacts">{t('nav.contacts')}</a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {t('footer.rights')}</span><span>Сделано с вниманием · Бишкек</span><a href={cafeInstagram} aria-label="Instagram Тундук Coffee"><Instagram size={17} /></a></div></footer>

    <a className="floating-contact" href={`https://wa.me/${cafeWhatsApp.replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer" aria-label="Написать в WhatsApp"><span className="floating-pulse" />WhatsApp <ArrowUpRight size={14} /></a>
    {bookingOpen && <div className="dialog-backdrop" role="presentation" onClick={() => setBookingOpen(false)}><section className="login-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-dialog-title" onClick={event => event.stopPropagation()}><button className="dialog-close" onClick={() => setBookingOpen(false)} aria-label={locale === 'ru' ? 'Закрыть' : 'Жабуу'}><X size={18} /></button><span className="section-label"><span className="label-dot" />{locale === 'ru' ? 'Столик почти ваш' : 'Үстөл дээрлик сиздики'}</span><h2 id="booking-dialog-title">{locale === 'ru' ? 'Оставьте контакты для брони' : 'Брондоо үчүн байланыш маалыматын калтырыңыз'}</h2><p>{locale === 'ru' ? `Вы выбрали ${date} в ${time}, гостей: ${guests}.` : `Тандалганы: ${date}, ${time}, коноктор: ${guests}.`}</p><label>{locale === 'ru' ? 'Ваше имя' : 'Атыңыз'}<input value={bookingName} onChange={event => setBookingName(event.target.value)} autoComplete="name" required /></label><label>{locale === 'ru' ? 'Телефон' : 'Телефон'}<input type="tel" value={bookingPhone} onChange={event => setBookingPhone(formatPhone(event.target.value))} placeholder="+996 555 123 456" autoComplete="tel" required /></label>{notice && <p className="form-notice" role="alert">{notice}</p>}<button className="button booking-submit" disabled={busy} onClick={() => void submitBooking()}>{busy ? (locale === 'ru' ? 'Отправляем…' : 'Жөнөтүлүүдө…') : (locale === 'ru' ? 'Подтвердить бронь' : 'Брондоону ырастоо')} <ArrowRight size={16} /></button><p className="booking-fine">{locale === 'ru' ? 'Регистрация не нужна.' : 'Катталуу талап кылынбайт.'}</p></section></div>}
    {authOpen && <div className="dialog-backdrop" role="presentation" onClick={() => setAuthOpen(false)}><section className="login-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={event => event.stopPropagation()}><button className="dialog-close" onClick={() => setAuthOpen(false)} aria-label={locale === 'ru' ? 'Закрыть' : 'Жабуу'}><X size={18} /></button><span className="section-label"><span className="label-dot" />{locale === 'ru' ? 'Авторизация' : 'Кирүү'}</span><h2 id="auth-title">{locale === 'ru' ? 'Вход в аккаунт' : 'Аккаунтка кирүү'}</h2><p>{locale === 'ru' ? 'Введите имя и пароль. Для регистрации укажите также телефон.' : 'Атыңызды жана сыр сөздү жазыңыз. Катталуу үчүн телефонду кошуңуз.'}</p><label>{locale === 'ru' ? 'Имя' : 'Атыңыз'}<input value={authName} onChange={event => setAuthName(event.target.value)} placeholder="Айбек" autoComplete="name" /></label><label>{locale === 'ru' ? 'Телефон (для регистрации)' : 'Телефон'}<input type="tel" value={authPhone} onChange={event => setAuthPhone(formatPhone(event.target.value))} placeholder="+996 550 555 555" autoComplete="tel" /></label><label>{locale === 'ru' ? 'Пароль' : 'Сыр сөз'}<input type="password" value={authPassword} onChange={event => setAuthPassword(event.target.value)} placeholder="••••••••" autoComplete="current-password" required /></label>{authNotice && <p className="form-notice" role="alert">{authNotice}</p>}<button className="button booking-submit" disabled={authBusy} onClick={() => void authenticate()}>{authBusy ? (locale === 'ru' ? 'Вход…' : 'Кирүү…') : (locale === 'ru' ? 'Войти / Зарегистрироваться' : 'Кирүү / Катталуу')} <ArrowRight size={16} /></button><p className="booking-fine">{locale === 'ru' ? 'Для входа владельца введите имя и пароль из настроек.' : 'Ээси кирүү үчүн жөндөөлөрдөгү атын жана сыр сөзүн жазыңыз.'}</p></section></div>}
    {lightbox !== null && <div className="dialog-backdrop gallery-dialog" role="presentation" onClick={() => setLightbox(null)}><section className="lightbox-frame" role="dialog" aria-modal="true" aria-label={gallery[lightbox][1]} onClick={event => event.stopPropagation()}><button className="dialog-close" onClick={() => setLightbox(null)} aria-label="Закрыть"><X size={19} /></button><Image unoptimized src={galleryImage(gallery[lightbox][0], 1600)} alt={gallery[lightbox][1]} fill sizes="90vw" /><span>{gallery[lightbox][1]}</span></section></div>}
  </main>;
}
