const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
if (!fs.existsSync(htmlPath)) throw new Error('index.html nu există în rădăcina proiectului.');

const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
if (!scripts.length) throw new Error('Nu a fost găsit scriptul aplicației.');
for (const [index, source] of scripts.entries()) {
  try { new Function(source); }
  catch (error) { throw new Error('Eroare JavaScript în scriptul ' + (index + 1) + ': ' + error.message); }
}

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(x => x[1]);
const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
if (duplicates.length) throw new Error('ID-uri HTML duplicate: ' + duplicates.join(', '));

const js = scripts.join('\n');
const staticAudio = [...new Set(
  [...js.matchAll(/['"\x60](audio\/[^'"\x60]+)['"\x60]/g)]
    .map(x => x[1])
    .filter(file => !file.includes('$' + '{') && !file.endsWith('/') && !file.endsWith('-'))
)];
const missingStatic = staticAudio.filter(file => !fs.existsSync(path.join(root, file)));
if (missingStatic.length) throw new Error('Fișiere audio lipsă: ' + missingStatic.join(', '));

const expected = [];
for (const letter of 'abcdefghijklmnopqrstuvwxyz') expected.push('audio/descopera/alfabet/litera-' + letter + '.mp3');
for (let number = 0; number <= 10; number++) expected.push('audio/descopera/numere/numar-' + number + '.mp3');
for (const name of [
  'domestic-pisica','domestic-catelul','domestic-vacuta','domestic-calul',
  'domestic-oita','domestic-purcelusul','domestic-gaina','domestic-ratusca',
  'salbatic-leul','salbatic-ursul','salbatic-vulpea','salbatic-lupul',
  'salbatic-bufnita','salbatic-elefantul','salbatic-delfinul','salbatic-testoasa',
  'intro-domestice','intro-salbatice'
]) expected.push('audio/descopera/animale/' + name + '.mp3');
for (const note of ['do','re','mi','fa','sol','la','si']) expected.push('audio/jocuri/pian-' + note + '.wav');
for (let sticker = 0; sticker < 16; sticker++) expected.push('audio/album/abtibild-' + sticker + '.mp3');
for (const age of ['3-4','5-6','7-10']) {
  expected.push('audio/ghid-context/tab-hap-' + age + '.mp3');
  expected.push('audio/ghid-context/tab-baloane-' + age + '.mp3');
}
for (const guide of [
  'tab-alfabet','tab-numere','tab-forme','tab-animale','tab-memorie','tab-pian',
  'faith-rugaciuni','faith-povesti','faith-biserica','faith-colinde','faith-jocuri',
  'faith-fapte','faith-ghid','context-album','context-fise','context-programare'
]) expected.push('audio/ghid-context/' + guide + '.mp3');
for (const file of [
  'inger-ingerasul-meu','tatal-nostru','nascatoare-de-dumnezeu','rugaciune-dimineata',
  'rugaciune-seara','rugaciune-inainte-de-masa','rugaciune-dupa-masa','rugaciune-invatatura',
  'poveste-facerea-lumii','poveste-arca-lui-noe','poveste-nasterea-domnului',
  'poveste-inmultirea-painilor','sfant-nicolae-copii','sfant-gherghe-curaj',
  'ghid-biserica-icoane-candela-clopot'
]) expected.push('audio/credinta/' + file + '.mp3');
for (const file of [
  'colind-steaua-sus-rasare','colind-o-ce-veste-minunata','colind-astazi-s-a-nascut-hristos',
  'cantare-hristos-a-inviat','colind-domn-domn-sa-naltam'
]) expected.push('audio/credinta/' + file + '.wav');
for (const file of ['robo-eroare','robo-succes']) expected.push('audio/codulete/' + file + '.mp3');

const missingExpected = [...new Set(expected.filter(file => !fs.existsSync(path.join(root, file))))];
if (missingExpected.length) throw new Error('Fișiere audio dinamice lipsă: ' + missingExpected.join(', '));

if (!html.includes('semitones=[0,2,4,5,7,9,11]')) throw new Error('Rezerva pianului nu folosește gama Do major.');

if (!html.includes("try{saved=localStorage.getItem('miciiDrawing')||''}catch(e){}")) throw new Error('Imprimarea fișelor trebuie să funcționeze și când stocarea locală este indisponibilă.');

if (!html.includes("window.onafterprint=()=>{document.body.classList.remove('print-single');sheets.forEach((el,i)=>el.classList.toggle('print-hidden',previous[i]));window.onafterprint=null}")) throw new Error('Imprimarea unei singure fișe trebuie să restaureze vizibilitatea inițială după printare.');
if (!html.includes('aria-label="Alege culoarea ${x}"')) throw new Error('Butoanele paletei trebuie să aibă nume accesibile.');
if (!html.includes("aria-label=\\"Carte ascunsă, poziția ${i+1}\\"")) throw new Error('Cărțile de memorie trebuie să aibă etichete accesibile.');
if (!html.includes("let hasState=false;try{hasState=!!localStorage.getItem('miciiState')}catch(err){}")) throw new Error('Închiderea ferestrei de întâmpinare nu trebuie să depindă de accesul la localStorage.');


const regressions = [
  ['cale veche pentru forme', 'audio/descopera/forme/'],
  ['apel greșit pentru pian', 'speak(b.textContent,{do:'],
  ['callback întârziat fără verificarea paginii', 'setTimeout(again,900)']
];
for (const [label, marker] of regressions) {
  if (html.includes(marker)) throw new Error('Regresie detectată: ' + label);
}

console.log('Validare reușită: sintaxă JavaScript, ID-uri HTML și fișiere audio.');
console.log('ID-uri HTML verificate: ' + ids.length);
console.log('Fișiere audio existente: ' + expected.length + ' rute dinamice verificate + ' + staticAudio.length + ' rute statice.');
