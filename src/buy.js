// Original side profiles, shared between the wheel, the inspection pane and the loadout.
const armory=(()=>{
 const ids=[0,1,2,3,6], name=id=>id===6?'Full armor':guns[id].name;
 const cost=id=>id===6?650:guns[id].cost, owned=id=>id===6?P.armor===100:P.inv[0]?.id===id;
 const cash=n=>'$'+n.toLocaleString('en-US');
 const plate='#37424a',rim='#8a989f',deep='#171f26',dark='#0b1217',light='#cad4d5',tan='#bb7139',gold='#ffbe36';
 const shape=(d,c=plate)=>'<path fill="'+c+'" d="'+d+'"/>';
 const slots=(x,y,n,dx,w,h,c=deep)=>Array.from({length:n},(_,i)=>shape('M'+(x+dx*i)+' '+y+'h'+w+'v'+h+'h-'+w+'z',c)).join('');
 const grip=shape('M137 67h37l-7 12-10 1-10 35-24-3 13-31-5-5Z',deep)+shape('M138 80h15l-10 30h-14Z','#474f51')+
  shape('M161 71h34v19h-36v-3h32V75h-17l-2 8-4-3v-6h-7Z',deep);
 const rail=shape('M127 41h119v9H127Z',deep)+slots(128,38,23,5,3,4,rim);
 const receiver=shape('M115 52l15-8h106l4 29-47 3-13-5h-61Z')+shape('M119 55l12-9h97v6H133l-4 3Z',rim)+
  shape('M124 65h107v9h-43l-11-4h-53Z',deep)+shape('M162 55h48v6h-48zM135 60h18v2h-18z',dark)+shape('M167 56h20v3h-20Z',rim)+slots(218,53,2,5,3,8,gold);
 const stock=shape('M24 48h110v15H95l-54 29H22Z',deep)+shape('M24 49h72v10L28 83Z')+
  shape('M35 43h64l7 8H31Z',rim)+shape('M18 46h9v48h-9ZM109 47h10v19h-10Z',dark)+shape('M38 63h27L38 75Z',deep);
 const muzzle=shape('M295 54h85v7h-85Z',deep)+shape('M312 54h60v2h-60Z',rim)+shape('M366 51h26v13h-26Z')+slots(376,52,3,5,2,10,dark);
 const art=[
  grip+muzzle+shape('M9 49h110v19L76 70 12 96Z',tan)+shape('M9 49h94l11 4H16Z','#e9a665')+
  shape('M11 86l61-24 43 1v7H76L10 98Z','#6e3d2d')+shape('M6 47h9v51H6ZM98 48h23v22H98Z',deep)+
  shape('M192 70l34-3q0 31 27 53l-24 15Q197 116 192 70Z',deep)+shape('M198 74l20-2q3 31 26 47l-14 10q-27-22-32-55Z')+
  shape('M202 77l4-1q4 29 29 48l-4 2q-23-18-29-49ZM213 76h3q5 25 24 42l-2 3q-22-19-25-45Z',deep)+
  shape('M224 41h71l14 10h26v6h-39l-8-7h-64ZM330 55l12-29h6v42h-12v-9Z',deep)+
  shape('M219 47h80l11 11-5 12h-76Z',tan)+shape('M223 48h71l6 5h-77Z','#ecaa74')+
  shape('M230 57h82v3h-82ZM234 67h73v4h-73ZM303 48h8v22h-8Z',deep)+slots(248,53,5,9,5,4)+receiver+
  shape('M116 50l19-11h76v6h-77l-13 9ZM204 44l20-11h11v11Z',rim),
  stock+grip+rail+shape('M191 66h29l-8 65h-25Z',deep)+shape('M196 78h19l-5 40h-18Z')+shape('M189 119h24v5h-24Z',gold)+
  shape('M223 45h76v24h-76Z','#6e8380')+shape('M240 46h56v4h-56Z',light)+slots(243,52,7,7,4,8)+shape('M236 65h66v9h-66Z',dark)+
  shape('M294 47h13v20h-13ZM305 49h62v16h-62Z',deep)+shape('M310 51h55v3h-55Z',rim)+slots(318,50,7,6,2,15,dark)+
  receiver+shape('M145 37V19h28l12 18h-9l-7-13h-17v13ZM280 48V28h6l7 20Z',plate)+shape('M136 33h47v7h-47Z',deep),
  muzzle+stock+grip+shape('M190 62h30v38h-30Z',deep)+shape('M194 73h20v21h-20Z')+
  shape('M217 50h99v19h-99Z','#736d59')+shape('M223 52h92v4h-92Z','#d5c6a2')+slots(243,58,10,7,5,5)+
  receiver+rail+shape('M112 14h42l17 5h48l24-9h29v26h-32l-21-8h-60l-5 4h-42Z',deep)+
  shape('M113 15h43v4h-43ZM243 12h27v5h-27Z',rim)+shape('M166 16h10v24h-10ZM208 16h10v24h-10ZM182 8h17v21h-17Z')+
  slots(118,13,7,4,2,20,dark)+shape('M266 10h4v26h-4Z',gold)+shape('M276 64l-12 51h-7l14-51h6l23 51h-7Z',deep),
  grip+muzzle+shape('M6 52h131v19l-42 3-80 37H6Z',deep)+shape('M16 56h98v9H89l-73 34Z')+
  shape('M129 45h253v9H129zM233 60h132v9H233zM324 48v22h8V48Z',deep)+shape('M225 45h155v3H225Z',rim)+
  shape('M135 47h101v27H125V53Z','#8b908d')+shape('M137 48h95v5h-95ZM128 67h105v7H128Z',plate)+shape('M172 51h50v10h-50Z',deep)+
  shape('M231 55h80v21h-80Z',tan)+slots(239,57,9,8,4,16,'#6b3923')+shape('M371 45v-6h7v6Z',gold),
  shape('M90 26h208v35h-87v18h-50l-18 53H85l26-70H90ZM167 65v9h37v-9Z')+shape('M90 28h204v17H90Z',rim)+slots(106,29,7,5,3,14)+shape('M122 70h35l-18 54h-37Z',deep),
  shape('M26 56h133V45h12v55h-12V86H26Z',deep)+shape('M171 57h219l-45 27H171Z',rim)+shape('M171 76h176l43-19-45 27H171Z',light)+slots(40,56,9,12,5,30),
  shape('M157 8h24q19 25 38 0h25l-1 39 20 23-9 62H146l-9-62 20-23Z',deep)+shape('M166 14h10l24 21 23-21h11v44l17 20-6 47h-90l-6-47 17-20Z','#637275')+
  shape('M174 47h52v38h-52ZM150 92h102v26H150Z')+slots(155,93,6,16,12,26,deep)+shape('M185 61h31v6h-31Z',gold)
 ];
 function profile(id,kind){
  return '<svg class="profile '+kind+'" aria-hidden="true" viewBox="0 0 400 140"><g>'+art[id]+'</g></svg>'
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
    '<g transform="translate('+x+' '+y+')"><g class="sil" transform="translate(-60 -51) scale(.3)">'+art[id]+'</g>'+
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
   return '<div><small>'+label+'</small>'+(w?profile(id,'sil')+'<b>'+(i===3?'Vest':name(id))+'</b><span>'+(i===3?P.armor+'%':i===2?'':w.rounds+' / '+w.reserve)+'</span>':'<span>Empty</span>')+'</div>'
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
