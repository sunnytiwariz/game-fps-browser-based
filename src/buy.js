// Original side profiles, shared between the wheel, the inspection pane and the loadout.
const armory=(()=>{
 const ids=[0,1,2,3,6], name=id=>id===6?'Full armor':guns[id].name;
 const cost=id=>id===6?650:guns[id].cost, owned=id=>id===6?P.armor===100:P.inv[0]?.id===id;
 const cash=n=>'$'+n.toLocaleString('en-US');
 // Original shaded profiles. Each instance owns its SVG paint servers so
 // changing the inspected weapon cannot recolor the wheel or loadout.
 const shape=(d,c)=>'<path fill="'+c+'" d="'+d+'"/>';
 const line=(d,c='#d0d6d5',width=.8)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const ink='#101419',deep='#222830',edge='#a6b2b8',silver='#dbe2e1',bevel='#535f69',amber='#db8846';
 const paint=key=>'url(#arm-'+key+')';
 const steel=paint('steel'),alloy=paint('alloy'),wood=paint('wood'),grip=paint('grip'),olive=paint('olive'),blade=paint('blade');
 const materials={
  steel:['9caaae','596570','2e3740','414c55','292e34','161a1f','42494d'],
  alloy:['bec5c6','65717b','333e49','252f39','1a2026','303842','11151a'],
  wood:['6d321d','d78444','b45321','973815','ba5a22','783017','4c2418'],
  grip:['5b656f','323a40','454c52','2b333b','22272b','11151a'],
  olive:['aeb78c','878f5e','737949','5a613c','424834','303829'],
  blade:['8796a3','b9c5d0','667787','c6d1dc','e7eeef','939fa5']
 };
 const materialKeys=Object.keys(materials).map(paint);
 const gradients=Object.entries(materials).map(([name,colors])=>
  '<linearGradient id="arm-'+name+'" x1="0" x2="0" y1="0" y2="1">'+
   colors.map((col,i)=>'<stop offset="'+(i/(colors.length-1)).toFixed(3)+'" stop-color="#'+col+'"/>').join('')+
  '</linearGradient>');
 const pin=(x,y,r=2)=>circle(x,y,r+.45,ink)+circle(x,y-.3,r,alloy)+circle(x,y,r*.48,deep);
 const vents=(x,y,n,gap,w,h)=>repeat(n,i=>'<rect x="'+(x+i*gap)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+w*.33+'" fill="'+ink+'" stroke="#7b858d" stroke-width=".6"/>');
 const bracket=(x,y,w,h)=>shape('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',steel)+line('M'+x+' '+y+'v'+h,edge,.7);
 const trigger=(x,y,w)=>'<g transform="translate('+x+' '+y+')">'+
  line('M0 0v9q0 6 6 6h'+(w-12)+'q6 0 6-6V0',deep,3.5)+
  line('M1 4v6q0 4 6 4h'+(w-14)+'q5 0 5-4V3',edge,.9)+
  shape('M10 0h6q-8 6-2 12Q5 9 10 0Z',alloy)+'</g>';
 const ak=(
  // Walnut stock with laminated grain and an inset sling swivel.
  shape('M7 43L111 42L124 48V68L93 65Q79 64 66 71L10 98L6 94Z',wood)+
  shape('M7 75Q18 66 51 59T100 53Q66 54 44 69L9 90Z','#79371f')+
  line('M11 46Q64 43 96 46L111 45M12 48Q43 45 62 47T106 47M12 70Q35 61 72 55M10 89Q57 64 64 63M13 93L73 65',amber,1.4)+
  line('M13 52Q47 47 72 50T112 50M10 55C41 49 49 54 69 52S96 56 105 53M13 68Q38 57 81 53M12 97L69 69Q84 60 101 64M13 83L45 68Q62 57 89 56M13 80L59 60','#682d1a',1.1)+
  line('M12 44L101 43M16 95L58 75','#f6bf76')+
  shape('M5 42H11L13 98H6Z',alloy)+line('M6 44L7 96',edge)+
  line('M43 81q3 10 11 5l3-3-3-7',bevel,2)+line('M46 86q4 4 9-1',silver)+
  shape('M38 79l17-8 3 5-17 8Z',steel)+pin(49,77,1.45)+
  // Bakelite grip, swept magazine and stamped reinforcement ribs.
  trigger(146,73,32)+
  shape('M131 69L155 71Q151 76 149 84L141 112L144 117L122 113L121 110Q132 87 132 79L127 75Z',wood)+
  shape('M134 78L146 80L137 110L125 108Z','#652d20')+
  repeat(9,i=>line('M'+(135-i)+' '+(82+3*i)+'l8 1','#a75b39',.85))+pin(136,95,1.7)+
  shape('M123 108L144 112L144 117L121 113Z',deep)+
  shape('M179 68Q183 105 210 136L248 116Q224 97 220 67Z',steel)+
  shape('M184 71Q190 106 212 131L241 115Q221 95 217 69Z',alloy)+
  repeat(4,i=>{
   const d='M'+(186+i*8)+' 75Q'+(192+i*8)+' '+(106-i*2)+' '+(211+i*7)+' '+(127-i*4);
   return line(d,ink,4)+line(d,'#687680',1.15)
  })+line('M181 72Q185 104 211 134L245 116',edge)+
  shape('M208 131L244 112L249 117L211 137Z',steel)+line('M210 132L244 114',edge)+
  // Barrel, iron sights and tapered fittings.
  shape('M294 49H390V60H295Z',steel)+line('M294 51H392',edge)+line('M298 64H376',bevel,2.3)+
  shape('M299 38H323L344 51H332L320 46H299Z',steel)+line('M302 39H324L343 51',edge)+
  shape('M315 36H324L340 54H326L319 46H315ZM324 55H340V66H333V60H324Z',alloy)+pin(330,52,1.6)+
  shape('M352 51L362 38V24H373V30H370V36L376 50V65H364L360 59H353Z',alloy)+
  shape('M361 48L366 38L370 48Z',ink)+line('M354 50L363 38V25H372M376 47L370 36',edge)+
  bracket(360,49,15,12)+pin(365,55,1.5)+bracket(377,48,4,13)+bracket(382,48,12,13)+
  // Fore-end with two wood sections, inset finger groove and heat slots.
  shape('M227 35H244L249 31H294L301 37V48L228 49Z',wood)+
  shape('M227 50H302V65L296 70H228Z',wood)+
  line('M241 36Q261 32 281 35T298 37M240 39Q249 36 265 38T297 39M239 54Q254 56 272 52L298 53M236 66Q249 63 283 66T297 64','#f29a51')+
  line('M249 40Q280 42 296 39M244 59Q275 64 293 58M245 67L283 68','#783114',1.1)+
  shape('M231 45H303V51H231Z',deep)+line('M232 49H302',edge,.7)+vents(244,43,3,19,13,6)+
  line('M247 60H287','#e48e4b',6)+line('M247 59H287','#5b2d1b',5)+line('M247 58H287','#391e18',2)+
  bracket(296,33,7,16)+bracket(300,48,7,20)+bracket(230,34,8,36)+
  // Receiver with rolled upper edge and small edge wear.
  shape('M109 43L134 31H207L216 42H236V73H180L176 76H151L145 72L108 64Z',alloy)+
  shape('M111 43L134 30H204L216 43L209 48H112Z',steel)+
  line('M112 44L135 31H202M123 44H200M134 34H146M162 33H183M186 34H196',edge,1.2)+
  shape('M198 35L211 31H234V45H203Z',alloy)+shape('M198 29H207L210 32L233 31V35H199Z',steel)+
  line('M199 29H206M212 32H233M114 49H229M136 70L148 73H175M187 71H225',edge)+
  shape('M112 50H228V67H129L114 63Z','#38424c')+
  shape('M134 52H224L208 57H165L138 62Z',alloy)+line('M136 52H225L210 56H179',edge,1.15)+
  shape('M199 60H221V66H199Z',ink)+line('M201 66H219',bevel)+
  bracket(107,41,7,25)+bracket(225,40,8,32)+
  pin(121,55)+pin(139,59,3.8)+pin(159,65)+pin(174,65)+pin(208,39,2.8)+pin(229,56,1.8)+
  line('M117 50L128 49M125 66L132 67M175 53H191M216 44L220 43M195 68H203M226 41H231M295 69L300 65',silver,.85)
 );
 const mp5=(
  shape('M10 36L115 34L137 44L132 66H94L21 97H12Z',grip)+
  shape('M22 40L116 39V56L100 58L23 88Z','#38424e')+line('M18 38L114 36M23 90L93 63M28 43H93',edge)+
  bracket(9,35,10,63)+bracket(110,33,9,32)+pin(32,62,4)+pin(101,48)+
  shape('M128 57H175L184 72Q166 73 164 86L155 118H123L141 80Z',grip)+
  repeat(7,i=>line('M'+(144-2*i)+' '+(87+i*4)+'h12',bevel,1.5))+trigger(168,73,38)+
  shape('M210 67H236Q237 100 252 127L227 136Q209 110 210 67Z',alloy)+
  line('M214 83Q216 110 228 132M229 84Q232 105 246 128',edge)+line('M219 80Q222 111 232 130',ink,3)+
  shape('M224 132L251 122L254 128L227 138Z',steel)+
  shape('M221 48H391V61H221Z',steel)+bracket(363,46,8,17)+bracket(376,47,15,15)+
  shape('M261 33H352L357 49H261Z',alloy)+line('M267 34H341',edge)+bracket(294,22,11,15)+
  shape('M339 44V32H355L361 62L344 66Z',steel)+circle(347,26,12,alloy)+circle(347,26,7,ink)+
  line('M347 33V23M339 20L343 16H350',silver,1.6)+pin(351,52)+
  shape('M115 33H265L268 56L245 66H239V87H206L201 76H140L125 64H115Z',steel)+
  shape('M121 50H243V62L204 63L194 76H144L124 63Z',grip)+
  shape('M129 35H267V46H128Z',alloy)+bracket(135,24,18,10)+bracket(130,31,30,5)+
  line('M121 34H260M130 48H224M139 69H185M208 83H238',edge,1.4)+pin(126,57)+pin(204,63,3)+
  shape('M152 54H244V58H152Z',ink)+shape('M156 55H201V57H156Z',edge)+
  shape('M241 43L341 41L348 66L245 72Z',grip)+
  line('M244 45L339 43M249 69L342 64M251 50L338 48',edge)+pin(335,56,3)+
  vents(258,48,7,9,5,5)+bracket(209,64,30,19)+pin(157,63,5)+line('M155 62l15 5',bevel,4)+
  line('M147 57l3 1','#ed573c',2.4)+line('M145 62h3',silver,2.5)
 );
 const awp=(
  shape('M198 55H391V63H198Z',steel)+bracket(364,51,30,16)+vents(369,53,3,8,5,11)+
  bracket(286,55,9,14)+shape('M279 77L254 113L248 111L268 76ZM282 75L316 111L323 106L292 74Z',alloy)+
  line('M276 78L253 111M288 78L318 108',edge,1.5)+pin(282,76,5)+
  shape('M99 50H223L246 66L224 84H120V65L99 59Z',steel)+bracket(131,41,26,12)+bracket(190,40,29,12)+
  shape('M107 53L117 51H223L235 64H118Z',deep)+line('M116 54H223M148 61H195',edge)+
  bracket(178,73,32,28)+shape('M180 85H208V96H180Z',deep)+
  trigger(144,81,30)+
  // Thumbhole stock, raised cheek piece and matching barrel channel.
  '<path fill-rule="evenodd" fill="'+olive+'" d="M13 51H104L129 61H286V78L209 85L175 84L145 81L138 105L119 100L113 86L15 96ZM84 72Q85 67 96 67H117L111 82H83Z"/>'+
  shape('M15 49L37 44H91L103 58H15Z',grip)+shape('M10 49H19V97H9Z',alloy)+
  line('M21 50L40 46H89M124 63H283M24 92L76 88L81 70Q82 64 95 64H114M216 81L282 77','#d6dba4',1.2)+
  line('M199 78L255 75M113 82L119 67M136 86L132 98','#333b2b',3)+
  vents(212,66,7,9,5,5)+pin(30,75,3)+pin(70,76)+pin(134,75)+pin(158,71)+pin(261,72)+
  line('M155 58L136 74',alloy,5)+circle(135,76,6,steel)+
  shape('M105 23H145L156 28H215L239 17H268V45H238L215 37H153L145 42H105Z',steel)+
  line('M107 25H144L156 30H216L239 19H265',edge,1.3)+
  bracket(109,22,8,21)+bracket(139,21,6,22)+bracket(159,26,9,19)+bracket(204,26,9,19)+bracket(259,16,9,30)+
  bracket(178,15,17,28)+circle(187,31,10,alloy)+circle(187,31,6,bevel)+circle(187,31,3,deep)+
  vents(119,24,4,5,2,15)+line('M253 18V44M121 50H153','#e9c069',1.5)+line('M268 19V44','#6da4ab',1.7)
 );
 const remington=(
  shape('M7 55L85 50L130 58V78H109L97 94L82 83L11 113H7Z',wood)+
  line('M11 57L85 52L122 59M13 69Q57 54 84 58T114 62M14 91Q48 81 82 70L109 68M19 103Q68 78 85 77',amber,1.5)+
  line('M10 64Q57 57 99 61M10 102L73 77M10 98Q53 78 107 68M13 108L81 81L94 87','#77341b',1.8)+
  bracket(6,54,8,59)+trigger(114,74,31)+
  shape('M179 44H395V54H179Z',steel)+line('M207 46H392',edge,1.3)+
  shape('M194 56H338V68H194Z',alloy)+bracket(323,52,6,17)+bracket(336,55,6,14)+
  shape('M366 45L376 38H384L386 45Z',alloy)+line('M378 39H383',amber,2.4)+
  shape('M102 55L121 43H211V75H148L140 79H107Z',steel)+
  shape('M107 61L121 54H206V72H145L132 76H108Z','#38444e')+
  shape('M143 49H199V62H148L143 58Z',ink)+bracket(148,51,39,9)+line('M149 52H182M120 45H209M151 72H209M109 73H129',edge)+pin(121,64)+pin(142,68)+
  shape('M204 53H299L305 58V71L299 76H217L205 70Z',wood)+
  repeat(13,i=>line('M'+(223+5*i)+' 55v18','#552b1b',2.5)+line('M'+(224+5*i)+' 56v16','#e09555',.8))+
  line('M208 54H298M209 60L216 61M291 72L301 69','#f4b86f',1.2)+pin(214,65)
 );
 const glock=(
  trigger(176,61,49)+shape('M96 43H301V62H222L213 68H174L154 129H86Q116 86 113 68L94 61Z',grip)+
  shape('M121 68H165L147 121H98Z','#293139')+repeat(8,j=>line('M'+(125-j*3)+' '+(76+j*6)+'h31',bevel,2))+
  shape('M91 18H297V51H91Z',steel)+shape('M92 27H294V46H92Z','#46525e')+
  line('M96 20H295M93 26H294M128 47H296M134 60H286M162 72L148 112',edge,1.8)+
  repeat(6,i=>line('M'+(109+5*i)+' 23l-6 23',deep,3))+bracket(100,13,19,6)+bracket(281,14,10,5)+
  shape('M186 23H246V36H186Z',alloy)+bracket(82,126,74,7)+pin(155,56,3)+pin(173,57)+bracket(250,59,34,4)
 );
 const knife=(
  shape('M34 57H167V91H34Z',grip)+shape('M155 39H169V108H155Z',steel)+bracket(27,55,10,36)+
  repeat(9,i=>line('M'+(51+11*i)+' 60l-7 28',ink,5))+pin(56,74,3)+pin(138,74,3)+
  shape('M169 53L283 51L379 45L335 81L300 94H169Z',blade)+
  shape('M174 59L278 56L358 50L299 76H174Z',bevel)+
  line('M173 92H299L333 79L378 46M177 55L310 51',silver,2)+
  line('M187 67H279L298 61',deep,4)+line('M184 70H277',edge,1.4)
 );
 const vest=shape('M157 8H181Q200 33 219 8H244L243 47L263 70L254 132H146L137 70L157 47Z',grip)+
  shape('M165 15H174L200 36L225 15H235V56L250 78L245 124H155L150 78L165 56Z',alloy)+
  shape('M173 46H227V84H173Z',steel)+repeat(5,i=>bracket(154+i*19,88,16,32))+line('M184 58H215','#ffbe36',4);
 const art=[ak,mp5,awp,remington,glock,knife,vest];
 function illustration(id,slot){
  const paths=art[id];
  const used=gradients.filter((_,i)=>paths.includes(materialKeys[i])).join('');
  return ('<defs>'+used+'</defs><g data-profile="'+id+'" stroke-linejoin="round" stroke-linecap="round">'+paths+'</g>').replaceAll('arm-','arm-'+slot+'-'+id+'-')
 }
 function profile(id,kind){
  return '<svg class="profile '+kind+'" aria-hidden="true" viewBox="0 0 400 140">'+illustration(id,kind)+'</svg>'
 }
 // 0 degrees points up. Outer hotkeys and labels stay upright around the wheel.
 const point=(angle,r)=>[270+r*Math.sin(angle*Math.PI/180),270-r*Math.cos(angle*Math.PI/180)].map(v=>v.toFixed(2));
 const arc=(angle,r,span)=>'M'+point(angle-span,r)+'A'+r+' '+r+' 0 0 1 '+point(angle+span,r);
 function wheel(){
  let sections=ids.map((id,i)=>{
   let a=i*72,[x,y]=point(a,i===0?163:170),[nx,ny]=point(a,242);
   let sector=arc(a,258,35.7)+'L'+point(a+35.7,73)+'A73 73 0 0 0 '+point(a-35.7,73)+'Z';
   return '<g role="button" tabindex="0" data-item="'+id+'"><path class="wedge" d="'+sector+'"/><path class="edge" d="'+arc(a,258,35.7)+'"/>'+
    '<g class="shortcut" transform="translate('+nx+' '+ny+')"><rect x="-11" y="-11" width="22" height="22" rx="3"/><text y="6">'+(i+1)+'</text></g>'+
    '<g transform="translate('+x+' '+y+')"><g class="sil" transform="translate(-60 -51) scale(.3)">'+illustration(id,'wheel')+'</g>'+
    '<text class="item" y="17">'+name(id)+'</text><text class="price" y="39"></text></g></g>'
  }).join('');
  return '<svg class="wheel" viewBox="0 0 540 540" aria-label="Buy equipment"><defs><radialGradient id="goldSlice" gradientUnits="userSpaceOnUse" cx="270" cy="270" r="265"><stop offset=".2" stop-color="#302923"/><stop offset="1" stop-color="#6d5225"/></radialGradient></defs>'+
   '<circle cx="270" cy="270" r="267" fill="none" stroke="#ffffff44" stroke-dasharray="1.3 4.292"/>'+sections+
   '<circle cx="270" cy="270" r="66" stroke="#ffc337a6" fill="#0e161c"/><circle cx="270" cy="270" r="60" stroke="#ffc33755" fill="none"/>'+
   '<path fill="#ffc337" d="M237 282l26-49h18l-26 49zm24 0 26-49h18l-26 49Z"/><text x="270" y="304" class="team">'+teams[P.team]+'</text></svg>'
 }
 function loadout(){
  return P.inv.concat([{id:6}]).map((w,i)=>{
   let id=w?.id, label=['Primary','Secondary','Melee','Armor'][i];
   return '<div'+(id===3?' class="long-name"':'')+'><small>'+label+'</small>'+(w?profile(id,'sil')+'<b>'+(i===3?'Vest':name(id))+'</b><span>'+(i===3?P.armor+'%':i===2?'':w.rounds+' / '+w.reserve)+'</span>':'<span>Empty</span>')+'</div>'
  }).join('')
 }
 function stats(id){
  if(id===6)return '<div class="vest"><small>Armor points</small><b>'+P.armor+' → 100</b><p>Refills your vest to 100 points. Armor absorbs up to 26% of incoming damage until depleted.</p></div>';
  const g=guns[id],rpm=Math.round(60/g.delay);
  return [
   ['Damage',id===3?g.damage+' × 8':g.damage,g.damage*(id===3?8:1)/152],
   ['Fire rate',rpm+' RPM',rpm/825],
   ['Magazine',g.mag+' / '+g.mag*3,g.mag/32],
   ['Move speed',g.move.toFixed(2)+' m/s',g.move/6.25],
   ['Reload time',g.reload.toFixed(2)+' s',g.reload/3]
  ].map(([label,value,ratio])=>'<div class="metric">'+label+'<span>'+value+'</span><i style="--value:'+ratio*100+'%"></i></div>').join('')
 }
 let selected=0;
 function select(id){
  selected=id;
  let have=owned(id),short=cost(id)>P.cash;
  for(let el of panel.querySelectorAll('[data-item]'))el.classList.toggle('picked',+el.dataset.item===id);
  $('buyTitle').textContent=name(id);
  $('buyTitle').classList.toggle('long-name',id===3);
  $('buyClass').textContent=id===6?'Equipment':guns[id].type;
  $('buyArt').innerHTML=profile(id,'detailed');
  $('buyStats').innerHTML=stats(id);
  $('buyNow').disabled=have||short;
  $('buyNow').textContent=have?'Equipped':short?'Need '+cash(cost(id)-P.cash)+' more':'Buy  ·  '+cash(cost(id))
 }
 function refresh(){
  $('funds').textContent=cash(P.cash);
  $('loadout').innerHTML=loadout();
  for(let el of panel.querySelectorAll('[data-item]')){
   let id=+el.dataset.item,have=owned(id),short=cost(id)>P.cash;
   let price=have?'Equipped':cash(cost(id));
   el.classList.toggle('short',!have&&short);
   el.classList.toggle('have',have);
   el.setAttribute('aria-label',name(id)+', '+price);
   el.setAttribute('aria-disabled',String(have||short));
   el.querySelector('.price').textContent=price
  }
  select(selected)
 }
 function choose(id){select(id);purchase(id)}
 function open(){
  let secs=Math.ceil(20-G.elapsed);
  selected=P.inv[0]?.id??0;
  show('buy','Armory',
   '<div class="armHead"><strong><i class="mark"></i> Armory</strong><span class="buyClock"><i></i> Buy time <b>00:'+String(secs).padStart(2,'0')+'</b></span><span>Balance <b id="funds" aria-live="polite"></b></span></div>'+
   '<div class="armBody">'+wheel()+'<section class="inspect"><div class="inspectHead"><strong id="buyTitle"></strong><small id="buyClass"></small></div><div id="buyArt"></div><div id="buyStats"></div><button id="buyNow"></button></section>'+
   '<section class="inventory"><small>Inventory</small><div id="loadout"></div></section></div>'+
   '<div class="armFoot"><span class="kb"><kbd>1–5</kbd> Quick buy <kbd>B</kbd> Close</span><span class="tap">Tap to inspect</span>'+
   '<button id="backIn">Return to match <span>→</span></button></div>',false);
  modal.classList.add('buying');
  for(let el of panel.querySelectorAll('[data-item]')){
   let id=+el.dataset.item,lastPointer='';
   el.onpointerenter=e=>{if(e.pointerType==='mouse'&&id!==selected)select(id)};
   el.onpointerdown=e=>{lastPointer=e.pointerType};
   el.onfocus=()=>select(id);
   el.onclick=e=>{
    if((e.pointerType||lastPointer)==='touch'||e.sourceCapabilities?.firesTouchEvents)select(id);
    else choose(id);
    lastPointer=''
   };
   el.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(!e.repeat)choose(id)}}
  }
  $('buyNow').onclick=()=>purchase(selected);
  $('backIn').onclick=resume;
  refresh()
 }
 return {open,refresh,shortcut:i=>choose(ids[i])}
})();
