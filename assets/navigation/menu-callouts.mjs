// Enhance the existing menu without replacing its routes, data or notification controls.
const menu=document.getElementById('menuOverlay');
const profileToggle=document.getElementById('profileSummaryToggle');
profileToggle.addEventListener('click',()=>{
  const open=profileToggle.getAttribute('aria-expanded')!=='true';
  profileToggle.setAttribute('aria-expanded',String(open));
  document.getElementById('profileDetails').hidden=!open;
});

// Reuse the full ratings dialog and existing guide links in a separate help group.
const ratings=document.getElementById('menuRatings');
const guides=document.getElementById('guidesToggle').closest('.menuDisclosure');
const help=document.createElement('section');help.className='menuHelp';help.setAttribute('aria-labelledby','menuHelpHeading');
const title=document.createElement('h3');title.className='menuEyebrow';title.id='menuHelpHeading';title.textContent='Help & information';
const list=document.createElement('div');list.className='menuList';
const ratingRow=document.createElement('div');ratingRow.className='menuDisclosure';ratingRow.append(ratings);
list.append(ratingRow,guides);help.append(title,list);
const content=menu.querySelector('.menuContentGrid');
const places=document.createElement('div');places.className='menuPlaces';
const preferences=document.createElement('div');preferences.className='menuPreferences';
places.append(menu.querySelector('.profileDestination'),menu.querySelector('.menuExplore'));
preferences.append(menu.querySelector('[aria-labelledby=menuSettingsHeading]'),help);
content.append(places,preferences);
const accentNames={green:'Seafoam',blue:'Sky Blue',purple:'Lavender',amber:'Amber'};
menu.querySelectorAll('[data-member-palette]').forEach(button=>{
  const name=accentNames[button.dataset.memberPalette]||button.textContent.trim();
  button.dataset.colorName=name;button.setAttribute('aria-label',name+' accent');
});
const palettePanel=menu.querySelector('#cyrusPalette'),accentHeading=palettePanel.querySelector('.appearanceLabel');
const accentName=document.createElement('span');accentName.className='menuAccentName';accentName.setAttribute('aria-live','polite');
const accentLabel=document.createElement('span');accentLabel.textContent=accentHeading.textContent.trim();
accentHeading.replaceChildren(accentLabel,accentName);
function syncAccentName(){accentName.textContent=palettePanel.querySelector('.memberPaletteSet.show .cyrusPaletteBtn.on')?.dataset.colorName||'';}
new MutationObserver(syncAccentName).observe(palettePanel,{attributes:true,attributeFilter:['class'],subtree:true});syncAccentName();

// Reuse the real entrances inside the same rounded disclosures as Settings.
// The summary reveals the entrance; its original button/link keeps navigation.
const exploreList=menu.querySelector('.menuDestinations');
exploreList.classList.add('menuList','exploreList');
function exploreDisclosure(id,label,hint,icon,panel){
  const disclosure=document.createElement('details');disclosure.className='menuDisclosure exploreDisclosure';disclosure.id=id;
  const summary=document.createElement('summary');summary.className='menuItem exploreToggle';summary.id=id+'Toggle';
  summary.innerHTML='<span class="menuIcon" data-menu-preview-icon="'+icon+'" aria-hidden="true"></span><span class="menuCopy"><b>'+label+'</b></span><small class="exploreAction">'+hint+'</small><span class="menuArrow" aria-hidden="true">⌄</span>';
  const reveal=document.createElement('div');reveal.className='exploreReveal';reveal.append(panel);
  disclosure.append(summary,reveal);return disclosure;
}
const exploreLab=exploreDisclosure('exploreLab','The Lab','Enter','lab',menu.querySelector('.labDestination'));
const exploreArcade=exploreDisclosure('exploreArcade','Rat Arcade','Enter arcade','arcade',menu.querySelector('.arcadeEntrance'));
exploreList.append(exploreLab,exploreArcade);

// Small, inert examples reuse the app's own navigation artwork. The whole preview is the setting button.
const previewIcons={lab:'#labDockBtn svg',blaze:'#blazeFab svg',arcade:'#arcadeDockBtn svg',add:'#addStrainBtn svg',menu:'#menuBtn svg',profile:'.profilePortrait img'};
menu.querySelectorAll('[data-menu-preview-icon]').forEach(target=>{
  const source=document.querySelector(previewIcons[target.dataset.menuPreviewIcon]);
  if(source){const icon=source.cloneNode(true);icon.removeAttribute('id');icon.setAttribute('aria-hidden','true');target.replaceChildren(icon);}
});
const labInterior=menu.querySelector('.labAirlockInterior');
labInterior.classList.add('labScene');
labInterior.innerHTML='<span class="labSceneLight"></span><span class="labSceneWindow"></span><span class="labSceneCabinet"></span><span class="labSceneBench"></span><span class="labScenePlant"></span><span class="labSceneGlass"></span><span class="labSceneDrawers"></span>';
const labPlant=document.querySelector('#addStrainBtn .floatingLeaf'),labGlass=menu.querySelector('.menuBrandIcon svg');
if(labPlant)labInterior.querySelector('.labScenePlant').append(labPlant.cloneNode(true));
if(labGlass)labInterior.querySelector('.labSceneGlass').append(labGlass.cloneNode(true));

// Reorganize the existing, complete guidance; keep every effect definition and explanation.
const ratingsSheet=document.querySelector('#infoOverlay .infoSheet');
ratingsSheet.setAttribute('role','dialog');ratingsSheet.setAttribute('aria-modal','true');
const ratingsTitle=ratingsSheet.querySelector('.infoHead h2');ratingsTitle.id='ratingsGuideTitle';
ratingsSheet.setAttribute('aria-labelledby',ratingsTitle.id);
document.getElementById('infoClose').setAttribute('aria-label','Close ratings guide');
const blocks=[...ratingsSheet.querySelectorAll(':scope>.infoBlock')];
const guide=document.createElement('main');guide.className='ratingsGuide';
const introduction=document.createElement('p');introduction.className='ratingsIntro';introduction.textContent='Choose a topic to see how SLR uses it.';guide.append(introduction);
const examples={
  overall:'<div class="ratingIllustration ratingStars" role="img" aria-label="Example: four out of five stars"><span aria-hidden="true">★★★★☆</span><strong>4 / 5</strong><small>Example overall rating</small></div>',
  effects:'<div class="ratingIllustration ratingIntensity"><span><b aria-hidden="true">●</b>Noticeable</span><span><b aria-hidden="true">●●</b>Strong</span></div>',
  side:'<div class="ratingIllustration ratingIntensity side"><span><b aria-hidden="true">●</b>Noticeable</span><span><b aria-hidden="true">●●</b>Strong</span></div>',
  results:'<div class="ratingIllustration ratingBars" role="img" aria-label="Example lab result: Focused has a longer green bar; Sleepy has a shorter red bar"><small>Example lab result</small><span><b>🎯 Focused</b><i><em style="width:82%"></em></i></span><span class="side"><b>😴 Sleepy</b><i><em style="width:38%"></em></i></span></div>'
};
const topics=[
  [0,'⭐','Overall experience','Stars and personal averages','overall'],
  [1,'✨','Effects','What you felt, and how strongly','effects'],
  [2,'⚠️','Side effects','The less enjoyable reactions','side'],
  [5,'🧪','Lab results','Reading the patterns in your sessions','results']
];
for(const [index,emoji,label,description,key] of topics){
  const block=blocks[index],topic=document.createElement('details');topic.className='ratingTopic';topic.name='slr-rating-topics';
  const summary=document.createElement('summary');summary.innerHTML='<span class="ratingTopicIcon" aria-hidden="true">'+emoji+'</span><span><b>'+label+'</b><small>'+description+'</small></span><i aria-hidden="true">⌄</i>';
  const body=document.createElement('div');body.className='ratingTopicBody';body.innerHTML=examples[key];
  block.querySelector('h3').remove();body.append(...block.childNodes);
  if(key==='overall')for(const extra of [blocks[4],blocks[3]]){extra.className='ratingSupplement';body.append(extra);}
  topic.append(summary,body);guide.append(topic);block.remove();
  topic.addEventListener('toggle',()=>{if(topic.open)guide.querySelectorAll('.ratingTopic').forEach(other=>{if(other!==topic)other.open=false;});});
}
ratingsSheet.querySelector('.infoVersion').before(guide);
ratingsSheet.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const controls=[...ratingsSheet.querySelectorAll('button,summary,a[href],input,select')].filter(node=>!node.disabled&&node.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
});

const systemTheme=matchMedia('(prefers-color-scheme: light)');
systemTheme.addEventListener('change',()=>{if(window.appearancePreference('mode')==='auto')window.applyAppearance();});

// A bounded attract animation. No background loop, API request, or game state change.
const entry=menu.querySelector('.arcadeEntrance'),screen=entry.querySelector('.arcadeScreen');
const canvas=document.createElement('canvas');canvas.width=640;canvas.height=150;canvas.setAttribute('aria-hidden','true');screen.prepend(canvas);
const context=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,timer=0;
function paint(progress=0){
  if(!context)return;const w=canvas.width,h=canvas.height;
  context.fillStyle='#0b0810';context.fillRect(0,0,w,h);
  const glow=context.createRadialGradient(w/2,h/2,5,w/2,h/2,w/2);glow.addColorStop(0,'#52326a');glow.addColorStop(1,'#0b0810');context.fillStyle=glow;context.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){const x=((i*137+23+progress*28*(i%2?1:-1))%w+w)%w;const y=(i*41+17)%h;context.fillStyle=i%4?'#a77ac15c':'#d0a6ff99';const size=i%4?2:4;context.fillRect(Math.round(x/2)*2,y,size,size);}
}
function stop(){cancelAnimationFrame(frame);clearTimeout(timer);entry.classList.remove('menuArcadeMotion');}
function animate(){
  stop();if(reduced.matches||!context)return;
  entry.classList.add('menuArcadeMotion');const start=performance.now();
  const tick=now=>{const progress=Math.min((now-start)/750,1);paint(progress);if(progress<1&&!document.hidden)frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);timer=setTimeout(()=>entry.classList.remove('menuArcadeMotion'),800);
}
entry.addEventListener('pointerenter',animate);entry.addEventListener('focus',animate);
for(const disclosure of [exploreLab,exploreArcade])disclosure.addEventListener('toggle',()=>{
  if(disclosure.open){
    for(const other of [exploreLab,exploreArcade])if(other!==disclosure)other.open=false;
    if(disclosure===exploreArcade&&menu.classList.contains('show'))animate();
  }else if(disclosure===exploreArcade)stop();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
new MutationObserver(()=>{if(!menu.classList.contains('show'))stop();}).observe(menu,{attributes:true,attributeFilter:['class']});
paint();
