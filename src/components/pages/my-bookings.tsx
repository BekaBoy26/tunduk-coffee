'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Clock3, MapPin } from 'lucide-react';

type Booking = { id: string; startsAt: string; guests: number; name: string; phone: string; status: string; table: { name: string } };
const statusRu: Record<string, string> = { pending: 'Ожидает подтверждения', confirmed: 'Подтверждена', rejected: 'Отклонена', cancelled: 'Отменена' };
const statusKy: Record<string, string> = { pending: 'Ырастоону күтүп жатат', confirmed: 'Ырасталды', rejected: 'Кабыл алынган жок', cancelled: 'Жокко чыгарылды' };

export default function MyBookings() {
  const locale = useLocale(); const ky = locale === 'ky';
  const [bookings, setBookings] = useState<Booking[]>([]); const [error, setError] = useState('');
  async function load() { try { const response = await fetch('/api/bookings/my', { credentials: 'include' }); const data = await response.json(); if (!response.ok) throw new Error(data.error?.message || 'Войдите, чтобы посмотреть брони'); setBookings(data); } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка сети'); } }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);
  async function cancel(id: string) { const response = await fetch(`/api/bookings/${id}/cancel`, { method: 'PATCH', credentials: 'include' }); if (response.ok) await load(); }
  return <main className="account-page"><header className="account-header"><Link className="brand" href={`/${locale}`}><Image src="/favicon.svg" alt="" width={31} height={31} className="brand-mark" /><span className="brand-name">Tunduk Coffee</span></Link><Link href={`/${locale}`} className="account-back"><ArrowLeft size={15} /> {ky ? 'Башкы бет' : 'На главную'}</Link></header><section className="account-content"><span className="section-label"><span className="label-dot" />{ky ? 'Сиздин визиттер' : 'Ваши визиты'}</span><h1>{ky ? 'Менин брондорум' : 'Мои брони'}</h1><p>{ky ? 'Кийинки жолугушуулар бул жерде көрсөтүлөт.' : 'Все ваши ближайшие встречи в одном месте.'}</p>{error ? <div className="account-empty"><p>{error}</p><Link className="button booking-submit" href={`/${locale}`}>{ky ? 'Үстөл брондоо' : 'Забронировать столик'}</Link></div> : bookings.length === 0 ? <div className="account-empty"><span className="empty-icon"><CalendarDays size={22} /></span><h2>{ky ? 'Азырынча брондор жок' : 'Пока нет броней'}</h2><p>{ky ? 'Кофе үстүндө жолугушууну пландаңыз.' : 'Запланируйте встречу за чашкой кофе.'}</p><Link className="button booking-submit" href={`/${locale}#booking`}>{ky ? 'Столик табуу' : 'Найти столик'}</Link></div> : <div className="booking-cards">{bookings.map(booking => { const date = new Date(booking.startsAt); return <article className="booking-card" key={booking.id}><div className="booking-date-block"><span>{date.toLocaleDateString(ky ? 'ky-KG' : 'ru-RU', { month: 'short' })}</span><strong>{date.toLocaleDateString(ky ? 'ky-KG' : 'ru-RU', { day: '2-digit' })}</strong><small>{date.toLocaleDateString(ky ? 'ky-KG' : 'ru-RU', { weekday: 'short' })}</small></div><div className="booking-card-info"><span className={`booking-status ${booking.status}`}>{(ky ? statusKy : statusRu)[booking.status] || booking.status}</span><h2>{ky ? 'Tunduk Coffee' : 'Tunduk Coffee'}</h2><p><Clock3 size={14} /> {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} <span>·</span> {booking.guests} {ky ? 'конок' : booking.guests === 1 ? 'гость' : 'гостя'}</p><p><MapPin size={14} /> {ky ? 'Бишкек, Исанова көчөсү, 42' : 'Бишкек, ул. Исанова, 42'} · {booking.table.name}</p></div>{['pending', 'confirmed'].includes(booking.status) && date > new Date() && <button className="cancel-booking" onClick={() => void cancel(booking.id)}>{ky ? 'Жокко чыгаруу' : 'Отменить'}</button>}</article>; })}</div>}</section></main>;
}
