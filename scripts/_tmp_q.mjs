import dotenv from 'dotenv'; import pg from 'pg'
dotenv.config({ path: '.env.local', override: true })
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
await c.connect()
const q = async (s) => (await c.query(s)).rows
console.log(await q(`select column_name from information_schema.columns where table_name='categories'`))
console.log(await q(`select * from categories`))
console.log(await q(`select status, count(*), count(categoria_id) cat from posts group by status`))
console.log(await q(`select count(*) filter (where conteudo_html ~ 'nofollow') nf, count(*) filter (where conteudo_html ~ 'target=') tg from posts where status='published'`))
const rows = await q(`select slug, conteudo_html from posts where status='published'`)
let intNf=0, extNf=0, ext=0, intT=0; const s=new Set()
for (const r of rows) for (const m of (r.conteudo_html||'').matchAll(/<a\b[^>]*>/g)) { const t=m[0]; const h=(t.match(/href="([^"]*)"/)||[])[1]||''; const internal=h.startsWith('/')||/^https?:\/\/(www\.)?unfoldgrowth\.com\.br/.test(h); if(internal){ if(/nofollow/.test(t)) {intNf++; s.add(r.slug)} if(/target=/.test(t)) intT++ } else if(/^https?:/.test(h)){ext++; if(/nofollow/.test(t)) extNf++} }
console.log({posts: rows.length, intNf, intT, ext, extNf, intNfPosts: s.size})
await c.end()
