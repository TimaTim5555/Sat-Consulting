const feed = 'https://nationalbank.kz/rss/get_rates.cfm'
const cacheSeconds = 900
const almatyDate = new Intl.DateTimeFormat('de-DE', {
  timeZone:'Asia/Almaty', day:'2-digit', month:'2-digit', year:'numeric',
})

export function parseRates(xml) {
  const rates = {}
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const read = tag => item.match(new RegExp('<' + tag + '>([^<]+)</' + tag + '>'))?.[1].trim()
    const currency = read('title')
    if (currency !== 'EUR' && currency !== 'USD') continue
    const date = xml.match(/<date>([^<]+)<\/date>/)?.[1].trim()
    const amount = Number(read('description'))
    const quantity = Number(read('quant'))
    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(date) || !(amount > 0 && quantity > 0) || !Number.isFinite(amount / quantity)) {
      throw new Error('Invalid official rate')
    }
    rates[currency] = { date, value: amount / quantity }
  }
  if (!rates.EUR || !rates.USD || rates.EUR.date !== rates.USD.date) throw new Error('Incomplete official rates')
  return {date:rates.EUR.date, EUR:rates.EUR.value, USD:rates.USD.value}
}

export async function ratesResponse(request, context) {
  const key = new Request(new URL('/rates.json', request.url))
  const cache = globalThis.caches?.default
  const previous = await cache?.match(key).catch(() => null)
  const requestedDate = almatyDate.format(new Date())
  if (previous && previous.headers.get('X-Rate-Date') === requestedDate &&
      Date.now() - Number(previous.headers.get('X-Fetched-At')) < cacheSeconds * 1000) {
    return publicResponse(previous)
  }
  try {
    const upstream = await fetch(feed + '?fdate=' + requestedDate, {signal:AbortSignal.timeout(6500)})
    if (!upstream.ok) throw new Error('Feed unavailable')
    const current = parseRates(await upstream.text())
    if (current.date !== requestedDate) throw new Error('Unexpected rate date')
    const response = Response.json(current, {headers:{'Cache-Control':'public, max-age=604800','X-Fetched-At':String(Date.now()),'X-Rate-Date':current.date}})
    if (cache) context.waitUntil(cache.put(key,response.clone()).catch(() => {}))
    return publicResponse(response)
  } catch {
    if (previous) return publicResponse(previous)
    return Response.json({error:'Official rates unavailable'}, {status:503,headers:{'Cache-Control':'no-store'}})
  }
}
function publicResponse(response) {
  return new Response(response.body, {headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=300'}})
}

