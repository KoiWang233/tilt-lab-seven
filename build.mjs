import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
function write(path, content) {
  const target = new URL(path, root);
  mkdirSync(new URL('./', target), { recursive: true });
  writeFileSync(target, content);
}

const api = 'https://tilt-lab-seven-ergonomics.usefulcrown8.chatgpt.site';
const selection = 'const MODEL=' + read('src/model.json') + ';\n' + read('src/selection.mjs');

function layout(name,title,data=''){
 const home=name==='home';
 const nav=home?'<span>人因工程 · 第七小组</span>':'<a href="/">← 返回首页</a>';
 const js=home?'':data+'\n'+read('src/'+(name==='recommend'?'studio':name)+'.js');
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · 倾角实验室</title><style>'+read('src/base.css')+'</style></head><body class="'+name+'"><main><header><strong>TILT LAB / 07</strong>'+nav+'</header>'+read('src/'+name+'.html')+'</main><script>'+js+'</script></body></html>';
}
const pages = {
  '/':layout('home','首页'),
  '/photo':layout('photo','坐姿识图'),
  '/about':layout('about','实验介绍','const MODEL='+read('src/model.json')+';'),
  '/recommend':layout('recommend','自主选角度',selection),
  '/opening': read('src/intro.html').replace('/* comparison data */ []', JSON.stringify(JSON.parse(read('src/model.json')).means.map(row => [row[2],row[4],row[5]]))),
  '/ask': read('src/ask.html'),
  '/LICENSE.txt': read('LICENSE.txt'),
  '/CREDITS.md': read('CREDITS.md')
};

// Relative links keep visitors inside the GitHub Pages project path.
function pagesHtml(html, fromHome) {
  const base = fromHome ? './' : '../';
  return html.replace(/href="\/(photo|about|opening)"/g,(_,path)=>'href="'+base+path+'/"').replaceAll('href="/"', 'href="' + base + '"')
    .replaceAll('href="/ask"', 'href="' + base + 'ask/"')
    .replaceAll('href="/recommend"', 'href="' + base + 'recommend/"')
    .replaceAll("fetch('/api/", "fetch('" + api + "/api/");
}
write('docs/index.html', pagesHtml(pages['/'], true));
for (const name of ['recommend','ask','opening','about','photo']) {
  write('docs/' + name + '/index.html', pagesHtml(pages['/' + name], false));
}
write('docs/LICENSE.txt', pages['/LICENSE.txt']);
write('docs/CREDITS.md', pages['/CREDITS.md']);
write('docs/.nojekyll', '');

const worker = 'const PAGES=' + JSON.stringify(pages) + ';\n' + selection + '\n' +
  read('src/recommend.mjs') + '\n' + read('src/worker.mjs');
write('dist/worker.mjs', worker);
