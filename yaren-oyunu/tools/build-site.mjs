// Tarayıcıda oynanan site paketini üretir: node tools/build-site.mjs  →  dist-site/
// dist/ ile aynı oyun; büyük model dosyası parçalara bölünür, giriş sayfasına tam ekran ve "telefonu çevir" eklenir.
import fs from 'fs'; import { createHash } from 'crypto'; import path from 'path'; import { web } from './build-web.mjs'; import { gec } from './yeni/gec.mjs';
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'dist-site'), PARCA = 12e6;
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'modeller'), { recursive: true }); await web('src/main.js', out);
// önbellekte kalan eski dosyalar yeni sürümle karışmasın: parça adları ve betik adresi içerik özetiyle
const ozet = f => createHash('md5').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 8), oz = ozet('models.bin'), m = fs.readFileSync(path.join(out, 'models.bin')), L = []; for (let o = 0, i = 1; o < m.length; o += PARCA, i++) { const f = `modeller/${oz}-${i}.bin`; fs.writeFileSync(path.join(out, f), m.subarray(o, o + PARCA)); L.push(f); } fs.rmSync(path.join(out, 'models.bin'));
// oyunun açılması için gereken baytlar: geç karşılaşılan modeller dosyanın sonundadır, oynarken iner
const bu = 8 + m.readUInt32LE(4), ILK = Math.max(...JSON.parse(m.subarray(8, bu)).filter(h => !gec(h.n)).map(h => bu + h.z[0] + h.z[1])); console.log('açılış', (ILK / 1e6).toFixed(1), '/', (m.length / 1e6).toFixed(1), 'MB');
const bas = `<title>Ottomon: Sönen Fenerler</title><meta name="claude:search" content="Tarayıcıda oynanan Türkçe, üç boyutlu ottomon dostluğu oyunu. Oyuncu köyleri ve şehirleri gezer, sis yaratıklarıyla sıra tabanlı düello yapar, ottomonlarla dost olur, balık tutar, halay ve zanaat ritim oyunları oynar. Canavar yakalama türünde, renkli ve masalsı bir rol yapma oyunu."><meta name="description" content="Tarayıcıda oynanan Türkçe ottomon dostluğu oyunu."><meta name="theme-color" content="#1d1438"><link rel="icon" href="simge.png"><link rel="apple-touch-icon" href="dokunma.png"><meta name="apple-mobile-web-app-title" content="Ottomon">
<style>
#cevir{display:none;position:fixed;inset:0;z-index:95;background:#1d1438;color:#ffe9c0;font:700 20px/1.5 Nunito,sans-serif;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}
#cevir i{display:block;width:44px;height:78px;border:4px solid #ffd76f;border-radius:10px;margin-bottom:26px;animation:cv 2.4s ease-in-out infinite}
#cevir button{margin-top:26px;font:700 16px Nunito,sans-serif;color:#ffe9c0;background:none;border:2px solid #ffe9c066;border-radius:12px;padding:11px 20px}
@keyframes cv{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(90deg)}}
@media (prefers-reduced-motion:reduce){#cevir i{animation:none;transform:rotate(90deg)}}
@media (orientation:portrait) and (pointer:coarse){html:not(.dik) #cevir{display:flex}}
.stn{position:absolute;right:calc(var(--sr) + 1.4rem);bottom:9%;max-width:19rem;display:flex;flex-direction:column;align-items:flex-end}
.stn>div{background:rgba(29,20,56,.82);color:#fff3d6;font:700 1rem/1.45 Nunito,sans-serif;padding:.6rem .9rem;border-radius:.9rem}
.stn .btn{margin-bottom:.7rem}
</style>
<script>
window.YAREN_SITE={modeller:${JSON.stringify(L)},boy:${m.length},ilk:${ILK},baslik:function(el){
  var d=document,k=d.createElement('div'),R=d.documentElement,tam=R.requestFullscreen||R.webkitRequestFullscreen,ac=d.fullscreenEnabled||d.webkitFullscreenEnabled;k.className='stn';
  if(tam&&ac){var b=d.createElement('button');b.type='button';b.className='btn soft';b.textContent='Tam ekran';b.addEventListener('click',function(){
    if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
    var p=tam.call(R);if(p&&p.then)p.then(function(){var o=screen.orientation;if(o&&o.lock)return o.lock('landscape')}).catch(function(){})});k.appendChild(b)}
  var n=d.createElement('div'),kayit=1;try{localStorage.setItem('yaren.dene','1');localStorage.removeItem('yaren.dene')}catch(e){kayit=0}
  n.textContent=(matchMedia('(pointer:fine)').matches?'Yürümek için W A S D ya da oklar, konuşmak için E. ':'')+(kayit?'Kaydın bu tarayıcıda saklanır.':'Bu tarayıcı kayda izin vermiyor: sayfayı kapatırsan ilerlemen silinir.');k.appendChild(n);el.appendChild(k)}};
</script>`;
let s = fs.readFileSync(path.join(out, 'index.html'), 'utf8'); const deg = (a, b) => { if (s.split(a).length < 2) throw new Error('bulunamadı: ' + a); s = s.split(a).join(b); };
deg('<title>Ottomon: Sönen Fenerler</title>', bas); for (const f of ['app.js', 'app.css']) deg(`"${f}"`, `"${f}?v=${ozet(f)}"`); deg('<div id="ui"></div>', '<div id="ui"></div><div id="cevir"><i></i>Telefonunu yan çevir<button type="button" onclick="document.documentElement.classList.add(\'dik\')">Böyle devam et</button></div>');
deg('Bu telefonun grafik desteği oyunu açmaya yetmedi. Play Store\\\'dan "Android System WebView" ve "Chrome" uygulamalarını güncelleyip yeniden dene.', 'Bu tarayıcı oyunun grafiğini açamadı. Tarayıcını güncelleyip ya da Chrome ile yeniden dene.'); deg('Play Store\\\'dan "Android System WebView" uygulamasını güncelleyip yeniden dene.', 'Sayfayı yenile, olmazsa tarayıcını güncelle.');
fs.writeFileSync(path.join(out, 'index.html'), s); for (const f of ['simge.png', 'dokunma.png']) fs.copyFileSync(path.join(root, 'tools/site', f), path.join(out, f)); const F = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.join(f.parentPath, f.name)); console.log('dist-site', F.length, 'dosya', (F.reduce((a, f) => a + fs.statSync(f).size, 0) / 1048576).toFixed(1) + ' MiB, en büyük', (Math.max(...F.map(f => fs.statSync(f).size)) / 1048576).toFixed(1) + ' MiB');
