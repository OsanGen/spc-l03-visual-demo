'use strict';
// Scene coordinates are in reference pixels. The smaller viewBoxes also serve as
// individual figures in the reflowed layout. No diagram contains rasterized text.
const Art = (() => {
  const {vectors, images, timing:T} = FLEET.value;
  const ink = '#20242B', muted = '#525D6B', sky = '#DCEFFD', mint = '#D4F3E5', pink = '#F8DCE8';
  const box = (x,y,w,h,r,fill,stroke=muted,extra='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" ${extra}/>`;
  const line = (d,extra='',stroke=ink,width=4) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const tip = (x,y) => `<path d="M${x} ${y}l-17 -9v18z" fill="${ink}"/>`;
  const dashed = 'stroke-dasharray="9 10"';
  const endpoint = (x,y) => `<circle cx="${x}" cy="${y}" r="9" fill="white" stroke="${muted}" stroke-width="3"/>`;
  const ground = (cx,cy,w) => `<ellipse cx="${cx}" cy="${cy}" rx="${w/2}" ry="${w*.075}" fill="#20242b" opacity=".085"/>`;
  function vector(id,x,y,w) {
    return vectors[id].replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
  }
  function equipment(id,cx,cy,w) {
    const x = cx-w/2, y=cy-w/2;
    return `<g data-equipment="${id}">${ground(cx, cy+w*.378, w*.74)}
      <g class="substitute">${vector(id,x,y,w)}</g>
      <image href="${images[id]}" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/></g>`;
  }
  const camera = (...a) => equipment('A001', ...a);
  const server = (...a) => equipment('A002', ...a);
  const robot = (...a) => equipment('A003', ...a);
  const packet = (name,x,y,w=56) => `<g data-packet="${name}">${vector('A004',x-w/2,y-w/2,w)}</g>`;
  const parcel = (x,y,w) => vector('A005',x-w/2,y-w/2,w);
  const pause = (cx,cy,h) => box(cx-30,cy-h/2,18,h,3,ink,ink) + box(cx+12,cy-h/2,18,h,3,ink,ink);
  const part = (rect, art, ids=[], kind='') => ({rect,art,ids,kind});
  function sites() {
    return ['north','central','south'].map((id,i) => {
      const cx = 688 + i*276;
      return part([cx-120,211,240,208],
        `<path d="M${cx-99} 351l100 -36 98 36 -100 38z" stroke="#525D6B" stroke-opacity=".38" stroke-width="2" fill="#ffffff" fill-opacity=".57"/>
         ${robot(cx,306,184)}`, [id],'site ' + id);
    });
  }
  function placement(option) {
    const zone = (x,y,w,h) => box(x,y,w,h,18,'#f6f8fa',muted);
    const open = (d,x,y) => line(d,dashed,muted,3)+endpoint(x,y);
    switch (option) {
      case 'unselected':
        return [part([560,255,824,280], camera(690,380,209) + server(969,380,202) +
          robot(1252,379,210), ['options'],'alternatives')];
      case 'A':
        return [part([560,264,824,392],
          zone(572,275,510,365) + line('M1082 276V640','',ink,6) +
          camera(686,410,184) + server(1252,410,180) +
          line('M775 404H1060') + line('M1061 371V437','',ink,7) +
          open('M690 500V572H1008',1008,572) + packet('raw',1027,404),
          ['input','boundary','compute'],'path raw')];
      case 'B':
        return [part([560,250,824,414],
          zone(568,262,804,386) + camera(684,391,186) + server(1256,391,185) +
          line('M784 391H1151',dashed) + tip(1159,391) +
          line('M784 391H1151','data-trace="" pathLength="1" stroke-dasharray="1"',muted,5) +
          open('M1250 482V575H1015',1015,575) + packet('raw',1118,391),
          ['sensor','link','compute'],'path wireless')];
      case 'C':
        return [part([560,270,824,396],
          zone(580,281,780,369) + camera(709,425,182) + robot(1158,420,264) +
          line('M805 422H1031') + tip(1039,422) +
          line('M805 422H1031','data-trace="" pathLength="1" stroke-dasharray="1"',muted,5) +
          open('M1158 548V599H932',932,599) + packet('raw',995,422),
          ['input','compute'],'path onboard')];
      case 'D':
        return [part([560,232,824,410],
          box(600,268,430,302,20,'#F6F8FA',muted,dashed) +
          `<g data-hold="" opacity=".45">${parcel(766,415,224)}</g>` + pause(950,415,94) +
          robot(1213,412,230), [],'hold')];
    }
  }
  function paths(lost) {
    const broken = line('M750 334H928',dashed)+line('M1012 334H1160',dashed,muted,3) +
      vector('A007',930,294,80);
    const intact = line('M750 334H1150',dashed) + tip(1161,334);
    const b = camera(661,332,151) + server(1244,332,162) +
      `<g data-intact="" opacity="${lost ? 0 : 1}">${intact}</g>
       <g data-break="" opacity="${lost ? 1 : 0}">${broken}</g>` + packet('b',912,334,52);
    const c = camera(661,558,151) + robot(1165,552,215) +
      line('M750 558H1031')+tip(1040,558)+packet('c',980,558,52);
    const boundary = box(570,651,96,86,12,'white','none','data-gate=""')+vector('A006',571,648,94);
    return [part([560,213,824,200],b,['b'],'lane lane-b'),
      part([560,457,824,193],c,['c'],'lane lane-c'),
      part([562,643,110,101],boundary,['boundary'],'gate')];
  }
  function group(kind) {
    if (kind === 'basis_required') return [part([560,171,824,480],
      parcel(972,285,168) + line('M972 366V421',dashed,muted,3) +
      box(581,425,780,215,20,'white',muted,dashed)+camera(710,522,167) + server(971,522,166)+robot(1228,522,180),[],'choice')];
    const colors = [sky,pink];
    const pattern = i => `<pattern patternUnits="userSpaceOnUse" id="h${i}" width="14" height="14" patternTransform="rotate(${i ? 0 : 42})">
      <path d="M0 0H14" stroke="${muted}" stroke-opacity=".32" stroke-width="3"/></pattern>`;
    function variant(x,w,i) {
      const shape = (fill,stroke,extra='') => box(x,425,w,205,i?102:17,fill,stroke,extra);
      return pattern(i)+shape(colors[i],muted,dashed)+shape(`url(#h${i})`,'none')+robot(x+w/2,520,183);
    }
    const groups = {
      none: line('M916 399H1028','',ink,6) + box(665,425,614,205,16,'white',muted,dashed),
      limited: line('M972 385V418',dashed,muted,3) + variant(751,442,0),
      wider: line('M972 385H768V418M972 385H1176V418',dashed,muted,3) + variant(592,352,0)+variant(1000,352,1)
    };
    return [part([560,218,824,448],parcel(972,292,157)+line('M972 360V385',dashed,muted,3)+
      `<g data-groups="">${groups[kind]}</g>`,['scope'],'rollout')];
  }
  function summary(isStatic) {
    const rules = [309,402,495].map(y => box(971,y-18,36,36,6,'white') +
      line(`M1036 ${y}h225`,'data-rule="" pathLength="1" stroke-dasharray="1"',muted,3)).join('');
    return [part([560,235,824,471],
      parcel(712,401,204) + line('M797 402H908',dashed,muted,3) + endpoint(916,402) +
      box(946,248,364,317,20,'#F6F8FA') + rules + vector('A006',1220,581,114),
      isStatic ? [] : ['question'],'summary')];
  }
  function parts(base) {
    const [id, variant] = base.split('.');
    if (id.endsWith('S01')) return sites();
    if (id.endsWith('S02')) return placement(variant);
    if (variant === 'return') return summary(id.endsWith('FALLBACK'));
    if (id.endsWith('S04')) return group(variant);
    return paths(['lost','after'].includes(variant));
  }
  function beats(base) {
    if (base.includes('FALLBACK')) return ['B11'];
    return {overview:['B01'], A:['B02'], B:['B03'], C:['B03'], D:['B04'],
      connected:['B08'], lost:['B05','B06','B07'], none:['B09'], limited:['B09'], wider:['B09'],
      return:['B10']}[base.split('.')[1]] || [];
  }
  const duration = base => beats(base).reduce((total,id) => total+T[id],0);
  const ease = t => t<=0 ? 0 : t>=1 ? 1 : t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  // A frame is a pure function of presentation time. Interruptions discard the old frame.
  function paint(root,base,time) {
    const ids = beats(base);
    const first = ids[0];
    if (!first || !T[first]) return;
    const t = ease(time/T[first]);
    const put = (sel,attr,v) => root.querySelector(sel).setAttribute(attr,v);
    const move = (id,x) => put(`[data-packet="${id}"]`,'transform',`translate(${x} 0)`);
    switch (first) {
      case 'B01':
        root.querySelectorAll('.site').forEach((el,i) => {
          const pulse = Math.sin(Math.PI * ease(time*3/T.B01-i));
          el.style.boxShadow = `inset 0 0 0 ${pulse*4}px #525d6b`;
        });
        break;
      case 'B02': move('raw',-219*(1-t)); break;
      case 'B03':
        put('[data-trace]','stroke-dashoffset',1-t);
        put('[data-trace]','opacity',Math.sin(Math.PI*t));
        move('raw',(base.endsWith('.B') ? -308 : -166)*(1-t));
        break;
      case 'B04': put('[data-hold]','opacity',1-.55*t); break;
      case 'B05':
      case 'B08': {
        const cut = first === 'B05' ? t : 1-t;
        const progress = first === 'B05' ? ease((time-T.B05)/T.B06) : 1-t;
        put('[data-intact]','opacity',1-cut);
        put('[data-break]','opacity',cut);
        move('b',-106*(1-progress));
        move('c',-144*(1-progress));
        const glow = first === 'B05' ? Math.sin(Math.PI*ease((time-T.B05-T.B06)/T.B07)) : 0;
        put('[data-gate]','stroke',`rgba(32,36,43,${glow})`);
        break;
      }
      case 'B09':
        put('[data-groups]','opacity',.28+.72*t);
        break;
      case 'B10': root.querySelectorAll('[data-rule]').forEach(r=>r.setAttribute('stroke-dashoffset',1-t)); break;
    }
  }
  return {parts, duration, paint};
})();
