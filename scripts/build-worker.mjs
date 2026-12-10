import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {extname,join} from 'node:path'
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg'}
function readAssets(folder, route = '') {
  return Object.fromEntries(readdirSync(folder,{withFileTypes:true}).flatMap(entry => {
    if (entry.name === 'server') return []
    const path = join(folder,entry.name)
    const url = route + '/' + entry.name
    return entry.isDirectory() ? Object.entries(readAssets(path,url)) : [[url,[mime[extname(path)],readFileSync(path).toString('base64')]]]
  }))
}
const assets = readAssets('dist')
const worker = readFileSync('worker/rates.js','utf8') + '\nconst assets = ' + JSON.stringify(assets) + '\n' + `
export default {
  async fetch(request, env, context) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
    const path = new URL(request.url).pathname
    if (path === '/rates.json') {
      const response = await ratesResponse(request,context)
      return request.method === 'HEAD' ? new Response(null,{status:response.status,headers:response.headers}) : response
    }
    const entry = Object.hasOwn(assets, path === '/' ? '/index.html' : path) && assets[path === '/' ? '/index.html' : path]
    if (!entry) return new Response('Страница не найдена',{status:404})
    const [type, data] = entry
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(data), byte => byte.charCodeAt(0)), {
      headers: {'Content-Type':type,'Cache-Control':path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate'},
    })
  },
}
`
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',worker)
