import React, { useState, useRef, useEffect, useId } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, FileCheck2, Globe2, GraduationCap, Instagram, MapPin, Menu, MessageCircle, Pause, Phone, Plane, Play, Search, ShieldCheck, X } from 'lucide-react'
import './style.css'
import { LocaleProvider, useLanguage } from './language.js'

const services = [
  { id:'schengen', icon:Globe2, label:'ЕВРОПА', image:'rome.jpg', alt:'Колизей в Риме', title:'Шенгенская виза', description:'Поможем подготовить документы и анкету для туристической поездки в страны Шенгена.' },
  { id:'usa', icon:Plane, label:'США · B1/B2', image:'san-francisco.jpg', alt:'Мост Золотые Ворота', title:'Туристическая виза в США', description:'Поможем с анкетой DS-160 и проведём пробное интервью перед собеседованием.' },
  { id:'student', icon:GraduationCap, label:'США · F-1', image:'stanford.jpg', alt:'Кампус Стэнфордского университета', title:'Студенческая виза F-1', description:'Разберём документы от учебного заведения, подготовим к анкете и собеседованию.' },
]
const nav = [['Услуги', 'services'], ['О нас', 'about'], ['Отзывы', 'reviews'], ['Стоимость', 'packages'], ['Контакты', 'contacts']]
const whatsappContact = 'https://wa.me/77479773920'
const slots = ['09:00', '10:00', '11:30', '13:00', '14:30', '16:00', '17:00']
const offlineAssets = JSON.parse(document.getElementById('atlas-offline-assets')?.textContent || '{}')
const asset = name => offlineAssets[name] || import.meta.env.BASE_URL + name
const dateKey = date => [date.getFullYear(), date.getMonth(), date.getDate()].join('-')
const almatyClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Almaty', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
})
function almatyNow() {
  const parts = Object.fromEntries(almatyClock.formatToParts().map(({type,value}) => [type, Number(value)]))
  return new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
}
const todayDate = () => { const date = almatyNow(); date.setHours(0,0,0,0); return date }
const bookingKey = (date, time) => [dateKey(date), time].join('|')


function LogoMark({ bare = false }) {
  return <svg className="logo-mark" viewBox="0 0 44 44" aria-hidden="true">
        {!bare && <rect width="44" height="44" rx="12" fill="#0d2137"/>}
        <g fill="none" stroke={bare ? "#b95123" : "#b8cce1"} strokeWidth="1.25">
          <circle cx="19" cy="24" r="11"/>
          <ellipse cx="19" cy="24" rx="5" ry="11"/>
          <path d="M8 24h22M10 18.5h18M10 29.5h18"/>
        </g>
        <path d="M10 35c6 1 16-4 23-12" fill="none" stroke={bare ? "#c75525" : "#ff985f"} strokeWidth="1.5" strokeLinecap="round"/>
        <path d="m25 14 5 1 5-5c1-1 3 0 2 2l-4 5 1 6-2 1-2-5-4 3-1-1 2-4-4-1z" fill={bare ? "#c75525" : "#ff985f"} stroke={bare ? "#f2f6fa" : "#0d2137"} strokeWidth="1.2" strokeLinejoin="round"/>
      </svg>
}

function Logo() {
  return <a className="logo" href="#top">
    <LogoMark/>
    <span className="logo-wordmark">SAT <b>Consulting</b></span>
  </a>
}

function Booking({ initial, trip, onClose, onEditTrip = onClose, reservations, onReserve }) {
  const { t, locale, formatDate, formatTripDate } = useLanguage()
  const [step, setStep] = useState(trip ? 1 : 0)
  const [service, setService] = useState(initial)
  const [month, setMonth] = useState(() => { const d = todayDate(); return new Date(d.getFullYear(),d.getMonth(),1) })
  const [date, setDate] = useState(null)
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const dialog = useRef(null)
  const heading = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const active = document.activeElement
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => { element.close(); document.body.style.overflow = ''; active?.focus({preventScroll:true}) }
  }, [])
  useEffect(() => { heading.current?.focus() }, [step])
  const today = todayDate()
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const offset = (month.getDay() + 6) % 7
  const days = new Date(year,monthIndex+1,0).getDate()
  const monthLabel = new Intl.DateTimeFormat(locale,{month:'long',year:'numeric'}).format(month)
  const stepLabels = [t("Услуга"),t("Дата и время"),t("Ваши данные")]
  const titles = [t("Выберите услугу"),t("Выберите дату и время"),t("Укажите свои данные"),t("Заявка готова")]
  const slotTaken = (day, slot, index) => {
    const start = new Date(day)
    const [hours, minutes] = slot.split(':').map(Number)
    start.setHours(hours, minutes)
    return start <= almatyNow() || (day.getDate() + index) % 5 === 0 || reservations.includes(bookingKey( day, slot))
  }
  function submit(event) {
    event.preventDefault()
    if (name.trim().length < 2 || !/^\+?[\d ()-]+$/.test(phone.trim()) || phone.replace(/\D/g,'').length < 10 || phone.replace(/\D/g,'').length > 15) {
      setError('Укажите имя и корректный номер телефона.')
      return
    }
    if (slotTaken(date,time,slots.indexOf(time))) {
      setTime('')
      setStep(1)
      setError('Это время уже недоступно. Выберите другой слот.')
      return
    }
    onReserve(bookingKey(date,time))
    setError('')
    setStep(3)
  }

  const whatsappMessage = step === 3 ? [
    t("Здравствуйте! Хочу записаться на консультацию."),
    t("Имя: ") + name.trim(),
    t("Телефон: ") + phone.trim(),
    t("Услуга: ") + t(service.title),
    t("Дата: ") + formatDate(date),
    t("Время: ") + time + ' (Алматы)',
    ...(trip?.offer ? [t("Пакет") + ": " + t(trip.offer.tier) + " · " + packagePrice(trip.offer)] : []),
    ...(trip ? [
      t("Город: ") + t(trip.origin),
      t("Страна назначения: ") + t(trip.country),
      t("Цель поездки: ") + t(trip.purpose),
      t("Вылет: ") + formatTripDate(trip.departure),
      t("Возвращение: ") + formatTripDate(trip.returnDate),
      t("Взрослых (18+): ") + trip.adults,
      t("Детей (до 18 лет): ") + trip.children,
    ] : []),
  ].join('\n') : ''

  return <dialog ref={dialog} className="booking" aria-labelledby="booking-title" onCancel={e => {e.preventDefault(); onClose()}} onClick={e => {if(e.target === e.currentTarget) onClose()}}>
    <div className="booking-inner">
      <button type="button" className="icon-button close" aria-label={t("Закрыть запись")} onClick={onClose}><X size={22}/></button>
      {step < 3 ? <ol className="steps">{stepLabels.map((label,index) => <li key={label} className={step >= index ? 'current' : ''} aria-current={step === index ? 'step' : undefined}><span>{step > index ? <Check size={14}/> : index+1}</span><small>{t(label)}</small></li>)}</ol> : <span className="success-mark"><Check size={34}/></span>}
      <h2 id="booking-title" tabIndex={-1} ref={heading}>{t(titles[step])}</h2>
      {trip?.offer && <p className="summary package-summary">{t("Пакет")}: {t(trip.offer.tier)} · {packagePrice(trip.offer)}</p>}
      {trip && <p className="summary trip-summary"><strong>{step < 3 ? t("Бесплатная консультация") : t("Маршрут")}</strong><br/>{t(trip.origin)} → {t(trip.country)} · {t(trip.purpose)}<br/>{formatTripDate(trip.departure)} — {formatTripDate(trip.returnDate)}<br/>{t("Взрослых: ")}{trip.adults}{t(" · Детей: ")}{trip.children}</p>}
      {step === 0 && <div className="pick-list">{services.map(item => <button key={item.id} type="button" className="pick" aria-pressed={service?.id === item.id} onClick={() => {if(service?.id !== item.id){setDate(null);setTime('')}setService(item)}}><item.icon size={23}/><span><b>{t(item.title)}</b></span>{service?.id === item.id && <Check size={18}/>}</button>)}</div>}
      {step === 1 && <>
        <div className="calendar-header"><button className="icon-button" type="button" aria-label={t("Предыдущий месяц")} disabled={month <= new Date(today.getFullYear(),today.getMonth(),1)} onClick={() => setMonth(new Date(year,monthIndex-1,1))}><ChevronLeft size={20}/></button><strong aria-live="polite">{monthLabel}</strong><button className="icon-button" type="button" aria-label={t("Следующий месяц")} onClick={() => setMonth(new Date(year,monthIndex+1,1))}><ChevronRight size={20}/></button></div>
        <div className="calendar">{[t("Пн"),t("Вт"),t("Ср"),t("Чт"),t("Пт"),t("Сб"),t("Вс")].map(day => <span key={t(day)}>{t(day)}</span>)}{Array.from({length: offset}, (_,i) => <span key={'blank'+i}/>)}{Array.from({length:days},(_,i) => {
          const day = new Date(year,monthIndex,i+1)
          const disabled = day < today || (day.getDay() === 0 || day.getDay() === 6) || !slots.some((slot,index) => !slotTaken(day,slot,index))
          return <button type="button" key={i} disabled={disabled} aria-label={formatDate(day)} aria-pressed={date?.getTime() === day.getTime()} onClick={() => {if(date?.getTime() !== day.getTime())setTime('');setDate(day);setError('')}}>{i+1}</button>
        })}</div>
        {date && <><p className="slot-title">{t("Время в Алматы · ")}{formatDate(date)}</p><div className="slots">{slots.map((slot,i) => <button type="button" key={slot} disabled={slotTaken(date,slot,i)} aria-pressed={time === slot} onClick={() => {setTime(slot);setError('')}}>{slot}</button>)}</div></>}
        {error && <p role="alert" className="error">{t(error)}</p>}
      </>}
      {step === 2 && <form id="client-form" onSubmit={submit}><p className="summary">{t(service.title)} · {formatDate(date)} · {time}</p><label>{t("Имя")}<input value={name} required autoComplete="name" onInput={e => e.target.setCustomValidity('')} onInvalid={e => e.target.setCustomValidity(t('Укажите имя и корректный номер телефона.'))} maxLength={80} placeholder={t("Ваше имя")} onChange={e => setName(e.target.value)}/></label><label>{t("Телефон")}<input type="tel" value={phone} required autoComplete="tel" onInput={e => e.target.setCustomValidity('')} onInvalid={e => e.target.setCustomValidity(t('Укажите имя и корректный номер телефона.'))} maxLength={24} placeholder="+7 (___) ___-__-__" onChange={e => setPhone(e.target.value)}/></label><label>{t("Комментарий ")}<small>{t("(необязательно)")}</small><textarea value={note} maxLength={500} rows={2} placeholder={t("Например, когда планируете поездку")} onChange={e => setNote(e.target.value)}/></label>{error && <p role="alert" className="error">{t(error)}</p>}</form>}
      {step === 3 && <div role="status" className="success"><p><strong>{name.trim()}</strong>{t(", ваша заявка на консультацию готова.")}</p><dl><dt>{t("Услуга")}</dt><dd>{t(service.title)}</dd><dt>{t("Дата и время")}</dt><dd>{formatDate(date)}, {time} · Алматы</dd></dl><p className="demo">{t("Откройте WhatsApp и нажмите «Отправить», чтобы передать заявку.")}</p></div>}
      <div className="booking-actions sm:gap-3">
        {step > 0 && step < 3 && <button type="button" className="btn outline" onClick={() => {if (trip && step === 1) return onEditTrip(); setError('');setStep(step-1)}}>{trip && step === 1 ? t("Изменить маршрут") : t("Назад")}</button>}
        {step < 2 && <button type="button" className="btn primary" disabled={![service,date && time][step]} onClick={() => setStep(step+1)}>{t("Продолжить")}</button>}
        {step === 2 && <button type="submit" form="client-form" className="btn primary">{t("Подтвердить запись")}</button>}
        {step === 3 && <>
          <button type="button" className="btn outline" onClick={() => {onClose(); document.getElementById('top').scrollIntoView()}}>{t("Вернуться на главную")}</button>
          <a className="btn primary" href={whatsappContact + '?text=' + encodeURIComponent(whatsappMessage)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{t("Отправить заявку в WhatsApp")}</a>
        </>}
      </div>
    </div>
  </dialog>
}

const destinations = [
  { image:'paris-wide.jpg', place:'Париж, Франция' },
  { image:'berlin-hero.jpg', place:'Берлин, Германия' },
  { image:'rome-hero.jpg', place:'Рим, Италия' },
  { image:'barcelona-hero.jpg', place:'Барселона, Испания' },
  { image:'prague-hero.jpg', place:'Прага, Чехия' },
]

const schengenCountries = [
  'Австрия', 'Бельгия', 'Болгария', 'Венгрия', 'Германия', 'Греция', 'Дания', 'Исландия',
  'Испания', 'Италия', 'Латвия', 'Литва', 'Лихтенштейн', 'Люксембург', 'Мальта',
  'Нидерланды', 'Норвегия', 'Польша', 'Португалия', 'Румыния', 'Словакия', 'Словения',
  'Финляндия', 'Франция', 'Хорватия', 'Чехия', 'Швейцария', 'Швеция', 'Эстония',
]
const departureCities = ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Актобе', 'Атырау', 'Актау', 'Кызылорда']
function dateInputValue(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part,index) => index ? String(part).padStart(2,'0') : part).join('-')
}
function TravellerCounter({ label, age, subject, value, onChange, canAdd, canRemove }) {
  const { t } = useLanguage()
  return <div className="traveller-counter">
    <div className="traveller-label">{label} <small>{age}</small></div>
    <div className="traveller-controls">
      <button type="button" aria-label={t("Уменьшить число ") + subject} disabled={!canRemove} onClick={() => onChange(value - 1)}>−</button>
      <output aria-label={t(label)}>{value}</output>
      <button type="button" aria-label={t("Увеличить число ") + subject} disabled={!canAdd} onClick={() => onChange(value + 1)}>+</button>
    </div>
  </div>
}

const passengerPlural = new Intl.PluralRules('ru-RU')

function PassengerPicker({ adults, children, setAdults, setChildren, showInitialCount }) {
  const { t } = useLanguage()
  const [showCount, setShowCount] = useState(showInitialCount)
  const details = useRef(null)
  const trigger = useRef(null)
  const total = adults + children
  const noun = {one:t("человек"), few:t("человека"), many:t("человек")}[passengerPlural.select(total)]
  function close(restoreFocus = false) {
    details.current.open = false
    if (restoreFocus) trigger.current.focus({preventScroll:true})
  }
  useEffect(() => {
    function onOutside(event) {
      if (details.current.open && !details.current.contains(event.target)) close()
    }
    document.addEventListener('pointerdown',onOutside)
    return () => document.removeEventListener('pointerdown',onOutside)
  },[])
  return <div className="trip-travellers trip-field">
    <details ref={details} className="passenger-picker" onKeyDown={event => {
      if (event.key === 'Escape' && details.current.open) {
        event.preventDefault()
        close(true)
      }
    }}>
      <summary data-empty={!showCount} ref={trigger} onClick={() => setShowCount(true)} aria-label={t("Заявители: ") + total + ' ' + noun}><span className="trip-field-title">{t("Заявители")}</span>{showCount && <span className="passenger-value">{total} {noun}</span>}{!showCount && <ChevronDown className="trip-field-icon" aria-hidden="true" size={16}/>}</summary>
      <div className="passenger-panel" role="group" aria-label={t("Количество заявителей")}>
        <TravellerCounter label={t("Взрослые")} age={t("18 лет и старше")} subject={t("взрослых")} value={adults} onChange={setAdults}
          canAdd={total < 9} canRemove={adults > 0 && total > 1}/>
        <TravellerCounter label={t("Дети")} age={t("До 18 лет")} subject={t("детей")} value={children} onChange={setChildren}
          canAdd={total < 9} canRemove={children > 0 && total > 1}/>
        <button type="button" className="passenger-done" onClick={() => close(true)}>{t("Готово")}</button>
      </div>
    </details>
    {showCount && <ClearTripField label={t("Сбросить заявителей")} onClear={() => {
      setAdults(1)
      setChildren(0)
      setShowCount(false)
      close(true)
    }}/>}
  </div>
}

function ClearTripField({ label, onClear }) {
  return <button className="trip-clear" type="button" aria-label={label} onClick={event => {
    const field = event.currentTarget.closest('.trip-field')
    onClear()
    field.querySelector('input, summary, .trip-date-trigger, .trip-choice-trigger')?.focus({preventScroll:true})
  }}><X size={16} aria-hidden="true"/></button>
}

function tripMonth(date, offset = 0) {
  return new Date(date.getFullYear(),date.getMonth()+offset,1)
}

function TripMonth({ month, min, departure, returnDate, onSelect }) {
  const { t, locale, formatDate } = useLanguage()
  const name = new Intl.DateTimeFormat(locale,{month:'long',year:'numeric'}).format(month)
  const weekdays = [t("Пн"),t("Вт"),t("Ср"),t("Чт"),t("Пт"),t("Сб"),t("Вс")]
  const offset = (month.getDay()+6)%7
  const length = new Date(month.getFullYear(),month.getMonth()+1,0).getDate()
  return <section className="trip-month" aria-label={name}>
    <h3>{name}</h3>
    <div className="calendar">
      {weekdays.map(day => <span key={t(day)}>{t(day)}</span>)}
      {Array.from({length:offset},(_,index) => <span key={'blank'+index}/>)}
      {Array.from({length},(_,index) => {
        const day = new Date(month.getFullYear(),month.getMonth(),index+1)
        const value = dateInputValue(day)
        return <button key={value} type="button" disabled={value < min}
          aria-label={formatDate(day)} aria-pressed={value === departure || value === returnDate}
          className={departure && returnDate && value > departure && value < returnDate ? 'in-range' : undefined}
          onClick={() => onSelect(value)}>{day.getDate()}</button>
      })}
    </div>
  </section>
}

function TripCalendar({ initialMode, today, departure, returnDate, onDeparture, onReturn, onClose }) {
  const { t, formatTripDate } = useLanguage()
  const [mode, setMode] = useState(initialMode)
  const earliestMonth = tripMonth(new Date(today+'T12:00:00'))
  const [month, setMonth] = useState(() => {
    const date = (initialMode === 'return' && returnDate) || departure || today
    return tripMonth(new Date((date < today ? today : date)+'T12:00:00'))
  })
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const active = document.activeElement
    element.showModal()
    return () => {
      element.close()
      active?.focus({preventScroll:true})
    }
  },[])

  function choose(value) {
    if (mode === 'outbound') {
      onDeparture(value)
      if (returnDate && returnDate < value) onReturn('')
      setMode('return')
      return
    }
    onReturn(value)
    onClose()
  }

  const min = mode === 'return' && departure > today ? departure : today
  const props = {min,departure,returnDate,onSelect:choose}
  return <dialog ref={dialog} className="booking trip-calendar" aria-labelledby="trip-calendar-title"
    onCancel={event => {event.preventDefault();event.stopPropagation();onClose()}}
    onClick={event => {if (event.target === event.currentTarget) onClose()}}>
    <div className="booking-inner">
      <button type="button" className="icon-button close" aria-label={t("Закрыть календарь")} onClick={onClose}><X size={20}/></button>
      <h2 id="trip-calendar-title" aria-live="polite">{mode === 'outbound' ? t("Выберите дату вылета") : t("Теперь выберите дату возвращения")}</h2>
      <div className="trip-calendar-nav">
        <button type="button" className="icon-button" aria-label={t("Предыдущий месяц")} disabled={month <= earliestMonth}
          onClick={() => setMonth(tripMonth(month,-1))}><ChevronLeft size={20}/></button>
        <button type="button" className="icon-button" aria-label={t("Следующий месяц")}
          onClick={() => setMonth(tripMonth(month,1))}><ChevronRight size={20}/></button>
      </div>
      <div className="trip-months">
        <TripMonth month={month} {...props}/>
        <TripMonth month={tripMonth(month,1)} {...props}/>
      </div>
      {departure && <p className="trip-calendar-note">{t("Вылет: ")}{formatTripDate(departure)}</p>}
    </div>
  </dialog>
}

function TripDateField({ label, value, onOpen, onClear }) {
  const { t, locale } = useLanguage()
  return <div className="trip-field trip-date">
    <button type="button" className="trip-control trip-date-trigger" data-empty={!value} aria-haspopup="dialog" onClick={onOpen}>
      <span className="trip-field-title">{t(label)}</span>
      {value ? <span className="trip-date-value">{new Intl.DateTimeFormat(locale,{dateStyle:'short'}).format(new Date(value+'T12:00:00'))}</span> : <CalendarDays className="trip-field-icon" aria-hidden="true" size={16}/>}
    </button>
    {value && <ClearTripField label={t("Очистить поле «") + t(label) + '»'} onClear={onClear}/>}
  </div>
}

function TripChoice({ label, value, groups, searchable = false, onChange, clearLabel, triggerRef }) {
  const { t, locale } = useLanguage()
  const ownTrigger = useRef(null)
  const trigger = triggerRef || ownTrigger
  const panel = useRef(null)
  const search = useRef(null)
  const wasOpen = useRef(false)
  const id = useId()
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const normalize = value => value.trim().toLocaleLowerCase(locale).replaceAll('ё','е')
  const normalized = normalize(query)
  const visible = groups.map(group => ({
    ...group, options:group.options.filter(option => (normalize(t(option)).includes(normalized) || normalize(option).includes(normalized))),
  })).filter(group => group.options.length)

  function place() {
    const area = trigger.current.getBoundingClientRect()
    const viewport = window.innerWidth
    const height = window.innerHeight
    const width = Math.min(Math.max(area.width,searchable ? 285 : 220),viewport-24)
    const below = height-area.bottom-20
    const above = area.top-20
    const useAbove = below < 235 && above > below
    const style = panel.current.style
    style.width = width + 'px'
    style.left = Math.max(12,Math.min(area.left,viewport-width-12)) + 'px'
    style.maxHeight = Math.max(100,Math.min(340,useAbove ? above : below)) + 'px'
    style.top = useAbove ? 'auto' : area.bottom+8+'px'
    style.bottom = useAbove ? height-area.top+8+'px' : 'auto'
  }

  useEffect(() => {
    if (!expanded) return
    window.addEventListener('resize',place)
    window.addEventListener('scroll',place,{passive:true})
    return () => {
      window.removeEventListener('resize',place)
      window.removeEventListener('scroll',place)
    }
  },[expanded])

  function toggle(event) {
    const element = panel.current
    const open = element.matches(':popover-open')
    if (open || (event.detail > 0 && wasOpen.current)) {
      if (open) element.hidePopover()
      setExpanded(false)
      return
    }
    setQuery('')
    place()
    element.showPopover({source:trigger.current})
    setExpanded(true)
    const first = search.current || element.querySelector('button')
    first?.focus({preventScroll:true})
  }

  function choose(option) {
    onChange(option)
    panel.current.hidePopover()
    trigger.current.focus({preventScroll:true})
  }

  function navigate(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      panel.current.hidePopover()
      trigger.current.focus({preventScroll:true})
      return
    }
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return
    if (event.target === search.current && ['Home','End'].includes(event.key)) return
    const options = [...panel.current.querySelectorAll('.trip-choice-option')]
    if (!options.length) return
    const index = options.indexOf(document.activeElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length-1
      : index === -1 ? 0 : (index+(event.key === 'ArrowDown' ? 1 : -1)+options.length)%options.length
    event.preventDefault()
    options[next].focus()
  }

  return <div className="trip-field">
    <button type="button" ref={trigger} className="trip-control trip-choice-trigger" data-empty={!value}
      aria-expanded={expanded} aria-controls={id} onPointerDown={() => {wasOpen.current = panel.current.matches(':popover-open')}} onClick={toggle}>
      <span className="trip-field-title">{t(label)}</span>
      {value ? <span className="trip-choice-value">{t(value)}</span> : <ChevronDown className="trip-field-icon" aria-hidden="true" size={16}/>}
    </button>
    {value && <ClearTripField label={t(clearLabel)} onClear={() => onChange('')}/>}
    <div ref={panel} id={id} popover="auto" className="trip-choice-panel" role="group" aria-label={t(label)}
      onToggle={event => setExpanded(event.currentTarget.matches(':popover-open'))} onKeyDown={navigate}>
      {searchable && <div className="trip-choice-search"><Search aria-hidden="true" size={16}/>
        <input type="search" aria-label={t("Поиск страны")} placeholder={t("Поиск страны")} ref={search} value={query}
          onChange={event => setQuery(event.target.value)} onKeyDown={event => {if(event.key === 'Enter')event.preventDefault()}}/>
      </div>}
      <div className="trip-choice-options">
        {visible.map(group => <div key={group.name || 'options'}>
          {group.name && <div className="trip-choice-group">{t(group.name)}</div>}
          {group.options.map(option => <button type="button" className="trip-choice-option" key={option}
            aria-pressed={option === value} onClick={() => choose(option)}>{t(option)}{option === value && <Check size={16} aria-hidden="true"/>}</button>)}
        </div>)}
        {!visible.length && <div className="trip-choice-group" role="status">{t("Страна не найдена")}</div>}
      </div>
    </div>
  </div>
}

function TripPlanner({ onBook, preset, initialTrip, draftRef, modal = false }) {
  const { t } = useLanguage()
  const cityListId = useId()
  const [origin, setOrigin] = useState(initialTrip?.origin ?? '')
  const [country, setCountry] = useState(initialTrip?.country ?? '')
  const countryTrigger = useRef(null)
  const [purpose, setPurpose] = useState(initialTrip?.purpose ?? '')
  const [departure, setDeparture] = useState(initialTrip?.departure ?? '')
  const [returnDate, setReturnDate] = useState(initialTrip?.returnDate ?? '')
  const [dateMode, setDateMode] = useState(null)
  const [adults, setAdults] = useState(initialTrip?.adults ?? 1)
  const [children, setChildren] = useState(initialTrip?.children ?? 0)
  const today = dateInputValue(todayDate())
  const isUSA = country === 'США'
  const offer = initialTrip?.offer
  const countryGroups = [
    ...(!offer || offer.id !== 'schengen' ? [{options:['США']}] : []),
    ...(!offer || offer.id === 'schengen' ? [{name:'Страны Шенгенской зоны',options:schengenCountries}] : []),
  ]
  const purposeOptions = offer ? [offer.id === 'student' ? 'Учёба' : 'Путешествие'] : isUSA ? ['Путешествие','Учёба'] : ['Путешествие']

  useEffect(() => {
    if (!preset) return
    setCountry(current => preset.id === 'schengen' ? (current === 'США' ? '' : current) : 'США')
    setPurpose(preset.id === 'student' ? 'Учёба' : 'Путешествие')
  },[preset])

  useEffect(() => {
    if (draftRef) draftRef.current = {origin,country,purpose,departure,returnDate,adults,children}
  },[draftRef,origin,country,purpose,departure,returnDate,adults,children])

  function changeCountry(value) {
    setCountry(value)
    setPurpose('')
  }

  function submitTrip(event) {
    event.preventDefault()
    if (!country) {
      countryTrigger.current.click()
      return
    }
    if (!departure || departure < today || !returnDate) {
      setDateMode(departure >= today ? 'return' : 'outbound')
      return
    }
    const selectedPurpose = purpose || purposeOptions[0]
    const id = isUSA ? (selectedPurpose === 'Учёба' ? 'student' : 'usa') : 'schengen'
    onBook(services.find(service => service.id === id), {origin:origin.trim(),country,purpose:selectedPurpose,departure,returnDate,adults,children,offer})
  }

  return <>
    <form className="trip-planner" aria-labelledby={modal ? "trip-dialog-title" : "hero-title"} onSubmit={submitTrip}>
      <div className="trip-fields">
        <div className="trip-field">
          <label className="trip-control"><span className="trip-field-title">{t("Город")}</span>
            <input required list={cityListId} maxLength={80} data-empty={!origin} value={t(origin)} onInvalid={event => event.target.setCustomValidity(t('Укажите город.'))} onChange={event => {
              event.target.setCustomValidity(event.target.value.trim() ? '' : t("Укажите город."))
              setOrigin(departureCities.find(city => t(city) === event.target.value) || event.target.value)
            }}/>
          </label>
          {origin ? <ClearTripField label={t("Очистить город")} onClear={() => setOrigin('')}/> :
            <button type="button" className="trip-clear city-picker-toggle" aria-label={t("Открыть список городов")} onClick={event => {
              const input=event.currentTarget.closest('.trip-field').querySelector('input')
              input.focus()
              try { input.showPicker?.() } catch {}
            }}><ChevronDown size={16} aria-hidden="true"/></button>}
        </div>
        <datalist id={cityListId}>{departureCities.map(city => <option key={city} value={t(city)}/>)}</datalist>
        <TripChoice label={t("Страна назначения")} value={country} onChange={changeCountry} clearLabel={t("Очистить страну назначения")}
          searchable triggerRef={countryTrigger} groups={countryGroups}/>
        <TripChoice label={t("Цель поездки")} value={purpose} onChange={setPurpose} clearLabel={t("Очистить цель поездки")}
          groups={[{options:purposeOptions}]}/>
        <PassengerPicker showInitialCount={Boolean(initialTrip)} adults={adults} children={children} setAdults={setAdults} setChildren={setChildren}/>
        <TripDateField label={t("Дата вылета")} value={departure} onOpen={() => setDateMode('outbound')} onClear={() => setDeparture('')}/>
        <TripDateField label={t("Дата возвращения")} value={returnDate} onOpen={() => setDateMode(departure >= today ? 'return' : 'outbound')} onClear={() => setReturnDate('')}/>
      </div>
      <div className="trip-actions">
        <button type="submit" className="btn primary"><CalendarDays size={18}/>{t(modal ? "Продолжить" : "Записаться на бесплатную консультацию")}</button>
        {!modal && <a href="#services">{t("Смотреть услуги")}</a>}
      </div>
    </form>
    {dateMode && <TripCalendar initialMode={dateMode} today={today} departure={departure} returnDate={returnDate}
      onDeparture={setDeparture} onReturn={setReturnDate} onClose={() => setDateMode(null)}/>}
  </>
}


function TripConsultationDialog({ initialTrip, onBook, onClose }) {
  const { t } = useLanguage()
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    return () => {
      element.close()
      previous?.focus({preventScroll:true})
    }
  },[])
  return <dialog ref={dialog} className="booking trip-dialog" aria-labelledby="trip-dialog-title"
    onCancel={event => {event.preventDefault();onClose()}}
    onClick={event => {if(event.target === event.currentTarget) onClose()}}>
    <div className="booking-inner">
      <button type="button" className="icon-button close" aria-label={t("Закрыть запись")} onClick={onClose}><X size={20}/></button>
      <h2 id="trip-dialog-title">{t("Куда планируете поехать?")}</h2>
      {initialTrip?.offer && <p className="summary package-summary">{t("Пакет")}: {t(initialTrip.offer.tier)} · {packagePrice(initialTrip.offer)}</p>}
      <TripPlanner modal initialTrip={initialTrip} onBook={onBook}/>
    </div>
  </dialog>
}

function Hero({ onBook, preset, draftRef }) {
  const { t } = useLanguage()
  const [touched, setTouched] = useState(false)
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      if (!document.hidden) setActive(current => (current + 1) % destinations.length)
    }, 6500)
    return () => clearInterval(timer)
  }, [playing])
  function move(offset) {
    setPlaying(false)
    setActive(current => (current + offset + destinations.length) % destinations.length)
  }
  return (
    <section className="hero" aria-labelledby="hero-title" data-controls={touched} onPointerDown={event => {if(event.pointerType === "touch")setTouched(true)}}>
      {destinations.map((destination,index) => (
        <img key={destination.image} className={'hero-photo' + (index === active ? ' active' : '')}
          src={asset(destination.image)} alt="" fetchPriority={index === 0 ? 'high' : 'low'}
          decoding={index === 0 ? 'auto' : 'async'}/>
      ))}
      <div className="wrap hero-content">
        <div className="tag"><span/>{t(" Визовое агентство")}</div>
        <h1 id="hero-title">{t("Куда планируете поехать?")}</h1>
        <TripPlanner onBook={onBook} preset={preset} draftRef={draftRef}/>
      </div>
      <div className="wrap hero-caption" role="group" aria-label={t("Фотографии городов Европы")}>
        <span className="hero-location" aria-live={playing ? 'off' : 'polite'}>
          <MapPin size={15}/>{t(destinations[active].place)}
        </span>
        <div className="hero-controls contextual-pause">
          <button type="button" aria-label={t("Предыдущая фотография")} onClick={() => move(-1)}><ChevronLeft size={17}/></button>
          <button type="button" className="contextual-pause" aria-label={playing ? t("Приостановить смену фотографий") : t("Возобновить смену фотографий")} onClick={() => setPlaying(value => !value)}>
            {playing ? <Pause size={15}/> : <Play size={15}/>}
          </button>
          <button type="button" aria-label={t("Следующая фотография")} onClick={() => move(1)}><ChevronRight size={17}/></button>
        </div>
      </div>
    </section>
  )
}

function WhatsAppIcon({ size = 19 }) {
  return <span className="whatsapp-icon" aria-hidden="true">
    <MessageCircle size={size}/><Phone className="whatsapp-icon-phone" size={Math.round(size*.47)}/>
  </span>
}

function FloatingWhatsApp() {
  const { t } = useLanguage()
  const label = t('Напишите нам')
  const link = useRef(null)
  useEffect(() => {
    const element = link.current
    const compact = matchMedia('(max-width: 800px), (pointer: coarse)')
    const buttons = [...document.querySelectorAll('main .trip-actions > .btn, .service-actions > .btn, .contacts .btn')]
    let lift = 0
    let frame = 0

    function update() {
      frame = 0
      let needed = 0
      if (compact.matches) {
        const bounds = element.getBoundingClientRect()
        const restingTop = bounds.top + lift
        const restingBottom = bounds.bottom + lift
        const nearby = buttons.map(button => button.getBoundingClientRect())
          .filter(rect => rect.left < bounds.right && rect.right > bounds.left)
          .sort((a,b) => b.top - a.top)
        for (const rect of nearby) {
          if (rect.top < restingBottom - needed + 8 && rect.bottom > restingTop - needed - 8) {
            needed = Math.max(needed, Math.ceil(restingBottom - rect.top + 8))
          }
        }
      }
      if (needed !== lift) {
        lift = needed
        element.style.setProperty('--whatsapp-lift', lift + 'px')
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      element.style.removeProperty('--whatsapp-lift')
    }
  },[label])
  return <a ref={link} className="floating-whatsapp" href={whatsappContact} target="_blank" rel="noopener noreferrer"
    aria-label={label + ' · WhatsApp'}>
    <span className="floating-whatsapp-label"><span key={label} style={{'--typing-steps':[...label].length}}>{label}</span></span>
    <span className="floating-whatsapp-mark"><WhatsAppIcon size={26}/></span>
  </a>
}

const agencySteps = [
  { title:"Заявка", detail:"Оставьте заявку, заполнив короткую анкету. Укажите маршрут, цель и даты поездки." },
  { title:"Запись", detail:"Запишитесь на консультацию. Обсудим вашу ситуацию, требования к визе и порядок подачи." },
  { title:"Сбор и анкета", detail:"Соберите документы по списку, который мы для вас подготовим. Визовую анкету заполним вместе." },
  { title:"Подача и решение", detail:"Собираем пакет документов, проверяем данные и подаём заявление. Затем ждём решения, которое принимает консульство." },
  { title:"Подготовка к поездке", detail:"Если визу одобрят, проверьте срок её действия и условия въезда, соберите чемоданы и готовьтесь к поездке." },
]

function AboutAgency() {
  const { t } = useLanguage()
  return <section className="about section" id="about" aria-labelledby="agency-title">
    <div className="wrap">
      <div className="agency-intro">
        <div className="agency-heading">
          <LogoMark bare/>
          <h2 id="agency-title">{t("Об агентстве")}</h2>
        </div>
          <p>{t("Помогаем подготовиться к подаче на туристические визы в страны Шенгена и США и на студенческую визу F-1.")}</p>
          <p>{t("Разберём вашу ситуацию, составим список документов и подготовим к собеседованию, если оно потребуется.")}</p>
          <p>{t("Будь то первое путешествие по Европе, отпуск в США или начало учёбы, на консультации вы получите понятный план действий для своей поездки.")}</p>
      </div>
      <section className="agency-process" aria-labelledby="agency-process-title">
        <span className="eyebrow">{t("КАК МЫ РАБОТАЕМ")}</span>
        <h2 id="agency-process-title">{t("Пять шагов от заявки до поездки")}</h2>
        <ol className="agency-steps">
          {agencySteps.map(({title,detail},index) => <li key={title}>
            <div className="agency-step-track" aria-hidden="true">
              <span className="agency-step-number">{index+1}</span>
              {index < agencySteps.length-1 && <span className="agency-step-arrow"><ChevronRight size={16}/></span>}
            </div>
            <div className="agency-step-copy"><h3>{t(title)}</h3><p>{t(detail)}</p></div>
          </li>)}
        </ol>
      </section>
    </div>
  </section>
}

const visaExamples = [
  ['Шенгенская виза','Первая поездка в Италию','Составили маршрут на неделю. На консультации можно уточнить, какие документы понадобятся для первой подачи.'],
  ['Туристическая виза в США','Отпуск в Нью-Йорке','Маршрут уже есть. Следующий шаг — разобраться с анкетой DS-160 и подготовиться к разговору о цели поездки.'],
  ['Студенческая виза F-1','Поступление в университет США','Письмо от университета получено. Нужно сверить список документов от учебного заведения и порядок подготовки к собеседованию.'],
  ['Шенгенская виза','Поездка в Испанию с детьми','В семье несколько заявителей. Можно заранее составить отдельный список документов для каждого взрослого и ребёнка.'],
  ['Туристическая виза в США','В гости к близким','Планируются визит к семье и короткое путешествие. Полезно заранее подготовить понятное описание маршрута и цели визита.'],
  ['Студенческая виза F-1','Подготовка к началу семестра','До начала занятий осталось несколько месяцев. Можно распланировать подготовку документов, анкету и собеседование.'],
]

function VisaExamples() {
  const { t } = useLanguage()
  const [touched, setTouched] = useState(false)
  const [playing,setPlaying] = useState(true)
  const [dragging,setDragging] = useState(false)
  const drag = useRef(null)
  const track = useRef(null)

  function beginDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    const viewport = event.currentTarget
    const animation = track.current.getAnimations()[0]
    drag.current = {
      pointer:event.pointerId,
      x:event.clientX,
      animation,
      start:animation?.currentTime ?? viewport.scrollLeft,
      width:track.current.firstElementChild.getBoundingClientRect().width,
    }
    viewport.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  function moveDrag(event) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    const delta = event.clientX-current.x
    if (!current.animation) {
      event.currentTarget.scrollLeft = current.start-delta
      return
    }
    const duration = current.animation.effect.getTiming().duration
    const position = current.start+delta/current.width*duration
    current.animation.currentTime = ((position%duration)+duration)%duration
  }

  function endDrag(event) {
    if (drag.current?.pointer !== event.pointerId) return
    drag.current = null
    setDragging(false)
  }

  const renderCards = () => visaExamples.map(([type,title,detail]) => <article className="visa-example" key={title}>
    <span className="eyebrow">{t(type)}</span>
    <h3>{t(title)}</h3>
    <p>{t(detail)}</p>
  </article>)
  return <section className="section wrap" id="reviews" aria-labelledby="visa-examples-title" data-controls={touched} onPointerDown={event => {if(event.pointerType === "touch")setTouched(true)}}>
    <div className="section-heading visa-examples-heading">
      <h2 id="visa-examples-title">{t("Примеры визовых ситуаций")}</h2>
      <button type="button" className="icon-button visa-examples-toggle contextual-pause" onClick={() => setPlaying(value => !value)}
        aria-label={t(playing ? "Приостановить ленту" : "Продолжить ленту")}>
        {playing ? <Pause aria-hidden="true" size={17}/> : <Play aria-hidden="true" size={17}/>}
      </button>
    </div>
    <div className="visa-examples-window" data-playing={playing} data-dragging={dragging}
      onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
      <div className="visa-examples-track" ref={track}>
        <div className="visa-examples-group">{renderCards()}</div>
        <div className="visa-examples-group visa-examples-repeat" aria-hidden="true">{renderCards()}</div>
      </div>
    </div>
  </section>
}

const packageGroups = [
  { id:'schengen', label:'Шенген', currency:'₸', prices:[20000,45000,65000] },
  { id:'usa', label:'США · Туризм', currency:'₸', prices:[50000,80000,120000] },
  { id:'student', label:'США · F-1', currency:'$', prices:[600,1200,1800] },
]
const packageTiers = [
  {
    "name": "Базовый",
    "tourist": [
      "Консультация и помощь со сбором документов.",
      "Анкету заполняете и подаёте самостоятельно."
    ],
    "student": [
      "Помощь с получением приглашения от университета.",
      "Помощь с записью на собеседование."
    ]
  },
  {
    "name": "Стандарт",
    "tourist": [
      "Полное сопровождение до решения консульства.",
      "Поможем с анкетой, документами и подачей."
    ],
    "student": [
      "Полная подготовка заявки на F-1 и сопровождение до решения по визе.",
      "Одна дополнительная попытка после отказа."
    ]
  },
  {
    "name": "Премиум",
    "tourist": [
      "Всё из пакета «Стандарт».",
      "Главный эксперт лично ведёт вашу заявку."
    ],
    "student": [
      "Персональное сопровождение специалиста и дополнительные занятия перед собеседованием.",
      "Две дополнительные попытки после отказа."
    ]
  }
]
const packagePrice = offer => new Intl.NumberFormat('ru-KZ').format(offer.amount) + ' ' + offer.currency

function VisaPackages({ onChoose }) {
  const { t } = useLanguage()
  const [id,setId] = useState('schengen')
  const group = packageGroups.find(item => item.id === id)
  const service = services.find(item => item.id === id)
  return <section className="visa-packages section" id="packages" aria-labelledby="packages-title">
    <div className="wrap">
      <div className="section-heading">
        <h2 id="packages-title">{t("Пакеты услуг")}</h2>
        <p>{t("Выберите тип визы и подходящий объём сопровождения.")}</p>
      </div>
      <div className="package-switch" role="group" aria-label={t("Тип визы")}>
        {packageGroups.map(item => <button type="button" key={item.id} aria-pressed={item.id === id}
          onClick={() => setId(item.id)}>{t(item.label)}</button>)}
      </div>
      <h3 className="package-service" aria-live="polite">{t(service.title)}</h3>
      <div className="package-grid">
        {packageTiers.map((tier,index) => {
          const offer = {id, tier:tier.name, amount:group.prices[index], currency:group.currency}
          return <article className="package-card" data-tier={['basic', 'standard', 'premium'][index]} key={tier.name}>
            {index > 0 && <span className="package-badge">{t(index === 1 ? "Рекомендуем" : "Расширенное сопровождение")}</span>}
            <h4>{t(tier.name)}</h4>
            <strong className="package-price">{packagePrice(offer)}</strong>
            <ul className="package-features">
              {(id === 'student' ? tier.student : tier.tourist).map(feature => <li key={feature}><Check size={16} aria-hidden="true"/>{t(feature)}</li>)}
            </ul>
            <button type="button" className="btn outline"
              aria-label={t("Выбрать пакет") + ' · ' + t(tier.name)} onClick={() => onChoose(offer)}>{t("Выбрать пакет")}</button>
          </article>
        })}
      </div>
    </div>
  </section>
}

function App(){
  const { t, language, setLanguage } = useLanguage()
  const [booking,setBooking] = useState(null)
  const [tripDialog,setTripDialog] = useState(null)
  const [tripPreset,setTripPreset] = useState(null)
  const heroDraft = useRef(null)
  const [menu,setMenu] = useState(false)
  const [currentSection,setCurrentSection] = useState(null)
  const headerRef = useRef(null)
  useEffect(() => {
    const sections = nav.map(([, id]) => document.getElementById(id))
    let frame = 0

    function updateCurrentSection() {
      frame = 0
      const readingLine = headerRef.current.offsetHeight + 24
      const lastSection = sections.at(-1)
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = atBottom && lastSection.getBoundingClientRect().top < window.innerHeight
        ? lastSection
        : sections.findLast(section => section.getBoundingClientRect().top <= readingLine)
      setCurrentSection(current?.id ?? null)
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateCurrentSection)
    }

    updateCurrentSection()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.cancelAnimationFrame(frame)
    }
  }, [language])
  const [reservations,setReservations] = useState([])
  function choosePackage(offer) {
    const draft = heroDraft.current || {}
    const country = offer.id === 'schengen' ? (draft.country === 'США' ? '' : draft.country) : 'США'
    const purpose = offer.id === 'student' ? 'Учёба' : 'Путешествие'
    setTripDialog({trip:{...draft,country,purpose,offer}})
  }
  const open = (service = null, trip = null, fromDialog = false) => {setMenu(false);setBooking({service,trip,fromDialog})}
  return <>
    <div id="top" aria-hidden="true"/>
    <header ref={headerRef}><div className="wrap header-row"><Logo/><nav aria-label={t("Основное меню")} className={menu ? 'nav open' : 'nav'}>{nav.map(([title,id]) => <a key={id} href={'#'+id} aria-current={currentSection === id ? 'location' : undefined} onClick={() => setMenu(false)}>{t(title)}</a>)}</nav><div className="header-tools"><div className="language-picker" role="group" aria-label={t("Язык сайта")}><button type="button" lang="ru" aria-label="Русский" aria-pressed={language === 'ru'} onClick={() => setLanguage('ru')}>RU</button><span aria-hidden="true">|</span><button type="button" lang="kk" aria-label="Қазақша" aria-pressed={language === 'kk'} onClick={() => setLanguage('kk')}>KZ</button></div><a className="header-whatsapp" href={whatsappContact} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">WhatsApp<WhatsAppIcon/></a><button className="icon-button menu" aria-label={menu ? t("Закрыть меню") : t("Открыть меню")} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></div></div></header>
    <main>
      <Hero onBook={open} preset={tripPreset} draftRef={heroDraft}/>
      <section className="benefits" aria-label={t("Преимущества")}><div className="wrap benefit-grid">
        {[[ShieldCheck,t("Персональное сопровождение"),t("Один специалист на всех этапах")],[FileCheck2,t("Проверка документов"),t("Анкеты и список под вашу поездку")],[MessageCircle,t("Онлайн и в Алматы"),t("Выберите удобный формат встречи")]].map(([Icon,title,desc]) => <div className="benefit" key={t(title)}><span className="feature-icon"><Icon size={22}/></span><div><strong>{t(title)}</strong><p>{t(desc)}</p></div></div>)}
      </div></section>
      <section className="section wrap" id="services" aria-labelledby="services-title">
        <div className="section-heading catalog-heading text-balance">
          <h2 id="services-title">{t("Куда и зачем вы едете?")}</h2>
          <p>{t("Выберите страну и цель поездки. Расскажем, как подготовить заявку на визу и снизить риск отказа из-за ошибок.")}</p>
        </div>
        <div className="service-grid">
          {services.map(item => <article key={item.id} className="service-card">
            <div className="visa-photo">
              <img src={asset(item.image)} alt={t(item.alt)} loading="lazy"/>
              <span className="visa-category"><item.icon size={15} aria-hidden="true"/>{t(item.label)}</span>
            </div>
            <div className="service-body">
              <h3><a className="service-card-link" href="#hero-title" onClick={() => setTripPreset({id:item.id})}>{t(item.title)}</a></h3>
              <p>{t(item.description)}</p>
            </div>
          </article>)}
        </div>
        <div className="service-actions">
          <div className="service-cta-arrows" aria-hidden="true"><ChevronDown size={20}/><ChevronDown size={20}/></div>
          <button type="button" className="btn primary" onClick={() => setTripDialog({trip:heroDraft.current})}>{t("Получить консультацию")}</button>
        </div>
      </section>
      <AboutAgency/>
      <VisaExamples/>
      <VisaPackages onChoose={choosePackage}/>
      <section className="section contacts" id="contacts"><div className="wrap contact-grid"><div><h2>{t("Узнайте, с чего начать оформление визы")}</h2><p>{t("На бесплатной консультации разберём вашу ситуацию и подскажем, какие документы подготовить для поездки или учёбы.")}</p><button className="btn primary" onClick={() => open()}><CalendarDays size={18}/>{t("Записаться на бесплатную консультацию")}</button></div><div className="contact-card"><div><Clock3/><p><strong>{t("График работы")}</strong><br/>{t("Пн–пт, 09:00–18:00")}<br/>{t("Сб–вс — выходные")}</p></div><div><Phone/><p><strong>{t("Телефон")}</strong><br/><a href="tel:+77479773920">8 747 977 39 20</a></p></div><div className="socials"><a href={whatsappContact} target="_blank" rel="noreferrer"><MessageCircle size={18}/>WhatsApp</a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={18}/>Instagram</a></div></div></div></section>
    </main>
    <footer><div className="wrap footer-row"><Logo/><small>© {new Date().getFullYear()}{t(" Sat cunsulting group · Демонстрационный сайт")}</small><a href="#top">{t("К началу страницы ")}<ArrowUpRight size={15}/></a></div></footer>
    <FloatingWhatsApp/>
    {tripDialog && <TripConsultationDialog initialTrip={tripDialog.trip} onClose={() => setTripDialog(null)} onBook={(service,trip) => {setTripDialog(null);open(service,trip,true)}}/>}
    {booking && <Booking initial={booking.service} trip={booking.trip} onClose={() => setBooking(null)} onEditTrip={booking.fromDialog ? () => {setTripDialog({trip:booking.trip});setBooking(null)} : undefined} reservations={reservations} onReserve={key => setReservations(current => [...current,key])}/>}
  </>
}

createRoot(document.getElementById('root')).render(<LocaleProvider><App/></LocaleProvider>)





