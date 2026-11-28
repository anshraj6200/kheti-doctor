import './style.css'
import { load, predict, toCanvas, type Result } from './classifier'
import { HELP, info, type Lang } from './knowledge'
import { verdict } from './logic'

const T: Record<string, Record<Lang, string>> = {
  brand: { en: 'Kheti Doctor', hi: 'खेती डॉक्टर' },
  h1: { en: 'Photograph a leaf.<br />Know the disease.', hi: 'पत्ती की फ़ोटो लें।<br />रोग पहचानें।' },
  lede: { en: 'Take a clear photo of one affected leaf. The AI checks it on your phone, shows where it looked, and tells you what to do next.', hi: 'एक प्रभावित पत्ती की साफ़ फ़ोटो लें। AI आपके फ़ोन पर ही जाँच करता है, दिखाता है कि उसने कहाँ देखा, और बताता है आगे क्या करें।' },
  camera: { en: '📷 Take photo', hi: '📷 फ़ोटो लें' }, gallery: { en: '🖼️ Choose from gallery', hi: '🖼️ गैलरी से चुनें' },
  tips: { en: 'Tips: one leaf, filling most of the photo, in daylight, in focus.', hi: 'सुझाव: एक ही पत्ती, फ़ोटो का ज़्यादातर हिस्सा भरे, दिन की रोशनी में, साफ़ फ़ोकस।' },
  try: { en: 'Or try a sample:', hi: 'या नमूना आज़माएँ:' }, heat: { en: 'Show where the AI looked', hi: 'AI ने कहाँ देखा, दिखाएँ' },
  cropsH: { en: 'Crops it knows', hi: 'पहचानी जाने वाली फ़सलें' },
  notYet: { en: 'Rice, wheat, brinjal, chilli and other crops are not supported yet. A photo of those may get a wrong answer.', hi: 'धान, गेहूँ, बैंगन, मिर्च और अन्य फ़सलें अभी शामिल नहीं हैं। उनकी फ़ोटो पर गलत जवाब आ सकता है।' },
  howH: { en: 'How it works', hi: 'यह कैसे काम करता है' },
  how1: { en: 'A MobileNetV2 neural network, pre-trained on ImageNet and adapted to 38 leaf classes, runs inside your browser with TensorFlow.js. Your photo is never uploaded.', hi: 'MobileNetV2 न्यूरल नेटवर्क (38 पत्ती वर्गों के लिए प्रशिक्षित) आपके ब्राउज़र में ही चलता है। आपकी फ़ोटो कहीं अपलोड नहीं होती।' },
  how2: { en: 'It was trained on PlantVillage lab photos pasted onto random soil, foliage and sky backgrounds, so it works better on real field photos.', hi: 'इसे प्रयोगशाला की फ़ोटो को मिट्टी, पत्तियों और आसमान की पृष्ठभूमि पर रखकर सिखाया गया, ताकि यह खेत की असली फ़ोटो पर बेहतर काम करे।' },
  how3: { en: 'The heatmap is a class activation map: the parts of the leaf that most influenced the answer.', hi: 'हीटमैप दिखाता है कि पत्ती के किन हिस्सों ने जवाब पर सबसे ज़्यादा असर डाला।' },
  disclaimer: { en: 'This is a learning project, not a replacement for an agriculture expert. Always confirm with your Krishi Vigyan Kendra before spraying.', hi: 'यह एक सीखने की परियोजना है, कृषि विशेषज्ञ का विकल्प नहीं। छिड़काव से पहले हमेशा कृषि विज्ञान केंद्र से पुष्टि करें।' },
  loading: { en: 'Loading the AI model (about 3 MB, once)…', hi: 'AI मॉडल लोड हो रहा है (लगभग 3 MB, एक बार)…' },
  checking: { en: 'Checking the leaf…', hi: 'पत्ती की जाँच हो रही है…' },
  confident: { en: 'Most likely', hi: 'सबसे संभावित' }, likely: { en: 'Possibly', hi: 'संभवतः' },
  unsure: { en: 'Not sure', hi: 'पक्का नहीं' },
  unsureText: { en: 'The AI is not confident about this photo. Try again with one leaf filling the photo, in daylight and in focus. It may also be a crop or problem it does not know.', hi: 'AI इस फ़ोटो को लेकर निश्चित नहीं है। एक पत्ती को फ़ोटो में भरकर, दिन की रोशनी में और साफ़ फ़ोकस के साथ फिर से कोशिश करें। हो सकता है यह ऐसी फ़सल या समस्या हो जिसे यह नहीं जानता।' },
  confidence: { en: 'confidence', hi: 'विश्वास' }, cause: { en: 'Cause', hi: 'कारण' }, signs: { en: 'What it looks like', hi: 'लक्षण' },
  todo: { en: 'What to do', hi: 'क्या करें' }, other: { en: 'Other possibilities', hi: 'अन्य संभावनाएँ' },
  healthyText: { en: 'No disease detected on this leaf. Keep checking your plants regularly, especially after rain.', hi: 'इस पत्ती पर कोई रोग नहीं दिखा। पौधों की नियमित जाँच करते रहें, ख़ासकर बारिश के बाद।' },
  urgent: { en: 'Act quickly: this spreads fast', hi: 'जल्दी कदम उठाएँ: यह तेज़ी से फैलता है' },
  call: { en: '📞 Call Kisan Call Centre', hi: '📞 किसान कॉल सेंटर को कॉल करें' }, again: { en: 'Check another leaf', hi: 'दूसरी पत्ती जाँचें' },
  ms: { en: 'Checked on your device in', hi: 'आपके डिवाइस पर जाँच का समय' },
}

const SAMPLES = [
  ['tomato_late_blight.jpg', { en: 'Tomato', hi: 'टमाटर' }], ['potato_early_blight.jpg', { en: 'Potato', hi: 'आलू' }],
  ['corn_common_rust.jpg', { en: 'Maize', hi: 'मक्का' }], ['tomato_leaf_curl.jpg', { en: 'Tomato 2', hi: 'टमाटर 2' }],
  ['grape_black_rot.jpg', { en: 'Grape', hi: 'अंगूर' }], ['apple_healthy.jpg', { en: 'Apple', hi: 'सेब' }],
] as const

let lang: Lang = (localStorage.getItem('kheti.lang') as Lang) || (navigator.language.startsWith('hi') ? 'hi' : 'en')
let last: { result: Result; canvas: HTMLCanvasElement } | null = null
let metrics: { lab: number; field: number; field_top3: number } | null = null
const $ = (id: string) => document.getElementById(id)!
const status = (s: string) => { $('status').textContent = s }

function applyLang() {
  document.documentElement.lang = lang
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => { const t = T[el.dataset.t!]; if (t) el.innerHTML = t[lang] })
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
  $('samples').innerHTML = SAMPLES.map(([f, n]) => `<button data-sample="${f}"><img src="${import.meta.env.BASE_URL}samples/${f}" alt="" loading="lazy" /><span>${n[lang]}</span></button>`).join('')
  const crops = ['Apple', 'Blueberry', 'Cherry_(including_sour)', 'Corn_(maize)', 'Grape', 'Orange', 'Peach', 'Pepper,_bell', 'Potato', 'Raspberry', 'Soybean', 'Squash', 'Strawberry', 'Tomato']
  $('crops').innerHTML = crops.map((c) => `<span class="pill">${info(`${c}___healthy`).crop[lang]}</span>`).join('')
  renderStats()
  if (last) render(last.result)
}

function renderStats() {
  if (!metrics) return
  const m = metrics
  $('stats').innerHTML = [
    [`${Math.round(m.lab * 100)}%`, lang === 'hi' ? 'प्रयोगशाला फ़ोटो पर सटीकता' : 'accuracy on held-out lab photos'],
    [`${Math.round(m.field * 100)}%`, lang === 'hi' ? 'खेत की असली फ़ोटो पर सटीकता' : 'accuracy on real field photos (PlantDoc)'],
    [`${Math.round(m.field_top3 * 100)}%`, lang === 'hi' ? 'खेत की फ़ोटो: सही जवाब टॉप-3 में' : 'field photos: right answer in top 3'],
  ].map(([a, b]) => `<div><strong>${a}</strong><span>${b}</span></div>`).join('')
}

function drawHeat(heat: number[], grid: number) {
  const c = $('heat') as HTMLCanvasElement
  const ctx = c.getContext('2d')!
  const small = document.createElement('canvas')
  small.width = small.height = grid
  const sctx = small.getContext('2d')!
  const img = sctx.createImageData(grid, grid)
  heat.forEach((v, i) => {   // transparent -> yellow -> red
    img.data[i * 4] = 255; img.data[i * 4 + 1] = Math.round(220 * (1 - v)); img.data[i * 4 + 2] = 0; img.data[i * 4 + 3] = Math.round(190 * v)
  })
  sctx.putImageData(img, 0, 0)
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(small, 0, 0, c.width, c.height)
}

function render(r: Result) {
  const v = verdict(r.top, r.thresholds)
  const best = info(r.top[0].cls)
  const pct = (p: number) => `${Math.round(p * 100)}%`
  let html = ''
  if (v === 'unsure') {
    html = `<p class="badge unsure">${T.unsure[lang]}</p><h2>${T.unsure[lang]}</h2><p>${T.unsureText[lang]}</p>
      <h3>${T.other[lang]}</h3><ul class="alts">${r.top.map((t) => { const i = info(t.cls); return `<li>${i.crop[lang]}: ${i.name[lang]} <b>${pct(t.p)}</b></li>` }).join('')}</ul>`
  } else {
    html = `<p class="badge ${best.healthy ? 'ok' : v}">${T[v][lang]} · ${pct(r.top[0].p)} ${T.confidence[lang]}</p>
      <p class="crop">${best.crop[lang]}</p><h2>${best.name[lang]}</h2>
      <div class="meter"><i style="width:${pct(r.top[0].p)}"></i></div>`
    if (best.healthy) html += `<p>${T.healthyText[lang]}</p>`
    else {
      if (best.urgent) html += `<p class="urgent">⚠️ ${T.urgent[lang]}</p>`
      html += `<dl><dt>${T.cause[lang]}</dt><dd>${best.cause![lang]}</dd><dt>${T.signs[lang]}</dt><dd>${best.signs![lang]}</dd></dl>
        <h3>${T.todo[lang]}</h3><ol class="steps">${best.steps![lang].map((s) => `<li>${s}</li>`).join('')}</ol>`
    }
    const others = r.top.slice(1).filter((t) => t.p >= 0.05)
    if (others.length) html += `<h3>${T.other[lang]}</h3><ul class="alts">${others.map((t) => { const i = info(t.cls); return `<li>${i.crop[lang]}: ${i.name[lang]} <b>${pct(t.p)}</b></li>` }).join('')}</ul>`
  }
  html += `<p class="help">${HELP[lang]}</p><div class="row"><a class="big primary" href="tel:18001801551">${T.call[lang]}</a><button class="big" id="again">${T.again[lang]}</button></div>
    <p class="muted small">${T.ms[lang]} ${Math.round(r.ms)} ms</p>`
  $('diag').innerHTML = html
  $('again').addEventListener('click', () => { $('result').hidden = true; $('pick').scrollIntoView({ behavior: 'smooth' }) })
}

async function run(img: HTMLImageElement) {
  $('result').hidden = true
  status(T.loading[lang])
  await load()
  status(T.checking[lang])
  const canvas = toCanvas(img)
  const result = await predict(canvas)
  const photo = $('photo') as HTMLCanvasElement
  photo.getContext('2d')!.drawImage(toCanvas(img, 448), 0, 0)
  drawHeat(result.heat, result.grid)
  last = { result, canvas }
  render(result)
  status('')
  $('result').hidden = false
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function fromFile(f?: File) {
  if (!f) return
  const img = new Image()
  img.onload = () => run(img).catch((e) => status(String(e)))
  img.src = URL.createObjectURL(f)
}

async function main() {
  applyLang()
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang as Lang; localStorage.setItem('kheti.lang', lang); applyLang()
  }))
  for (const id of ['camera', 'gallery']) $(id).addEventListener('change', (e) => fromFile((e.target as HTMLInputElement).files?.[0]))
  $('samples').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => run(img).catch((err) => status(String(err)))
    img.src = `${import.meta.env.BASE_URL}samples/${b.dataset.sample}`
  })
  ;($('showHeat') as HTMLInputElement).addEventListener('change', (e) => { $('heat').style.opacity = (e.target as HTMLInputElement).checked ? '1' : '0' })
  try {
    metrics = await (await fetch(import.meta.env.BASE_URL + 'model/metrics.json')).json()
    renderStats()
  } catch { /* metrics optional */ }
  load().catch(() => {})   // start downloading the model early
}
main()
