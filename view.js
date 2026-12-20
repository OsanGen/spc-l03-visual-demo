'use strict';
// Public rendering code. The preview, clean audience window and printed stills share it.
const View = (() => {
  function checked(table) {
    if (!table?.value) return false;
    let hash = 0;
    for (const char of JSON.stringify(table.value)) hash = (Math.imul(hash,31) + char.codePointAt(0)) >>> 0;
    return hash === table.check;
  }
  const lesson = typeof CHAPTERS === 'undefined' ? null : CHAPTERS.value;
  const data = FLEET.value;
  const valid = checked(FLEET) && data.run === 'spc_l03_viz_20261218_r001' &&
    data.version === '1.0.0-draft' && Object.keys(data.views).length === 110 &&
    Object.values(data.views).every(ids => ids.every(id => data.boxes[id]?.text));
  const deckOK = !!lesson && checked(CHAPTERS);
  const canShow = key => !!(valid && (Object.hasOwn(data.views,key) ||
    (deckOK && Object.hasOwn(lesson.views,key))));
  const publicText = key => data.views[key]?.map(id => data.boxes[id].text) ||
    (deckOK && lesson.views[key]?.items.map(v => v.text));
  const node = (tag,cls,text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const coords = (el, [x,y,w,h]) => {
    el.style.setProperty('--x',x+'px');
    el.style.setProperty('--y',y+'px');
    el.style.setProperty('--w',w+'px');
    el.style.setProperty('--h',h+'px');
  };
  function wrapped(el, lines) {
    lines.forEach((text,i) => {
      if (i) el.append(' ');
      el.append(node('span','wrap-line',text));
    });
  }
  function textBox(id) {
    const b = data.boxes[id];
    const kind = id.split('.').at(-1);
    const el = node(kind === 'title' ? 'h1':'p', 'read ' + kind);
    el.dataset.read = id;
    el.id = id;
    coords(el,[b.x,b.y,b.width,b.height]);
    el.style.setProperty('--size', b.font_size + 'px');
    el.style.setProperty('--leading', b.line_height + 'px');
    wrapped(el,b.lines);
    if (['north','central','south'].includes(kind)) {
      const first = el.firstChild;
      const cut = first.textContent.indexOf(':')+1;
      first.replaceChildren(node('strong','',first.textContent.slice(0,cut)),first.textContent.slice(cut));
    }
    return el;
  }
  function draw(base, ids) {
    const article = node('article', 'scene');
    const body = node('div','body-text');
    const diagram = node('div','diagram');
    const group = node('div','context');
    const figures = Art.parts(base);
    const bodyIds = ids.filter(id => data.boxes[id].x === 56 && !id.endsWith('.title'));
    const context = ids.filter(id => !id.startsWith(base+'.'));
    article.append(textBox(ids[0]));
    if (base.endsWith('.overview')) diagram.classList.add('sites');
    if (base.endsWith('.overview') || base.endsWith('.unselected')) {
      article.append(textBox(bodyIds.shift()));
    }
    for (const fig of figures) {
      const part = node('div','part ' + fig.kind);
      const graphic = node('div','art');
      const [x,y,w,h] = fig.rect;
      coords(graphic,fig.rect);
      graphic.setAttribute('aria-hidden','true');
      graphic.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${fig.art}</svg>`;
      part.append(graphic);
      for (const id of fig.ids) part.append(textBox(base + '.' + id));
      diagram.append(part);
    }
    body.append(...bodyIds.map(textBox));
    group.append(...context.map(textBox));
    if (base.endsWith('.return')) article.append(body,diagram);
    else article.append(diagram,body);
    article.append(group);
    const rendered = Array.from(article.querySelectorAll('[data-read]'), n=>n.dataset.read);
    if (rendered.join('|') !== ids.join('|')) throw Error('Reading order mismatch ' + base);
    return article;
  }
  // r003 lesson views retain the original 1280 x 720 coordinate system.
  function slide(key) {
    const view = lesson.views[key];
    const section = node('article','lesson');
    const figure = node('figure','figure');
    figure.innerHTML = view.art;
    figure.setAttribute('aria-hidden','true');
    section.append(node('div','mast','Industrial AI Governance     Lesson 3   /   Chapter '+view.chapter));
    for (const item of view.items) {
      const label = item.role === 'Figure label', title = item.role === 'H2';
      const el = node(title ? 'h1':'p', title ? 'heading' : label ? 'figure-label' : 'paragraph');
      const [x,y,w,h] = item.box;
      el.dataset.read = item.id;
      el.id = item.id;
      coords(el,[x*12.8-(label?704:0),y*7.2-(label?194:0),w*12.8,h*7.2]);
      el.style.textAlign = item.align;
      if (title) {
        const {phrase,color,start_em,end_em} = view.highlight;
        const pos = item.text.indexOf(phrase);
        el.append(item.text.slice(0,pos),node('mark','',phrase),item.text.slice(pos+phrase.length));
        el.style.setProperty('--accent',color);
        el.style.setProperty('--start',start_em+'em');
        el.style.setProperty('--end',end_em+'em');
      } else if (item.lines) {
        const words = item.text.split(' ');
        wrapped(el,item.lines.map(n=>words.splice(0,n).join(' ')));
      } else el.textContent = item.text;
      (label ? figure : section).append(el);
    }
    section.append(figure,node('div','reference',view.ref));
    return section;
  }
  function mount(host,key,missing = () => {}) {
    if (!canShow(key)) { host.replaceChildren(); throw Error('Unknown or incomplete view'); }
    const base = key.split('|')[0], isDemo = !!data.views[key];
    const page = isDemo ? draw(base,data.views[key]) : slide(key);
    const size = isDemo ? [1440,900] : [1280,720];
    const total = isDemo ? Art.duration(base) : 0;
    host.classList.toggle('deck',!isDemo);
    host.dataset.key = key;
    for (const image of page.querySelectorAll('image')) {
      const markError = () => {
        image.style.visibility = 'hidden';
        image.parentNode?.querySelector('.substitute')?.classList.remove('substitute');
        missing(image.getAttribute('href') || image.getAttribute('xlink:href'));
      };
      image.addEventListener('error',markError,{once:true});
    }
    host.replaceChildren(page);
    function fit() {
      if (host.classList.contains('preview') || host.classList.contains('reference-size')) {
        page.style.setProperty('--scale', String(host.clientWidth / size[0]));
      }
      if (!isDemo) {
        const figure = page.querySelector('.figure');
        page.style.setProperty('--figure-scale',Math.min(1,host.clientWidth*.9/512));
        if (figure.clientWidth === 0) page.style.removeProperty('--figure-scale');
      }
    }
    fit();
    const paint = elapsed => {
      if (total) Art.paint(page,base,Math.min(total,elapsed));
    };
    paint(total);
    return {key, page, fit, total, paint};
  }
  function audience(host) {
    let current;
    function fit() {
      const deck = host.classList.contains('deck');
      const width = deck ? 1280 : 1440, h = deck ? 720 : 900;
      const full = deck ? innerWidth >= 1000 : innerWidth >= width && innerHeight >= h;
      host.classList.toggle('reference-size',full);
      if (full) host.style.width = Math.min(document.documentElement.clientWidth, innerHeight*width/h) + 'px';
      else host.style.removeProperty('width');
      current?.fit();
    }
    addEventListener('resize',fit);
    return (key,missing) => {
      host.classList.toggle('deck',key.startsWith('SLD-'));
      fit();
      current = mount(host,key,missing);
      fit();
      scrollTo(0,0);
      return current;
    };
  }
  return {valid, deckOK, checked, canShow, publicText, mount, audience};
})();
