# Seda Karatopuk · Portfolyo sitesi (EN + TR)

Bağımlılıksız, iki dilli statik site.

- İngilizce: `/` · Türkçe: `/tr/`
- İçerik: `content/common.json` (ortak), `content/en/*.json`, `content/tr/*.json`
- Derleme komutu: `node build.mjs` · Çıktı klasörü: `dist`
- Admin paneli ayarı: `.pages.yml`
- Güvenlik başlıkları: `src/_headers`

Panelden girilen tüm metinler HTML'e kaçışlanarak yazılır; yalnızca `https://` bağlantıları ve `/assets/` altındaki görseller kabul edilir.

