document.documentElement.classList.add('js');
// Combine the operating system's preference and the user's explicit site setting.
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
let userReduced=false;
try{userReduced=localStorage.getItem('harshini-reduce-motion')==='yes'}catch{}
const reducedMotion=new EventTarget();
Object.defineProperty(reducedMotion,'matches',{get:()=>systemMotion.matches||userReduced});
const motionCheckbox=document.getElementById('motion-preference'),motionNote=document.getElementById('motion-note');
function applyMotionChoice(announce=true){
 document.documentElement.classList.toggle('reduce-effects',reducedMotion.matches);
 motionCheckbox.checked=reducedMotion.matches;motionCheckbox.disabled=systemMotion.matches;
 motionNote.textContent=systemMotion.matches?'Your device requests reduced motion':'Lighter effects for smoother browsing';
 if(announce)reducedMotion.dispatchEvent(new Event('change'));
}
motionCheckbox.addEventListener('change',()=>{userReduced=motionCheckbox.checked;try{localStorage.setItem('harshini-reduce-motion',userReduced?'yes':'no')}catch{}applyMotionChoice()});
systemMotion.addEventListener('change',()=>applyMotionChoice());
applyMotionChoice(false);
const perfDevice=typeof navigator!=='undefined'?navigator:{};
const lowPower=matchMedia('(max-width:820px)').matches||(typeof perfDevice.hardwareConcurrency==='number'&&perfDevice.hardwareConcurrency<=4)||(typeof perfDevice.deviceMemory==='number'&&perfDevice.deviceMemory<=4)||Boolean(perfDevice.connection&&perfDevice.connection.saveData);
if(lowPower)document.documentElement.classList.add('low-power');
let scrolling=false,scrollEndTimer=0,studioOpen=false,premiumOpen=false;
let onPassportChange=()=>{};
const scrollMotionListeners=[];
function onScrollMotion(fn){scrollMotionListeners.push(fn)}
function setScrolling(value){
 if(scrolling===value)return;scrolling=value;
 if(value)document.documentElement.classList.add('is-scrolling');else document.documentElement.classList.remove('is-scrolling');
 scrollMotionListeners.forEach(fn=>fn());
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.documentElement.classList.add('page-hidden');else document.documentElement.classList.remove('page-hidden')});
const slides=[...document.querySelectorAll('.story-slide')],slideDots=[...document.querySelectorAll('.slide-dot')];
const currentSlide=document.getElementById('current-slide'),progressFill=document.getElementById('progress-fill');
const previousSlideButton=document.getElementById('previous-slide'),nextSlideButton=document.getElementById('next-slide');
const featureFilm=document.querySelector('.feature-film');
// Keep below-fold video poster requests out of the initial loading path.
const posterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(!entry.isIntersecting)return;const video=entry.target;video.poster=video.dataset.poster;posterObserver.unobserve(video);
}),{rootMargin:'350px 0px'});
document.querySelectorAll('video[data-poster]').forEach(video=>posterObserver.observe(video));
const chapterMenu=document.getElementById('chapter-menu'),chapterMenuButton=document.getElementById('chapter-menu-button'),chapterLinks=[...document.querySelectorAll('.chapter-link')],magazineTurn=document.getElementById('magazine-turn');
let chapterMenuOpen=false,turnInProgress=false;
function setChapterMenu(open){chapterMenuOpen=open;chapterMenu.hidden=!open;chapterMenuButton.setAttribute('aria-expanded',String(open))}
chapterMenuButton.addEventListener('click',()=>setChapterMenu(!chapterMenuOpen));
document.addEventListener('click',event=>{if(chapterMenuOpen&&!chapterMenu.contains(event.target)&&!chapterMenuButton.contains(event.target))setChapterMenu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&chapterMenuOpen){setChapterMenu(false);chapterMenuButton.focus()}});

let activeSlide=0;
const visitedChapters=new Set([0]);
function updateSecretUnlock(){
 const count=visitedChapters.size,ready=count===slides.length,button=document.getElementById('secret-toggle'),status=document.getElementById('secret-status');
 button.disabled=!ready;document.getElementById('secret-progress').style.width=(count/slides.length*100)+'%';
 status.textContent=ready?'All chapters explored. Your surprise is ready.':count+' of '+slides.length+' chapters explored. Visit every chapter to unlock.';
}
const secretButton=document.getElementById('secret-toggle'),secretMessage=document.getElementById('secret-message');
secretButton.addEventListener('click',()=>{
 if(visitedChapters.size!==slides.length)return;
 const opening=secretMessage.hidden;secretMessage.hidden=!opening;secretButton.setAttribute('aria-expanded',String(opening));secretButton.textContent=opening?'Hide the surprise':'Reveal your surprise ✧';
});
updateSecretUnlock();
document.getElementById('total-slides').textContent=String(slides.length).padStart(2,'0');
function setActiveSlide(index){activeSlide=index;visitedChapters.add(index);updateSecretUnlock();onPassportChange();currentSlide.textContent=String(index+1).padStart(2,'0');progressFill.style.width=`${((index+1)/slides.length)*100}%`;previousSlideButton.disabled=index===0;nextSlideButton.disabled=index===slides.length-1;slideDots.forEach((dot,i)=>i===index?dot.setAttribute('aria-current','step'):dot.removeAttribute('aria-current'));chapterLinks.forEach((link,i)=>i===index?link.setAttribute('aria-current','page'):link.removeAttribute('aria-current'));if(index!==2&&featureFilm&&!featureFilm.paused)featureFilm.pause()}
function updateActiveSlide(){const target=window.innerHeight*.38;let bestIndex=0,bestDistance=Infinity;slides.forEach((slide,index)=>{const rect=slide.getBoundingClientRect();const distance=target<rect.top?rect.top-target:target>rect.bottom?target-rect.bottom:0;if(distance<bestDistance){bestDistance=distance;bestIndex=index}});if(bestIndex!==activeSlide)setActiveSlide(bestIndex)}
function goToSlide(index,focusHeading=false){
 const next=Math.max(0,Math.min(slides.length-1,index));
 if(turnInProgress)return;
 const focusChapter=chapterMenuOpen||focusHeading;setChapterMenu(false);
 const target=slides[next];
 const jump=()=>{target.classList.add('is-visible');target.scrollIntoView({behavior:'auto',block:'start'});setActiveSlide(next);if(typeof history!=='undefined'&&target.id)history.replaceState(null,'','#'+target.id);if(focusChapter&&target.id){const heading=document.getElementById(target.id+'-title');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}};
 if(next===activeSlide||reducedMotion.matches){jump();return}
 turnInProgress=true;document.documentElement.classList.add('magazine-turning');
 const memoryDoor=activeSlide===0&&next===1;
 magazineTurn.classList.toggle('is-memory-door',memoryDoor);
 if(next<activeSlide)magazineTurn.classList.add('turn-backward');else magazineTurn.classList.remove('turn-backward');
 magazineTurn.style.setProperty('--portal-hue',[283,267,315,223,46,298][next]);magazineTurn.classList.add('is-turning');
 window.setTimeout(jump,memoryDoor?410:233);
 window.setTimeout(()=>{magazineTurn.classList.remove('is-turning','turn-backward','is-memory-door');document.documentElement.classList.remove('magazine-turning');turnInProgress=false;syncGallery();syncClipPlayback()},memoryDoor?835:540);
}
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const link=event.target.closest('a[href^="#"]');if(!link)return;
 const index=slides.findIndex(slide=>'#'+slide.id===link.getAttribute('href'));
 if(index>=0){event.preventDefault();goToSlide(index,event.detail===0)}
});
previousSlideButton.addEventListener('click',event=>goToSlide(activeSlide-1,event.detail===0));nextSlideButton.addEventListener('click',event=>goToSlide(activeSlide+1,event.detail===0));
window.addEventListener('scroll',()=>{
 setScrolling(true);window.clearTimeout(scrollEndTimer);
 scrollEndTimer=window.setTimeout(()=>{setScrolling(false);if(!turnInProgress)updateActiveSlide()},130);
},{passive:true});
const activeChapterObserver=new IntersectionObserver(entries=>{
 if(turnInProgress)return;
 const incoming=entries.find(entry=>entry.isIntersecting);
 if(incoming){const index=slides.indexOf(incoming.target);if(index>=0&&index!==activeSlide)setActiveSlide(index)}
},{rootMargin:'-37% 0px -61% 0px',threshold:0});slides.forEach(slide=>activeChapterObserver.observe(slide));
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('is-visible')}),{threshold:.08});slides.forEach(slide=>revealObserver.observe(slide));
const chapterMotionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){
   entry.target.classList.add('motion-active');
   if(!entry.target.classList.contains||!entry.target.classList.contains('chapter-entered')){
    if(scrolling||turnInProgress)entry.target.classList.add('chapter-settled');
    entry.target.classList.add('chapter-entered');
   }
  }else entry.target.classList.remove('motion-active');
}),{threshold:.08});
slides.forEach(slide=>chapterMotionObserver.observe(slide));
// The browser handles ArrowUp/Down and PageUp/Down naturally; chapter buttons retain the portal.

const memories=[
 {src:'assets/main.jpg',preview:'assets/main-preview.webp',alt:'Harshini in a red outfit',kicker:'A little color',title:'Joy in every shade',text:'A favorite portrait, saved for a day worth celebrating.'},
 {src:'assets/diya1.jpg',preview:'assets/diya1-preview.webp',alt:'Harshini lighting a diya',kicker:'A warm little glow',title:'Light in the little things',text:'The kind of moment that makes everything feel a little brighter.'},
 {src:'assets/family.jpg',preview:'assets/family-preview.webp',alt:'Harshini with family at a birthday celebration',kicker:'The people who feel like home',title:'A room full of smiles',text:'Some days are extra special because everyone is together.'},
 {src:'assets/diya2.jpg',preview:'assets/diya2-preview.webp',alt:'Harshini arranging a diya',kicker:'A little tradition',title:'Making the moment',text:'Small gestures, warm lights, and a memory to keep.'},
 {src:'assets/hearts.jpg',preview:'assets/hearts-preview.webp',alt:'Harshini smiling in a selfie with hearts',kicker:'That unmistakable smile',title:'Your sunshine smile',text:'A picture that makes the whole day feel happier.'},
 {src:'assets/photo2.jpg',preview:'assets/photo2-preview.webp',alt:'A favorite portrait of Harshini',kicker:'Just you being you',title:'One for the memories',text:'A lovely little pause in a busy, beautiful life.'},
 {src:'assets/cake.jpg',preview:'assets/cake-preview.webp',alt:'A birthday cake with candles',kicker:'The sweetest part',title:'Save room for cake',text:'One more wish, one more candle, and a year full of possibilities.'}
];
const stage=document.getElementById('journey-stage'),rotor=document.getElementById('journey-rotor'),memoryCurrent=document.getElementById('memory-current'),memoryKicker=document.getElementById('memory-kicker'),memoryTitle=document.getElementById('memory-title'),memoryDescription=document.getElementById('memory-description'),memoryCaption=document.getElementById('memory-caption'),galleryToggle=document.getElementById('gallery-toggle'),dotsHolder=document.getElementById('journey-dots');
const memoryStep=360/memories.length;
let memoryIndex=0,rotationIndex=0,galleryTimer=0,galleryVisible=false,galleryPaused=reducedMotion.matches,galleryHover=false,dragMoved=false;
const memoryCards=memories.map((memory,index)=>{
  const card=document.createElement('button'),image=document.createElement('img');
  card.type='button';card.className='journey-card';card.style.setProperty('--angle',index*memoryStep+'deg');card.style.setProperty('--gravity-delay',(-index*.48)+'s');
  card.setAttribute('aria-label','View '+memory.title);image.loading='lazy';image.fetchPriority='low';image.dataset.preview=memory.preview;image.alt=memory.alt;image.decoding='async';image.draggable=false;card.append(image);
  card.addEventListener('click',()=>{if(dragMoved)return;if(index===memoryIndex)openMemoryTheater();else selectMemory(index,true)});
  return card;
});
rotor.replaceChildren(...memoryCards);
const memoryDots=memories.map((memory,index)=>{
  const dot=document.createElement('button');dot.type='button';dot.className='journey-dot';
  dot.setAttribute('aria-label','Memory '+(index+1)+': '+memory.title);
  dot.addEventListener('click',()=>selectMemory(index,true));return dot;
});
dotsHolder.replaceChildren(...memoryDots);
function updateRadius(){stage.style.setProperty('--radius',Math.max(90,Math.min(228,stage.clientWidth*.37))+'px')}
updateRadius();
if('ResizeObserver'in window)new ResizeObserver(updateRadius).observe(stage);else window.addEventListener('resize',updateRadius);

// Spatial gallery: real perspective walls, optical reflections and user-selectable modes.
const galleryModes=['museum','hologram','infinity','universe','travel','gravity'];
let galleryMode='museum';
const modeButtons=galleryModes.map(mode=>document.getElementById('mode-'+mode));
const galleryReflections=document.getElementById('gallery-reflections'),theaterReflections=document.getElementById('theater-reflections');
const travelPanel=document.getElementById('travel-panel'),travelScroll=document.getElementById('travel-scroll'),travelPosition=document.getElementById('travel-position');
let travelFromScroll=false,travelQueued=false,preTravelPause=false,gravitySensorEnabled=false;
const travelStops=memories.map((memory,index)=>{
 const button=document.createElement('button'),image=document.createElement('img'),label=document.createElement('span');
 button.type='button';button.className='travel-stop';button.setAttribute('aria-label','Travel to '+memory.title);image.loading='lazy';image.decoding='async';image.fetchPriority='low';image.dataset.preview=memory.preview;image.alt='';label.textContent=String(index+1).padStart(2,'0')+' · '+memory.kicker;button.append(image,label);
 button.addEventListener('click',()=>selectMemory(index,true));return button;
});
travelScroll.replaceChildren(...travelStops);
const galleryPreviews=new IntersectionObserver(entries=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 document.querySelectorAll('#memories img[data-preview]').forEach(image=>{image.src=image.dataset.preview;image.removeAttribute('data-preview')});
 galleryPreviews.disconnect();
},{rootMargin:'350px 0px'});
galleryPreviews.observe(document.getElementById('memories'));
function syncTravel(){
 if(galleryMode!=='travel')return;
 travelStops.forEach((stop,index)=>stop.setAttribute('aria-current',String(index===memoryIndex)));
 travelPosition.textContent=String(memoryIndex+1).padStart(2,'0')+' / '+String(memories.length).padStart(2,'0');
 if(galleryMode!=='travel'||travelFromScroll)return;
 const outer=travelScroll.getBoundingClientRect(),stop=travelStops[memoryIndex].getBoundingClientRect();
 if(outer.width>0)travelScroll.scrollLeft+=stop.left+stop.width/2-outer.left-outer.width/2;
}
travelScroll.addEventListener('scroll',()=>{
 if(galleryMode!=='travel'||travelQueued)return;travelQueued=true;
 requestAnimationFrame(()=>{travelQueued=false;if(galleryMode!=='travel')return;
 const outer=travelScroll.getBoundingClientRect(),center=outer.left+outer.width/2;let nearest=memoryIndex,best=Infinity;
 travelStops.forEach((stop,index)=>{const r=stop.getBoundingClientRect(),distance=Math.abs(r.left+r.width/2-center);if(distance<best){nearest=index;best=distance}});
 if(nearest!==memoryIndex){travelFromScroll=true;selectMemory(nearest,true);travelFromScroll=false}
 });
},{passive:true});
travelScroll.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();moveMemory(event.key==='ArrowLeft'?-1:1,true)}});
// Time travel uses horizontal touch/trackpad/keyboard only, never hijacking vertical page scroll.
let gravityFrame=false,gravityX=0,gravityY=0;
function setGravity(x,y){
 if(galleryMode!=='gravity'||reducedMotion.matches||scrolling||document.hidden)return;
 gravityX=Math.max(-1,Math.min(1,x));gravityY=Math.max(-1,Math.min(1,y));if(gravityFrame)return;gravityFrame=true;
 requestAnimationFrame(()=>{gravityFrame=false;if(galleryMode!=='gravity'||scrolling||document.hidden)return;
 stage.style.setProperty('--gravity-x',gravityX*18+'px');stage.style.setProperty('--gravity-y',gravityY*14+'px');stage.style.setProperty('--gravity-tilt',gravityY*8+'deg')});
}
function enableGravitySensor(){
 if(gravitySensorEnabled||reducedMotion.matches||typeof window.DeviceOrientationEvent==='undefined')return;
 const activate=()=>{if(gravitySensorEnabled)return;gravitySensorEnabled=true;window.addEventListener('deviceorientation',event=>{if(typeof event.gamma==='number'&&typeof event.beta==='number')setGravity(event.gamma/32,(event.beta-40)/48)},{passive:true})};
 if(typeof window.DeviceOrientationEvent.requestPermission==='function'){try{window.DeviceOrientationEvent.requestPermission().then(result=>{if(result==='granted')activate()}).catch(()=>{})}catch{}}
 else activate();
}
stage.addEventListener('pointermove',event=>{const r=stage.getBoundingClientRect();setGravity(((event.clientX-r.left)/Math.max(1,r.width)-.5)*2,((event.clientY-r.top)/Math.max(1,r.height)-.5)*2)},{passive:true});
stage.addEventListener('pointerleave',()=>setGravity(0,0));
stage.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){galleryHover=true;syncGallery()}});
stage.addEventListener('pointerleave',()=>{galleryHover=false;syncGallery()});
document.getElementById('memories').addEventListener('focusin',event=>{if(event.target.closest('.journey-stage,.gallery-controls,.journey-dots,.gallery-modes')&&event.target!==galleryToggle){galleryPaused=true;syncGallery()}});

function makeReflections(holder){
 return Array.from({length:6},(_,index)=>{
  const image=document.createElement('img'),depth=Math.floor(index/2);
  image.alt='';image.setAttribute('aria-hidden','true');image.decoding='async';image.draggable=false;
  image.style.setProperty('--echo-opacity',String(.45-depth*.105));
  image.style.setProperty('--echo-z',(-45-depth*153)+'px');
  image.style.setProperty('--echo-turn',((index%2?1:-1)*(49-depth*7))+'deg');
  image.style.setProperty('--echo-left',(3+depth*16)+'%');
  holder.append(image);return image;
 });
}
const reflections=makeReflections(galleryReflections),theaterEchoes=makeReflections(theaterReflections);
function updateReflections(){
 if(galleryMode!=='infinity')return;
 const src=memories[memoryIndex].preview;
 [...reflections,...theaterEchoes].forEach(image=>{if(image.getAttribute('src')!==src)image.setAttribute('src',src)});
}
function setGalleryMode(mode){
 if(!galleryModes.includes(mode))return;
 const previousMode=galleryMode;
 if(previousMode==='travel'&&mode!=='travel'){galleryPaused=preTravelPause||reducedMotion.matches;syncGallery()}
 galleryMode=mode;stage.setAttribute('data-gallery-mode',mode);
 travelPanel.hidden=mode!=='travel';
 document.getElementById('journey-hint').textContent=mode==='travel'?'Scroll the timeline to fly between memories.':mode==='gravity'?'Tilt your phone or move your finger to float the memories.':'Swipe, or select a photo to explore.';
 if(mode==='travel'&&previousMode!=='travel'){preTravelPause=galleryPaused;galleryPaused=true;syncGallery();syncTravel()}
 if(mode==='gravity')enableGravitySensor();
 document.getElementById('memory-theater').setAttribute('data-gallery-mode',mode);
 modeButtons.forEach((button,index)=>button.setAttribute('aria-pressed',String(galleryModes[index]===mode)));updateReflections();
}
modeButtons.forEach((button,index)=>button.addEventListener('click',()=>setGalleryMode(galleryModes[index])));
setGalleryMode('museum');
stage.addEventListener('pointermove',event=>{
 if(reducedMotion.matches||scrolling||event.pointerType==='touch'||galleryMode==='gravity')return;
 const r=stage.getBoundingClientRect();
 stage.style.setProperty('--room-y',((event.clientX-r.left)/Math.max(1,r.width)-.5)*7+'deg');
 stage.style.setProperty('--room-x',(.5-(event.clientY-r.top)/Math.max(1,r.height))*5+'deg');
});
stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--room-y','0deg');stage.style.setProperty('--room-x','0deg')});

function renderMemory(animate=true){
  memoryIndex=((rotationIndex%memories.length)+memories.length)%memories.length;
  const memory=memories[memoryIndex];rotor.style.setProperty('--turn',-rotationIndex*memoryStep+'deg');
  memoryKicker.textContent=memory.kicker;memoryTitle.textContent=memory.title;memoryDescription.textContent=memory.text;memoryCurrent.textContent=String(memoryIndex+1).padStart(2,'0');
  memoryCards.forEach((card,index)=>{let distance=Math.abs(index-memoryIndex);distance=Math.min(distance,memories.length-distance);card.tabIndex=distance===0?0:-1;card.style.pointerEvents=distance<=1?'auto':'none';if(distance>1)card.setAttribute('aria-hidden','true');else card.removeAttribute('aria-hidden');card.setAttribute('aria-current',String(index===memoryIndex));let relative=(index-memoryIndex+memories.length)%memories.length;if(relative>memories.length/2)relative-=memories.length;card.style.setProperty('--relative',relative);card.style.setProperty('--relative-depth',Math.abs(relative))});
  memoryDots.forEach((dot,index)=>dot.setAttribute('aria-current',String(index===memoryIndex)));
  if(animate&&!reducedMotion.matches&&!scrolling)memoryCaption.animate([{opacity:.3,transform:'perspective(800px) translate3d(0,8px,-12px) rotateX(5deg)'},{opacity:1,transform:'perspective(800px) translate3d(0,0,0) rotateX(0)'}],{duration:320,easing:'ease-out'});
  syncTravel();updateReflections();if(theaterOpen)renderTheater(animate);
}
function syncGallery(){
  window.clearInterval(galleryTimer);
  galleryToggle.textContent=galleryPaused?'Play rotation':'Pause rotation';
  galleryToggle.dataset.paused=String(galleryPaused);galleryToggle.removeAttribute('aria-pressed');memoryCaption.setAttribute('aria-live',galleryPaused?'polite':'off');
  if(galleryVisible&&!galleryPaused&&!galleryHover&&!reducedMotion.matches&&!document.hidden&&!scrolling&&!studioOpen&&!premiumOpen&&!turnInProgress)galleryTimer=window.setInterval(()=>{rotationIndex++;renderMemory()},2000);
}
function moveMemory(direction,manual=false){rotationIndex+=direction;renderMemory();if(manual)syncGallery()}
function selectMemory(index,manual=false){let diff=((index-memoryIndex+memories.length)%memories.length);if(diff>memories.length/2)diff-=memories.length;moveMemory(diff,manual)}
document.getElementById('memory-previous').addEventListener('click',()=>moveMemory(-1,true));
document.getElementById('memory-next').addEventListener('click',()=>moveMemory(1,true));
galleryToggle.addEventListener('click',()=>{if(reducedMotion.matches){galleryPaused=true;syncGallery();return}galleryPaused=!galleryPaused;syncGallery()});
stage.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();moveMemory(event.key==='ArrowLeft'?-1:1,true);memoryCards[memoryIndex].focus({preventScroll:true})}});
let dragX=0,dragY=0,dragging=false;
stage.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'&&event.button!==0)return;dragX=event.clientX;dragY=event.clientY;dragMoved=false;dragging=true});
stage.addEventListener('pointerup',event=>{if(!dragging)return;dragging=false;const dx=event.clientX-dragX,dy=event.clientY-dragY;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.25){dragMoved=true;moveMemory(dx<0?1:-1,true);window.setTimeout(()=>dragMoved=false,250)}});
stage.addEventListener('pointercancel',()=>{dragging=false});
new IntersectionObserver(entries=>{galleryVisible=entries.some(entry=>entry.isIntersecting);syncGallery()},{threshold:.35}).observe(stage);
document.addEventListener('visibilitychange',syncGallery);onScrollMotion(syncGallery);
let lastReduced=reducedMotion.matches,pauseBeforeReduce=false;
function onMotionChange(){
 if(reducedMotion.matches&&!lastReduced)pauseBeforeReduce=galleryPaused;
 if(reducedMotion.matches)galleryPaused=true;else if(lastReduced)galleryPaused=pauseBeforeReduce;
 lastReduced=reducedMotion.matches;
 galleryToggle.disabled=reducedMotion.matches;galleryToggle.title=reducedMotion.matches?'Automatic rotation is disabled by your reduced-motion preference':'';syncGallery()
}
reducedMotion.addEventListener('change',onMotionChange);
// Full-screen memory theater: synchronized with the same seven photos.
const theater=document.getElementById('memory-theater'),theaterImage=document.getElementById('theater-image'),theaterTitle=document.getElementById('theater-title'),theaterDescription=document.getElementById('theater-description'),theaterKicker=document.getElementById('theater-kicker'),theaterNumber=document.getElementById('theater-number'),theaterClose=document.getElementById('theater-close'),theaterStage=document.getElementById('theater-stage');
let theaterOpen=false,previousGalleryPause=false,theaterTrigger=null;
let playTheaterParticles=()=>false,stopTheaterParticles=()=>{};
function renderTheater(animate=true){
 const memory=memories[memoryIndex];
 theaterImage.src=memory.src;theaterImage.alt=memory.alt;theaterTitle.textContent=memory.title;theaterDescription.textContent=memory.text;theaterKicker.textContent=memory.kicker;theaterNumber.textContent=String(memoryIndex+1).padStart(2,'0')+' / '+String(memories.length).padStart(2,'0');
 if(animate&&!reducedMotion.matches&&!playTheaterParticles()&&typeof theaterImage.animate==='function')theaterImage.animate([{opacity:.35,transform:'perspective(1300px) translate3d(0,12px,-100px) scale(.94)'},{opacity:1,transform:'perspective(1300px) translate3d(0,0,0) scale(1)'}],{duration:460,easing:'cubic-bezier(.2,.75,.2,1)'});
}
function openMemoryTheater(){
 if(theaterOpen)return;
 theaterTrigger=document.activeElement;previousGalleryPause=galleryPaused;galleryPaused=true;theaterOpen=true;syncGallery();renderTheater(false);
 document.documentElement.classList.add('memory-view-open');
 if(typeof theater.showModal==='function'){try{theater.showModal()}catch{theater.setAttribute('open','')}}else theater.setAttribute('open','');
 theaterClose.focus({preventScroll:true});
}
function finishTheaterClose(){
 if(!theaterOpen)return;
 theaterOpen=false;stopTheaterParticles();document.documentElement.classList.remove('memory-view-open');galleryPaused=previousGalleryPause||reducedMotion.matches;syncGallery();
 if(theaterTrigger&&typeof theaterTrigger.focus==='function')theaterTrigger.focus({preventScroll:true});
}
function closeMemoryTheater(){
 if(typeof theater.close==='function'&&theater.open)theater.close();else theater.removeAttribute('open');
 finishTheaterClose();
}
document.getElementById('memory-explore').addEventListener('click',openMemoryTheater);
theaterClose.addEventListener('click',closeMemoryTheater);
theater.addEventListener('close',finishTheaterClose);
theater.addEventListener('cancel',event=>{event.preventDefault();closeMemoryTheater()});
document.getElementById('theater-prev').addEventListener('click',()=>moveMemory(-1,true));document.getElementById('theater-next').addEventListener('click',()=>moveMemory(1,true));
theater.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();moveMemory(event.key==='ArrowLeft'?-1:1,true)}
 if(event.key==='Escape'){event.preventDefault();closeMemoryTheater()}
});
let theaterPointerX=0,theaterPointerY=0;
theaterStage.addEventListener('pointerdown',event=>{theaterPointerX=event.clientX;theaterPointerY=event.clientY});
theaterStage.addEventListener('pointerup',event=>{const dx=event.clientX-theaterPointerX,dy=event.clientY-theaterPointerY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)moveMemory(dx>0?-1:1,true)});
renderMemory(false);onMotionChange();
const tiltSurfaces=[...document.querySelectorAll('[data-tilt]')];
tiltSurfaces.forEach(surface=>{
 let queued=false,point=null;
 surface.addEventListener('pointermove',event=>{
  if(reducedMotion.matches||scrolling||lowPower||event.pointerType==='touch'||document.hidden)return;
  point={x:event.clientX,y:event.clientY};if(queued)return;queued=true;
  requestAnimationFrame(()=>{queued=false;if(!point||scrolling)return;const rect=surface.getBoundingClientRect();
   const x=Math.max(-.5,Math.min(.5,(point.x-rect.left)/Math.max(1,rect.width)-.5)),y=Math.max(-.5,Math.min(.5,(point.y-rect.top)/Math.max(1,rect.height)-.5));surface.style.setProperty('--rx',(-y*6)+'deg');surface.style.setProperty('--ry',(x*8)+'deg')});
 },{passive:true});
 surface.addEventListener('pointerleave',()=>{point=null;surface.style.setProperty('--rx','0deg');surface.style.setProperty('--ry','0deg')});
});
const clipGrid=document.getElementById('clips-grid'),clipSlots=[...document.querySelectorAll('.clip-slot')],clipPrev=document.getElementById('clip-prev'),clipNext=document.getElementById('clip-next'),clipStatus=document.getElementById('clip-status');
const phoneClips=matchMedia('(max-width:820px)');
let clipIndex=-1,clipScrollQueued=false,onClipSelection=()=>{};
function setClipIndex(index){const nextIndex=Math.max(0,Math.min(clipSlots.length-1,index));if(nextIndex===clipIndex)return;clipIndex=nextIndex;clipStatus.textContent=(clipIndex+1)+' / '+clipSlots.length;clipPrev.disabled=clipIndex===0;clipNext.disabled=clipIndex===clipSlots.length-1;clipSlots.forEach((slot,i)=>i===clipIndex?slot.classList.add('is-current'):slot.classList.remove('is-current'));onClipSelection()}
function updateClipIndex(){if(!phoneClips.matches)return;const outer=clipGrid.getBoundingClientRect(),center=outer.left+outer.width/2;let nearest=0,best=Infinity;clipSlots.forEach((slot,index)=>{const bounds=slot.getBoundingClientRect(),distance=Math.abs(bounds.left+bounds.width/2-center);if(distance<best){nearest=index;best=distance}});setClipIndex(nearest)}
function chooseClip(index){if(!phoneClips.matches)return;setClipIndex(index);const outer=clipGrid.getBoundingClientRect(),slot=clipSlots[clipIndex].getBoundingClientRect();clipGrid.scrollTo({left:clipGrid.scrollLeft+slot.left+slot.width/2-outer.left-outer.width/2,behavior:reducedMotion.matches?'auto':'smooth'})}
clipPrev.addEventListener('click',()=>chooseClip(clipIndex-1));
clipNext.addEventListener('click',()=>chooseClip(clipIndex+1));
clipGrid.addEventListener('scroll',()=>{if(!clipScrollQueued){clipScrollQueued=true;requestAnimationFrame(()=>{updateClipIndex();clipScrollQueued=false})}},{passive:true});
clipGrid.addEventListener('keydown',event=>{if(event.target!==clipGrid||!phoneClips.matches)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();chooseClip(clipIndex+(event.key==='ArrowLeft'?-1:1))}});
phoneClips.addEventListener('change',()=>{if(phoneClips.matches){requestAnimationFrame(()=>chooseClip(0))}else setClipIndex(0)});
if('ResizeObserver'in window)new ResizeObserver(updateClipIndex).observe(clipGrid);
setClipIndex(0);
const clipVideos=[...document.querySelectorAll('.clip-card video')],startedClips=new WeakSet(),visibleClips=new Set();
const allBirthdayVideos=[featureFilm,...clipVideos].filter(Boolean);
let automaticClip=null;
function syncClipPlayback(){
 if(scrolling||document.hidden||reducedMotion.matches||theaterOpen||studioOpen||premiumOpen||turnInProgress||lowPower||phoneClips.matches)return;
 const candidate=phoneClips.matches?clipVideos[clipIndex]:clipVideos.find(video=>visibleClips.has(video));
 if(!candidate||!visibleClips.has(candidate)||startedClips.has(candidate)||allBirthdayVideos.some(video=>!video.paused))return;
 if(!candidate.paused)return;
 startedClips.add(candidate);automaticClip=candidate;candidate.muted=true;
 candidate.play().catch(()=>{if(automaticClip===candidate)automaticClip=null;startedClips.delete(candidate)});
}
function pauseAutomaticClip(){
 if(automaticClip&&!automaticClip.paused&&automaticClip.muted){startedClips.delete(automaticClip);automaticClip.pause();automaticClip=null}
}
function setPlayingVisual(video,playing){const card=video.closest('.movie-frame,.clip-card');if(card){if(playing)card.classList.add('is-playing');else card.classList.remove('is-playing')}}
function muteOtherVideos(video){if(!video.muted&&video.volume>0)allBirthdayVideos.forEach(other=>{if(other!==video)other.muted=true})}
allBirthdayVideos.forEach(video=>{
 video.addEventListener('play',()=>{if(clipVideos.includes(video))startedClips.add(video);allBirthdayVideos.forEach(other=>{if(other!==video&&!other.paused)other.pause()});setPlayingVisual(video,true);muteOtherVideos(video)});
 video.addEventListener('pause',()=>setPlayingVisual(video,false));
 video.addEventListener('ended',()=>setPlayingVisual(video,false));
 video.addEventListener('volumechange',()=>muteOtherVideos(video));
});
onClipSelection=()=>{if(phoneClips.matches){clipVideos.forEach((video,index)=>{if(index!==clipIndex&&!video.paused)video.pause()})}syncClipPlayback()};
const clipObserver=new IntersectionObserver(entries=>{
 entries.forEach(entry=>{const video=entry.target;if(entry.isIntersecting&&(entry.intersectionRatio==null||entry.intersectionRatio>=.55)){visibleClips.add(video);video.preload='metadata'}else{visibleClips.delete(video);if(!video.paused)video.pause();if(automaticClip===video){automaticClip=null;startedClips.delete(video)}}});syncClipPlayback();
},{threshold:.55});
clipVideos.forEach(video=>clipObserver.observe(video));
if(featureFilm)new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting&&(entry.intersectionRatio==null||entry.intersectionRatio>=.25)))featureFilm.preload='metadata';else if(!featureFilm.paused)featureFilm.pause()},{threshold:.25}).observe(featureFilm);
onScrollMotion(()=>{if(scrolling)pauseAutomaticClip();else syncClipPlayback()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){allBirthdayVideos.forEach(video=>{if(!video.paused)video.pause()});automaticClip=null}else syncClipPlayback()});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)pauseAutomaticClip();else syncClipPlayback()});

const quiz=[
 ['What should this year bring you first?',['Big success','More travel','Peace of mind'],'Noted. Cheering for that all year.'],
 ['Which memory would you live again?',['A festival at home','A birthday party','A silly late-night chat'],'Good pick. Let’s make more like it.'],
 ['What is one thing you’re proud of this year?',['I kept going','I learned something new','I took care of my people'],'You should be proud. I am too.'],
 ['When you feel low what should your best friend do?',['Just listen','Make me laugh','Bring food'],'Done. That’s a promise.'],
 ['Last one — who owes the birthday treat?',['Me as the birthday girl','My best friend','Let’s split it'],'Great answer. We will discuss it over cake.']
];
let questionIndex=0;const byId=id=>document.getElementById(id);
function showQuestion(){const[prompt,choices,response]=quiz[questionIndex];byId('question-count').textContent=`Question ${questionIndex+1} of ${quiz.length}`;byId('question').textContent=prompt;byId('quiz-reply').textContent='';byId('quiz-reply').classList.remove('answer-reveal');byId('quiz-next').hidden=true;byId('answer-list').replaceChildren(...choices.map(choice=>{const button=document.createElement('button');button.className='answer-button';button.type='button';button.textContent=choice;button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{[...byId('answer-list').children].forEach(item=>item.setAttribute('aria-pressed',String(item===button)));byId('quiz-reply').textContent=response;byId('quiz-reply').classList.remove('answer-reveal');void byId('quiz-reply').offsetWidth;byId('quiz-reply').classList.add('answer-reveal');byId('quiz-next').hidden=false;byId('quiz-next').innerHTML=questionIndex<quiz.length-1?'Next question <span class="button-arrow" aria-hidden="true">→</span>':'Start again <span class="button-arrow" aria-hidden="true">↻</span>'});return button}))}
byId('quiz-next').addEventListener('click',()=>{questionIndex=(questionIndex+1)%quiz.length;showQuestion();const card=byId('quiz-card');if(!reducedMotion.matches)card.animate([{transform:'perspective(1100px) rotateY(0) translateZ(0)',opacity:.8},{transform:'perspective(1100px) rotateY(14deg) translateZ(12px)',opacity:.9},{transform:'perspective(1100px) rotateY(0) translateZ(0)',opacity:1}],{duration:500,easing:'ease-out'})});showQuestion();

// Responsive procedural silk: an original moving height field lit as velvet/satin.
// Render only while the landing chapter is in view, with a bounded pixel budget.
function initSilk(){
 const canvas=document.getElementById('silk-canvas'),cover=document.getElementById('welcome');
 if(lowPower||reducedMotion.matches||!canvas||typeof canvas.getContext!=='function')return;
 let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false})}catch{return}
 if(!gl)return;
 const vertex='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fragment=`
 precision mediump float;
 uniform vec2 resolution;uniform vec2 pointer;uniform float time;uniform float scroll;
 float cloth(vec2 p){
  p.x+=.17*sin(p.y*4.1+time*.27)+.10*sin(p.y*8.1-time*.4);
  p.y+=.14*sin(p.x*2.8+time*.19);
  float a=sin(11.0*p.x+3.3*sin(p.y*2.8)+time*.44+scroll*1.3);
  float b=sin(19.0*p.x-4.2*p.y+2.0*sin(4.0*p.y-time*.24));
  return .59*a+.23*b+.14*sin(29.0*p.x+2.0*p.y);
 }
 void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.);
  p+=(pointer-.5)*.17;
  p=mat2(.83,-.557,.557,.83)*p;
  p.x+=.07*sin(uv.y*5.+time*.17);
  float h=cloth(p), dx=(cloth(p+vec2(.003,0.))-h)/.003,dy=(cloth(p+vec2(0.,.003))-h)/.003;
  vec3 n=normalize(vec3(-dx*.08,-dy*.08,1.));
  vec3 light=normalize(vec3(-.65,.42,.75));
  float diffuse=max(dot(n,light),0.);
  float silk=pow(diffuse,6.)*.55+pow(max(0.,dot(n,normalize(vec3(.75,-.25,.7)))),17.)*.33;
  vec3 color=mix(vec3(.085,.055,.155),vec3(.33,.19,.36),smoothstep(-.95,.95,h));
  color+=vec3(.55,.34,.40)*(diffuse*.23+silk);
  color+=vec3(.27,.17,.34)*pow(diffuse,3.)*.25;
  float vignette=1.-smoothstep(.2,.91,length(uv-vec2(.65,.5)));
  gl_FragColor=vec4(color*(.72+.34*vignette),.85);
 }`;
 function compile(kind,source){const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null}return sh}
 const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
 if(!vs||!fs)return;
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const attribute=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
 const res=gl.getUniformLocation(program,'resolution'),ptr=gl.getUniformLocation(program,'pointer'),time=gl.getUniformLocation(program,'time'),scroll=gl.getUniformLocation(program,'scroll');
 let visible=false,frame=0,px=.5,py=.5,tx=.5,ty=.5,lastDraw=-Infinity,elapsed=0,lost=false,ready=false,coverHeight=1;
 const maxPixels=lowPower?400:560,frameInterval=lowPower?42:33;
 function size(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),scale=Math.min(1,maxPixels/Math.max(w,h));coverHeight=Math.max(1,cover.clientHeight);canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(res,canvas.width,canvas.height)}

 function draw(t){
  frame=0;if(lost||scrolling||studioOpen||premiumOpen||document.hidden||!visible)return;
  if(t-lastDraw>=frameInterval-1){
   elapsed+=Number.isFinite(lastDraw)?Math.min(.06,(t-lastDraw)*.001):0;lastDraw=t;
   px+=(tx-px)*.11;py+=(ty-py)*.11;
   gl.uniform2f(ptr,px,py);gl.uniform1f(time,reducedMotion.matches?0:elapsed);
   gl.uniform1f(scroll,Math.min(1,Math.max(0,(window.scrollY||0)/coverHeight)));
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!ready){canvas.setAttribute('data-ready','true');ready=true}
  }
  /* One frame per pointer interaction or visibility change, never a perpetual loop. */
 }
 function sync(){if(frame){cancelAnimationFrame(frame);frame=0}if(visible&&!document.hidden&&!lost&&!scrolling&&!studioOpen&&!premiumOpen){lastDraw=-Infinity;frame=requestAnimationFrame(draw)}}
 function resize(){if(lost)return;size();if(visible&&!frame)sync()}
 cover.addEventListener('pointermove',event=>{if(reducedMotion.matches||scrolling||document.hidden)return;const r=cover.getBoundingClientRect();tx=Math.min(1,Math.max(0,(event.clientX-r.left)/r.width));ty=1-Math.min(1,Math.max(0,(event.clientY-r.top)/r.height));if(!frame&&visible&&!premiumOpen)frame=requestAnimationFrame(draw)},{passive:true});
 cover.addEventListener('pointerleave',()=>{tx=ty=.5});
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;canvas.removeAttribute('data-ready');if(frame)cancelAnimationFrame(frame);frame=0});
 size();new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);sync()},{threshold:.01}).observe(cover);
 window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reducedMotion.addEventListener('change',sync);onScrollMotion(sync);
}
const silkElement=document.getElementById('silk-canvas');
if(silkElement&&typeof silkElement.getContext==='function'){
 if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(initSilk,{timeout:900});else initSilk();
}
// An accessible star map: each letter is drawn from original connected star paths.
(function initConstellation(){
 const canvas=document.getElementById('constellation-canvas'),panel=document.getElementById('constellation-panel');
 if(!canvas||typeof canvas.getContext!=='function')return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const letters={
 H:[[[0,0],[0,.5],[0,1]],[[1,0],[1,.5],[1,1]],[[0,.5],[.5,.5],[1,.5]]],
 A:[[[0,1],[.5,0],[1,1]],[[.23,.58],[.5,.58],[.77,.58]]],
 R:[[[0,1],[0,.5],[0,0],[.72,0],[1,.22],[.72,.5],[0,.5]],[[.45,.5],[1,1]]],
 S:[[[1,0],[.27,0],[0,.23],[.27,.48],[.75,.52],[1,.77],[.73,1],[0,1]]],
 I:[[[0,0],[1,0]],[[.5,0],[.5,.5],[.5,1]],[[0,1],[1,1]]],
 N:[[[0,1],[0,0],[.5,.5],[1,1],[1,0]]]
 };
 const word='HARSHINI',paths=[];[...word].forEach((letter,index)=>letters[letter].forEach(path=>paths.push(path.map(([x,y])=>[index*1.38+x,y]))));
 let visible=false,frame=0,begin=null,w=0,h=0,dpr=1,finished=false,last=-Infinity;
 function resize(){const r=panel.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(lowPower?1:1.5,window.devicePixelRatio||1);finished=false;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
 function draw(t){
  frame=0;if(begin===null)begin=t;
  const progress=reducedMotion.matches||scrolling||studioOpen?1:Math.min(1,(t-begin)/850);
  if(progress<1&&t-last<32){frame=requestAnimationFrame(draw);return}last=t;
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<58;i++){const x=((i*71.37+11)%101)/101*w,y=((i*37.79+7)%103)/103*h;ctx.fillStyle='rgba(240,222,253,'+(.14+(i%6)*.075)+')';ctx.beginPath();ctx.arc(x,y,i%11===0?1.3:.6,0,Math.PI*2);ctx.fill()}
  const span=7*1.38+1,unit=Math.min(w*.83/span,h*.46*1.25),left=(w-span*unit)/2,top=(h-unit*1.25)/2;
  const point=([x,y])=>[left+x*unit,top+y*unit*1.25];
  paths.forEach((path,index)=>{
   const reveal=Math.max(0,Math.min(1,progress*1.8-index/paths.length*.8));if(reveal<=0)return;
   ctx.beginPath();path.forEach((node,j)=>{const [x,y]=point(node);if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
   ctx.strokeStyle='rgba(239,201,160,'+(reveal*.65)+')';ctx.lineWidth=Math.max(.65,unit*.027);ctx.stroke();
   path.forEach(node=>{const[x,y]=point(node);ctx.shadowColor='#ffdeb1';ctx.shadowBlur=lowPower?2:5;ctx.fillStyle='rgba(255,242,217,'+reveal+')';ctx.beginPath();ctx.arc(x,y,Math.max(1.1,unit*.052),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0});
  });
  if(progress>0)panel.setAttribute('data-ready','true');
  if(progress<1&&visible&&!document.hidden)frame=requestAnimationFrame(draw);else if(progress>=1)finished=true;
 }
 function restart(){if(frame){cancelAnimationFrame(frame);frame=0}if(visible&&!document.hidden&&!finished){begin=null;last=-Infinity;frame=requestAnimationFrame(draw)}}
 resize();new IntersectionObserver(entries=>{const next=entries.some(e=>e.isIntersecting);if(next!==visible){visible=next;restart()}},{threshold:.3}).observe(panel);
 window.addEventListener('resize',()=>{resize();if(visible)restart()},{passive:true});document.addEventListener('visibilitychange',restart);reducedMotion.addEventListener('change',restart);onScrollMotion(restart);
})();


// Photo particle reconstruction: pixels are sampled only from the existing local images.
function makeParticlePortrait(canvas,image,coverCrop){
 if(!canvas||!image||typeof canvas.getContext!=='function')return null;
 let ctx;try{ctx=canvas.getContext('2d')}catch{return null}if(!ctx)return null;
 const frameElement=canvas.parentElement;
 let frameId=0,sequence=0,previous=null,current=null;
 function stop(){sequence++;if(frameId){cancelAnimationFrame(frameId);frameId=0}frameElement.removeAttribute('data-particle-active')}
 function pointsFor(w,h){
  const sample=document.createElement('canvas'),ratio=w/Math.max(1,h),budget=lowPower?750:1400;sample.width=Math.max(16,Math.round(Math.sqrt(budget*ratio)));sample.height=Math.max(16,Math.round(budget/sample.width));
  const sc=sample.getContext('2d',{willReadFrequently:true});if(!sc)return null;
  const iw=image.naturalWidth,ih=image.naturalHeight,sw=sample.width,sh=sample.height;
  const scale=(coverCrop?Math.max:Math.min)(sw/iw,sh/ih),dw=iw*scale,dh=ih*scale;
  sc.clearRect(0,0,sw,sh);sc.drawImage(image,(sw-dw)/2,(sh-dh)/2,dw,dh);
  const bytes=sc.getImageData(0,0,sw,sh).data,points=[],cellX=w/sw,cellY=h/sh;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
   const i=(y*sw+x)*4;if(bytes[i+3]<100)continue;
   const seed=((i*1664525+1013904223)>>>0)/4294967296;
   const seed2=((i*22695477+1)>>>0)/4294967296;
   points.push({x:(x+.5)*cellX,y:(y+.5)*cellY,s:Math.max(.8,Math.min(cellX,cellY)*.95),c:'rgb('+bytes[i]+','+bytes[i+1]+','+bytes[i+2]+')',dx:(seed-.5)*w*1.52,dy:(seed2-.5)*h*1.36});
  }
  return points;
 }
 function play(){
  if(reducedMotion.matches||document.hidden||scrolling||studioOpen||premiumOpen)return false;
  stop();const token=sequence;
  const begin=()=>{
   if(token!==sequence||reducedMotion.matches||!image.naturalWidth||!image.naturalHeight)return;
   // Display for measurements before drawing; on any failure the original is restored.
   frameElement.setAttribute('data-particle-active','true');
   const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;
   if(w<10||h<10){stop();return}
   const pixelRatio=Math.min(lowPower?1:1.25,window.devicePixelRatio||1,(lowPower?500:720)/Math.max(w,h));canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
   let next;try{next=pointsFor(w,h)}catch{stop();return}
   if(!next||!next.length){stop();return}
   previous=current&&Math.abs(current.w-w)<8&&Math.abs(current.h-h)<8?current.points:null;current={w,h,points:next};
   let start=null,lastDraw=-Infinity;
   function draw(t){
    frameId=0;if(token!==sequence||reducedMotion.matches||document.hidden||scrolling||studioOpen||premiumOpen){stop();return}if(start===null)start=t;
    if(t-lastDraw<30){frameId=requestAnimationFrame(draw);return}lastDraw=t;
    const progress=Math.min(1,(t-start)/(previous?820:950));ctx.clearRect(0,0,w,h);
    if(previous&&progress<.36){const out=progress/.36;ctx.globalAlpha=Math.max(0,1-out);for(const point of previous){ctx.fillStyle=point.c;ctx.fillRect(point.x+point.dx*out*.9,point.y+point.dy*out*.9,point.s,point.s)}}
    const a=Math.min(1,Math.max(0,(progress-(previous ? .20 : 0))/(previous ? .80 : 1))),ease=1-Math.pow(1-a,3);
    ctx.globalAlpha=Math.min(1,a*3+.08);
    for(const point of next){const x=point.x+point.dx*(1-ease),y=point.y+point.dy*(1-ease);ctx.fillStyle=point.c;ctx.fillRect(x-point.s/2,y-point.s/2,point.s*(.72+.28*ease),point.s*(.72+.28*ease))}
    ctx.globalAlpha=1;
    if(progress<1)frameId=requestAnimationFrame(draw);else frameElement.removeAttribute('data-particle-active');
   }
   frameId=requestAnimationFrame(draw);
  };
  if(image.complete&&image.naturalWidth)begin();else image.addEventListener('load',begin,{once:true});
  return true;
 }
 return {play,stop};
}
(function attachParticlePortraits(){
 const landing=makeParticlePortrait(document.getElementById('landing-particles'),document.querySelector('.cover-photo'),true);
 if(landing&&!lowPower){let played=false;new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){if(!played&&!scrolling&&!premiumOpen){played=landing.play()}}else landing.stop()},{threshold:.3}).observe(document.getElementById('landing-visual'));document.addEventListener('visibilitychange',()=>{if(document.hidden)landing.stop()});onScrollMotion(()=>{if(scrolling||premiumOpen||studioOpen)landing.stop()})}
 const theaterEffect=makeParticlePortrait(document.getElementById('theater-particles'),theaterImage,false);
 if(theaterEffect){playTheaterParticles=theaterEffect.play;stopTheaterParticles=theaterEffect.stop;document.addEventListener('visibilitychange',()=>{if(document.hidden)theaterEffect.stop()})}
})();
// Wish is never persisted or transmitted. Each submission launches a CSS 3D lantern.
(function initWishLantern(){
 const form=document.getElementById('lantern-form'),field=document.getElementById('wish-field'),sky=document.getElementById('wish-sky'),status=document.getElementById('wish-status');
 let launches=0;
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const wish=(field.value||'').trim();
  if(!wish){status.textContent='Write a little wish first.';field.focus();return}
  const lantern=document.createElement('span');lantern.className='sky-lantern is-flying';lantern.setAttribute('aria-hidden','true');
  lantern.style.setProperty('--lantern-left',(26+(launches*19)%46)+'%');lantern.style.setProperty('--lantern-drift',(launches%2?23:-16)+'px');launches++;
  if(reducedMotion.matches)sky.replaceChildren(lantern);else{sky.append(lantern);window.setTimeout(()=>{if(typeof lantern.remove==='function')lantern.remove()},4850)}
  field.value='';status.textContent='Your wish has joined the stars. May it come true!';
 });
})();


// Birthday studio: original user photos and recordings only; no API or extra animation loop.
(function initBirthdayStudio(){
 const dialog=document.getElementById('birthday-studio'),root=document.getElementById('harshini-demo');
 if(!dialog||!root)return;
 const $=id=>root.querySelector('#'+id),shell=root.querySelector('.hd-shell'),tabs=[...root.querySelectorAll('[data-tab]')],panels=[...root.querySelectorAll('[data-panel]')];
 const portrait='assets/hero.jpg',photos=[{src:portrait,alt:'Portrait of Harshini',title:'Birthday portrait'},...memories];
 let tabName='film',trigger=null,sceneTarget=null,filmPhoto=photos[0],theme='night';
 try{if(localStorage.getItem('harshini-birthday-theme')==='day')theme='day'}catch{}
 function setTheme(value,save=true){
  theme=value==='day'?'day':'night';shell.dataset.theme=theme;document.documentElement.setAttribute('data-birthday-theme',theme);
  const day=theme==='day';$('hd-theme-title').textContent=day?'Sunrise birthday.':'Midnight birthday.';$('hd-theme-copy').textContent=day?'A warm, luminous world of soft rose, gold and morning light.':'A quiet universe of starlight, velvet purple and warm gold.';
  root.querySelectorAll('[data-theme-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.themeChoice===theme)));
  if(save)try{localStorage.setItem('harshini-birthday-theme',theme)}catch{}
 }
 setTheme(theme,false);
 root.querySelectorAll('[data-theme-choice]').forEach(button=>button.addEventListener('click',()=>setTheme(button.dataset.themeChoice)));
 function setPanelPhoto(name,photo){const panel=panels.find(p=>p.dataset.panel===name);panel.querySelectorAll('img[data-portrait]').forEach(img=>{if(img.getAttribute('src')!==photo.src)img.src=photo.src;img.alt=name==='restore'?(img.classList.contains('hd-vintage')?'Vintage treatment of ':'Original ')+photo.alt:photo.alt;img.decoding='async'})}
 function populate(id,items){const select=$(id);items.forEach((photo,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent=photo.title;select.append(option)})}
 populate('hd-voice-memory',photos);populate('hd-poster-memory',photos);populate('hd-restore-memory',photos);
 function chooseTab(name){
  if(!tabs.some(button=>button.dataset.tab===name))name='film';tabName=name;
  tabs.forEach(button=>{const selected=button.dataset.tab===name;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});
  panels.forEach(panel=>panel.hidden=panel.dataset.panel!==name);
  if(name==='film')setPanelPhoto('film',filmPhoto);
  if(name==='voice')syncVoice();else voicePlayer.pause();
  if(name==='poster')loadPosterPhoto();
  if(name==='restore')setPanelPhoto('restore',photos[Number($('hd-restore-memory').value)||0]);
  if(name==='theme')setPanelPhoto('theme',photos[0]);
  if(name==='passport')updatePassport();
  if(name==='capsule')syncCapsule();
 }
 tabs.forEach((button,index)=>{
  button.id='hd-tab-'+button.dataset.tab;button.tabIndex=button.getAttribute('aria-selected')==='true'?0:-1;button.setAttribute('aria-controls','hd-panel-'+button.dataset.tab);
  button.addEventListener('click',()=>chooseTab(button.dataset.tab));
  button.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=tabs[event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];chooseTab(next.dataset.tab);next.focus()}});
 });
 panels.forEach(panel=>{panel.id='hd-panel-'+panel.dataset.panel;panel.setAttribute('aria-labelledby','hd-tab-'+panel.dataset.panel)});
 function pauseBackground(){
  pauseAutomaticClip();allBirthdayVideos.forEach(video=>{if(!video.paused)video.pause()});
  syncGallery();scrollMotionListeners.forEach(fn=>fn());
 }
 function openStudio(name,opener){
  if(studioOpen){chooseTab(name);return}
  if(theaterOpen)closeMemoryTheater();
  trigger=opener||document.activeElement;if(chapterMenuOpen){setChapterMenu(false);trigger=chapterMenuButton}
  studioOpen=true;document.documentElement.classList.add('studio-open');pauseBackground();
  if(typeof dialog.showModal==='function'){try{dialog.showModal()}catch{dialog.setAttribute('open','')}}else dialog.setAttribute('open','');
  chooseTab(name);dialog.scrollTop=0;$('studio-close').focus({preventScroll:true});
 }
 function finishClose(restoreFocus=true){
  if(!studioOpen)return;studioOpen=false;document.documentElement.classList.remove('studio-open');voicePlayer.pause();syncGallery();scrollMotionListeners.forEach(fn=>fn());syncClipPlayback();
  if(restoreFocus&&trigger&&typeof trigger.focus==='function')trigger.focus({preventScroll:true});
 }
 function closeStudio(restoreFocus=true){
  if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');
  finishClose(restoreFocus);
 }
 document.querySelectorAll('[data-studio-tab]').forEach(button=>button.addEventListener('click',()=>openStudio(button.dataset.studioTab,button)));
 $('studio-close').addEventListener('click',()=>closeStudio());
 dialog.addEventListener('close',()=>finishClose());
 dialog.addEventListener('cancel',event=>{event.preventDefault();closeStudio()});
 dialog.addEventListener('click',event=>{if(event.target===dialog)closeStudio()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)voicePlayer.pause()});
 function jumpFromStudio(index){closeStudio(false);goToSlide(index)}
 // Interactive story choices use original photographs and link into real existing chapters.
 const scenes={
  joy:{title:'The little joys.',text:'Here’s to the memories that make you smile whenever you think of them.',label:'The happy moments',mood:'rose',photo:photos[1],target:1},
  dreams:{title:'Dream a little bigger.',text:'May every dream you work towards bring you closer to the life you want.',label:'The big dreams',mood:'blue',photo:photos[6],target:5},
  friend:{title:'Always in your corner.',text:'No matter how the years change, may you always have reasons to laugh and believe in yourself.',label:'A note from a friend',mood:'gold',photo:photos[0],target:5}
 };
 root.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
  const scene=scenes[button.dataset.scene];filmPhoto=scene.photo;sceneTarget=scene.target;setPanelPhoto('film',filmPhoto);
  $('hd-story-title').textContent=scene.title;$('hd-story-text').textContent=scene.text;$('hd-scene').textContent=scene.label;root.querySelector('.hd-cinema').dataset.mood=scene.mood;
  root.querySelectorAll('[data-scene]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));$('hd-scene-go').hidden=false;
 }));
 $('hd-scene-go').addEventListener('click',()=>{if(sceneTarget!==null)jumpFromStudio(sceneTarget)});
 // Personal, per-photo voice recordings are provided by the visitor, never invented or uploaded.
 const voicePlayer=$('hd-voice-player'),voiceNotes=new Map();
 function voiceIndex(){return Number($('hd-voice-memory').value)||0}
 function syncVoice(){
  const idx=voiceIndex(),entry=voiceNotes.get(idx);setPanelPhoto('voice',photos[idx]);voicePlayer.pause();
  if(entry){if(voicePlayer.getAttribute('src')!==entry.url)voicePlayer.src=entry.url;voicePlayer.hidden=false;$('hd-voice-status').textContent=entry.name+' — ready to play. Stored only in this session.'}
  else{voicePlayer.removeAttribute('src');voicePlayer.hidden=true;$('hd-voice-status').textContent='No recording has been added for this memory.'}
 }
 $('hd-voice-memory').addEventListener('change',()=>{$('hd-voice-input').value='';syncVoice()});
 $('hd-voice-input').addEventListener('change',event=>{
  const file=event.target.files[0];if(!file)return;
  if(file.type&&!file.type.startsWith('audio/')){$('hd-voice-status').textContent='Please choose an audio file.';return}
  const idx=voiceIndex(),old=voiceNotes.get(idx);if(old)URL.revokeObjectURL(old.url);
  voiceNotes.set(idx,{url:URL.createObjectURL(file),name:file.name});syncVoice();
 });
 voicePlayer.addEventListener('play',()=>allBirthdayVideos.forEach(video=>{if(!video.paused)video.pause()}));
 window.addEventListener('pagehide',()=>{voiceNotes.forEach(entry=>URL.revokeObjectURL(entry.url));voiceNotes.clear()});
 // Signature canvas: no continuous repaint; redraw only for actual drawing and the glow toggle.
 const signature=$('hd-signature'),ctx=signature.getContext('2d'),strokes=[];
 let drawing=false,current=null,glow=false,ink=false,drawQueued=false;
 function renderSignature(){
  if(!ctx)return;ctx.clearRect(0,0,signature.width,signature.height);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3.8;ctx.strokeStyle=glow?'#ffe3a0':'#e3c5f2';ctx.shadowColor=glow?'#ffbd6c':'#c8a9ee';ctx.shadowBlur=glow?15:2;
  for(const stroke of strokes){if(!stroke.length)continue;ctx.beginPath();ctx.moveTo(stroke[0][0],stroke[0][1]);for(const [x,y] of stroke.slice(1))ctx.lineTo(x,y);if(stroke.length===1)ctx.lineTo(stroke[0][0]+.5,stroke[0][1]);ctx.stroke()}ctx.shadowBlur=0;signature.parentElement.classList.toggle('has-ink',ink);$('hd-signature-save').disabled=!ink;
 }
 function queueSignature(){if(drawQueued)return;drawQueued=true;requestAnimationFrame(()=>{drawQueued=false;renderSignature()})}
 function point(event){const rect=signature.getBoundingClientRect();return[(event.clientX-rect.left)*signature.width/Math.max(1,rect.width),(event.clientY-rect.top)*signature.height/Math.max(1,rect.height)]}
 signature.addEventListener('pointerdown',event=>{if(!ctx||strokes.length>=40)return;event.preventDefault();drawing=true;ink=true;current=[point(event)];strokes.push(current);try{signature.setPointerCapture(event.pointerId)}catch{}queueSignature()});
 signature.addEventListener('pointermove',event=>{if(drawing&&current&&current.length<1000){current.push(point(event));queueSignature()}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(name=>signature.addEventListener(name,()=>{drawing=false;current=null}));
 $('hd-heart').addEventListener('click',()=>{if(strokes.length>=40)return;const stroke=[];for(let i=0;i<=75;i++){const t=i/75*Math.PI*2,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);stroke.push([310+x*4.5,115-y*4.5])}strokes.push(stroke);ink=true;renderSignature();$('hd-signature-status').textContent='A little heart, made with love.'});
 $('hd-glow').addEventListener('click',()=>{glow=!glow;renderSignature();$('hd-glow').setAttribute('aria-pressed',String(glow));$('hd-signature-status').textContent=glow?'Your drawing is glowing.':'Glow turned off.'});
 $('hd-clear').addEventListener('click',()=>{strokes.length=0;ink=false;renderSignature();$('hd-signature-status').textContent=''});
 function saveBlob(blob,name){if(!blob)return false;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;root.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1500);return true}
 function saveCanvas(canvas,name,feedback){try{canvas.toBlob(blob=>{if(saveBlob(blob,name))feedback.textContent='Your keepsake is ready to save.';else feedback.textContent='This browser could not create the image.'},'image/png')}catch{feedback.textContent='Image saving is not available in this browser.'}}
 $('hd-signature-save').addEventListener('click',()=>{if(ink)saveCanvas(signature,'harshini-signature.png',$('hd-signature-status'))});
 // Custom birthday poster – lazy photo loading and one raster draw per explicit change.
 const poster=$('hd-poster'),pc=poster.getContext('2d');
 let posterStyle='night',posterImage=null,posterPath='',photoReady=false;
 function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 function drawPoster(){
  if(!pc)return;const rose=posterStyle==='rose',gradient=pc.createLinearGradient(0,0,600,800);gradient.addColorStop(0,rose?'#854760':'#342144');gradient.addColorStop(1,rose?'#38212d':'#151021');pc.fillStyle=gradient;pc.fillRect(0,0,600,800);pc.strokeStyle='#e8c18a';pc.lineWidth=2;roundRect(pc,18,18,564,764,17);pc.stroke();
  pc.textAlign='center';pc.fillStyle='#f6d2a2';pc.font='18px Georgia';pc.fillText('A DAY TO REMEMBER',300,64);pc.fillStyle='#fff5e8';pc.font='38px Georgia';pc.fillText('Happy Birthday',300,111);pc.font='64px Georgia';pc.fillText('Harshini',300,177);
  const x=100,y=210,w=400,h=430;pc.save();roundRect(pc,x,y,w,h,24);pc.clip();pc.fillStyle='#2f243b';pc.fillRect(x,y,w,h);
  if(photoReady&&posterImage){const k=Math.min(w/posterImage.naturalWidth,h/posterImage.naturalHeight),dw=posterImage.naturalWidth*k,dh=posterImage.naturalHeight*k;pc.drawImage(posterImage,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
  pc.restore();pc.strokeStyle='#e5c29b';pc.lineWidth=3;roundRect(pc,x,y,w,h,24);pc.stroke();pc.fillStyle='#f6d2a2';pc.font='26px Georgia';pc.fillText('Beyond Memories',300,707);pc.fillStyle='#fff0e5';pc.font='17px Georgia';pc.fillText('May your next chapter shine.',300,742);
  for(let i=0;i<17;i++){pc.globalAlpha=.45;pc.fillStyle='#ffe2ad';pc.beginPath();pc.arc(42+(i*97)%515,195+(i*59)%475,i%3===0?2.2:1,0,Math.PI*2);pc.fill()}pc.globalAlpha=1;
 }
 function loadPosterPhoto(){
  if(!pc)return;const photo=photos[Number($('hd-poster-memory').value)||0];if(posterPath===photo.src&&photoReady){drawPoster();return}
  posterPath=photo.src;photoReady=false;$('hd-download').disabled=true;const image=new Image();posterImage=image;image.decoding='async';drawPoster();
  image.onload=()=>{if(posterImage!==image)return;photoReady=true;drawPoster();$('hd-download').disabled=false;$('hd-poster-status').textContent=''};
  image.onerror=()=>{if(posterImage===image)$('hd-poster-status').textContent='This photo could not be loaded. Choose another photo.'};image.src=photo.src;
 }
 function posterTheme(value){posterStyle=value;$('hd-poster-night').setAttribute('aria-pressed',String(value==='night'));$('hd-poster-rose').setAttribute('aria-pressed',String(value==='rose'));drawPoster()}
 $('hd-poster-memory').addEventListener('change',loadPosterPhoto);$('hd-poster-night').addEventListener('click',()=>posterTheme('night'));$('hd-poster-rose').addEventListener('click',()=>posterTheme('rose'));
 $('hd-download').addEventListener('click',()=>{if(photoReady)saveCanvas(poster,'harshini-birthday-poster.png',$('hd-poster-status'))});
 // A local, user-controlled time capsule. No server, no encryption claim.
 let capsule=null;try{const saved=JSON.parse(localStorage.getItem('harshini-birthday-capsule')||'null');if(saved&&typeof saved.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(saved.date)&&typeof saved.note==='string')capsule={date:saved.date,note:saved.note.slice(0,500)}}catch{}
 function localDay(){const now=new Date();return String(now.getFullYear()).padStart(4,'0')+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')}
 $('hd-capsule-date').min=localDay();
 function syncCapsule(){
  const sealed=Boolean(capsule),ready=sealed&&localDay()>=capsule.date;
  $('hd-capsule-open').hidden=!sealed;$('hd-capsule-open').disabled=!ready;$('hd-capsule-save').hidden=!sealed;$('hd-capsule-clear').hidden=!sealed;
  $('hd-capsule-message').hidden=true;$('hd-capsule-message').textContent='';$('hd-seal').textContent=sealed?'Replace capsule':'Seal the capsule';
  $('hd-capsule-status').textContent=sealed?(ready?'Your opening date has arrived. Open your letter.':'Capsule sealed for '+capsule.date+'. Keep a private copy if you want to preserve it.'): '';
  if(sealed)$('hd-capsule-date').value=capsule.date;
 }
 $('hd-seal').addEventListener('click',()=>{
  const date=$('hd-capsule-date').value,note=$('hd-capsule-text').value.trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<localDay()||!note){$('hd-capsule-status').textContent='Choose today or a future opening date and write a message.';return}
  capsule={date,note};let stored=true;try{localStorage.setItem('harshini-birthday-capsule',JSON.stringify(capsule))}catch{stored=false}
  $('hd-capsule-text').value='';syncCapsule();if(!stored)$('hd-capsule-status').textContent+=' This browser cannot store it across reloads; save a private copy.';
 });
 $('hd-capsule-open').addEventListener('click',()=>{if(capsule&&localDay()>=capsule.date){$('hd-capsule-message').textContent=capsule.note;$('hd-capsule-message').hidden=false}});
 $('hd-capsule-save').addEventListener('click',()=>{if(capsule)saveBlob(new Blob(['Open on '+capsule.date+'\n\nDear future me,\n'+capsule.note],{type:'text/plain'}),'harshini-time-capsule.txt')});
 $('hd-capsule-clear').addEventListener('click',()=>{capsule=null;try{localStorage.removeItem('harshini-birthday-capsule')}catch{}$('hd-capsule-date').value='';$('hd-capsule-text').value='';syncCapsule()});
 // The passport's stamps reflect actual chapter visits, not artificially clicked badges.
 const stampLabels=['Welcome','Memories','Film','Moments','Quiz','Wish'],stampSymbols=['✦','◈','▶','♫','?','♡'];
 function updatePassport(){
  root.querySelectorAll('[data-stamp]').forEach(button=>{const index=Number(button.dataset.stamp),earned=visitedChapters.has(index);button.setAttribute('data-earned',String(earned));button.setAttribute('aria-label','Visit '+stampLabels[index]+(earned?' — stamp earned':''))});
  $('hd-count').textContent=visitedChapters.size===slides.length?'Passport complete!':visitedChapters.size+' of '+slides.length+' stamps';$('hd-progress-fill').style.width=(visitedChapters.size/slides.length*100)+'%';
 }
 onPassportChange=updatePassport;updatePassport();
 root.querySelectorAll('[data-stamp]').forEach(button=>button.addEventListener('click',()=>jumpFromStudio(Number(button.dataset.stamp))));
 $('hd-passport-save').addEventListener('click',()=>{
  const pass=document.createElement('canvas');pass.width=720;pass.height=500;const g=pass.getContext('2d');if(!g){$('hd-passport-status').textContent='Image generation is unavailable.';return}
  const grad=g.createLinearGradient(0,0,720,500);grad.addColorStop(0,'#423050');grad.addColorStop(1,'#1b142b');g.fillStyle=grad;g.fillRect(0,0,720,500);g.strokeStyle='#d7b98c';g.lineWidth=2;roundRect(g,14,14,692,472,17);g.stroke();g.textAlign='center';g.fillStyle='#f4dbbc';g.font='19px Georgia';g.fillText('BIRTHDAY MEMORY PASSPORT',360,51);g.fillStyle='#fff3e7';g.font='49px Georgia';g.fillText('Harshini',360,105);
  stampLabels.forEach((label,i)=>{const earned=visitedChapters.has(i),x=122+(i%3)*238,y=190+Math.floor(i/3)*140;g.strokeStyle=earned?'#edce9d':'#776883';g.lineWidth=2;g.beginPath();g.arc(x,y,48,0,Math.PI*2);g.stroke();g.fillStyle=earned?'#f9d9a4':'#9b8ca7';g.font='35px Georgia';g.fillText(stampSymbols[i],x,y+13);g.font='18px Georgia';g.fillText(label,x,y+72)});
  g.fillStyle='#e9ceae';g.font='17px Georgia';g.fillText(visitedChapters.size+' of '+slides.length+' chapters explored',360,458);saveCanvas(pass,'harshini-memory-passport.png',$('hd-passport-status'));
 });
 $('hd-restore-memory').addEventListener('change',()=>setPanelPhoto('restore',photos[Number($('hd-restore-memory').value)||0]));
 $('hd-range').addEventListener('input',event=>$('hd-restore').style.setProperty('--split',event.target.value+'%'));
})();

/* The cinematic edition runs animations solely on explicit interaction. */
(function initCinematicEdition(){
 const dialog=byId('premium-dialog'),panels=[...dialog.querySelectorAll('[data-premium-panel]')],close=byId('premium-close');
 let opener=null,selected='',creditTimer=0,creditRunning=false,creditIndex=0,roseReady=false,starCount=0;
 const photoList=[{src:'assets/hero.jpg',alt:'Portrait of Harshini',title:'Happy Birthday, Harshini',text:'A day made just for you.'},...memories];
 const sculpture=byId('rose-sculpture'),bloom=byId('rose-bloom'),turnRose=byId('rose-turn');
 const scatter=[[-108,-72,9],[0,-84,-6],[108,-72,8],[-108,18,-7],[0,1,6],[108,18,-8],[-67,85,-6],[67,85,9]];
 function setupRose(){
  if(roseReady)return;roseReady=true;
  const makePetal=(photo,angle,radius,fold,index,kind='')=>{
   const petal=document.createElement('figure'),img=document.createElement('img');
   petal.className='rose-petal '+kind;petal.style.setProperty('--angle',angle+'deg');petal.style.setProperty('--radius',radius+'%');petal.style.setProperty('--fold',fold+'deg');
   petal.style.setProperty('--petal-delay',(index%8)*24+'ms');
   const [x,y,tilt]=scatter[index%8];petal.style.setProperty('--scatter-x',x+'%');petal.style.setProperty('--scatter-y',y+'%');petal.style.setProperty('--scatter-tilt',tilt+'deg');
   img.src=photo.src;img.alt='';img.decoding='async';img.draggable=false;petal.append(img);sculpture.append(petal);
  };
  photoList.forEach((photo,i)=>makePetal(photo,i*45-7,-68,12+(i%2)*8,i));
  [1,4,5,2,6].forEach((idx,i)=>makePetal(photoList[idx],i*72+15,-46,20,i+8,'inner'));
  makePetal(photoList[0],0,0,0,13,'center');
 }
 function setBloom(value){
  sculpture.classList.toggle('is-bloomed',value);bloom.setAttribute('aria-pressed',String(value));bloom.textContent=value?'Separate the petals':'Bloom the rose';turnRose.disabled=!value;
  if(!value){sculpture.classList.remove('is-turned');turnRose.textContent='Turn the rose';turnRose.setAttribute('aria-pressed','false')}
  byId('rose-status').textContent=value?'Eight memories, one beautiful rose.':'The photographs are ready to bloom.';
 }
 bloom.addEventListener('click',()=>setBloom(!sculpture.classList.contains('is-bloomed')));
 turnRose.addEventListener('click',()=>{if(turnRose.disabled)return;const turned=!sculpture.classList.contains('is-turned');sculpture.classList.toggle('is-turned',turned);turnRose.setAttribute('aria-pressed',String(turned));turnRose.textContent=turned?'Face the rose':'Turn the rose'});
 const coords=[[50,24],[27,13],[12,36],[29,65],[50,85],[71,65],[88,36],[73,13]];
 const stageStars=byId('star-frame'),letterHolder=byId('star-name'),starButtons=[],starLines=[],letters=[];
 coords.forEach(([x,y],i)=>{
  const [nx,ny]=coords[(i+1)%coords.length],dx=(nx-x)*1.5,dy=ny-y;
  const line=document.createElement('span');line.className='star-line';line.style.left=x+'%';line.style.top=y+'%';line.style.width=(Math.hypot(dx,dy)/1.5)+'%';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';stageStars.append(line);starLines.push(line);
 });
 coords.forEach(([x,y],i)=>{
  const button=document.createElement('button');button.className='star-node';button.type='button';button.style.left=x+'%';button.style.top=y+'%';button.textContent=String(i+1);button.setAttribute('aria-label','Star '+(i+1));button.setAttribute('aria-pressed','false');stageStars.append(button);starButtons.push(button);
  button.addEventListener('click',()=>{if(i===starCount){const photo=photoList[i];starCount++;byId('star-memory').hidden=false;byId('star-photo').src=photo.src;byId('star-photo').alt=photo.alt;byId('star-memory-title').textContent=photo.title;byId('star-memory-text').textContent=photo.text;renderStars();byId('star-status').textContent=starCount===coords.length?'Harshini — your constellation is complete.':'Connected '+starCount+' of 8. Choose star '+(starCount+1)+'.'}else if(i>=starCount)byId('star-status').textContent='Choose star '+(starCount+1)+' next.'});
  const letter=document.createElement('span');letter.textContent='HARSHINI'[i];letterHolder.append(letter);letters.push(letter);
 });
 function renderStars(){
  starButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i<starCount));b.classList.toggle('is-next',i===starCount);letters[i].classList.toggle('is-connected',i<starCount)});
  starLines.forEach((line,i)=>line.classList.toggle('is-connected',i<starCount-1||starCount===coords.length));
 }
 function resetStars(){starCount=0;byId('star-memory').hidden=true;byId('star-photo').removeAttribute('src');renderStars();byId('star-status').textContent='Choose star 1 to begin.'}
 byId('stars-reset').addEventListener('click',()=>{resetStars();starButtons[0].focus({preventScroll:true})});renderStars();
 const creditCards=[
  {photo:photoList[0],label:'Starring',title:'Harshini',text:'The reason for this little celebration.'},
  {photo:photoList[3],label:'Featuring',title:'The people who feel like home',text:'Every smile is a memory worth keeping.'},
  {photo:photoList[5],label:'Made with love',title:'From your best friend',text:'Always cheering for you, in every chapter.'},
  {photo:photoList[7],label:'And the story continues',title:'Happy Birthday, Harshini',text:'May your next chapter shine even brighter.'}
 ];
 const creditFrame=byId('credits-frame'),creditPlay=byId('credits-play'),creditPrev=byId('credits-prev'),creditNext=byId('credits-next'),creditProgress=[...byId('credits-progress').children];
 function stopCredits(){window.clearTimeout(creditTimer);creditTimer=0;creditRunning=false;creditPlay.textContent=creditIndex===creditCards.length-1?'Play again':'Play credits'}
 function showCredit(i,animate=true){
  creditIndex=Math.max(0,Math.min(creditCards.length-1,i));const c=creditCards[creditIndex],img=byId('credits-photo');img.src=c.photo.src;img.alt=c.photo.alt;
  byId('credits-kicker').textContent=c.label;byId('credits-card-title').textContent=c.title;byId('credits-text').textContent=c.text;creditProgress.forEach((el,j)=>el.classList.toggle('is-current',j<=creditIndex));
  creditPrev.disabled=creditIndex===0;creditNext.disabled=creditIndex===creditCards.length-1;if(!creditRunning)creditPlay.textContent=creditIndex===creditCards.length-1?'Play again':'Play credits';
  byId('credits-status').textContent='Scene '+(creditIndex+1)+' of '+creditCards.length;
  if(animate&&!reducedMotion.matches){creditFrame.classList.remove('is-entering');void creditFrame.offsetWidth;creditFrame.classList.add('is-entering')}
 }
 function scheduleCredits(){
  window.clearTimeout(creditTimer);if(!creditRunning||document.hidden||!premiumOpen||selected!=='credits')return;
  creditTimer=window.setTimeout(()=>{if(!creditRunning)return;if(creditIndex>=creditCards.length-1){stopCredits();byId('credits-status').textContent='The end — until the next memory.';return}showCredit(creditIndex+1);scheduleCredits()},3000);
 }
 function playCredits(){if(creditIndex===creditCards.length-1)showCredit(0);creditRunning=true;creditPlay.textContent='Pause';scheduleCredits()}
 creditPlay.addEventListener('click',()=>{if(creditRunning)stopCredits();else playCredits()});
 creditPrev.addEventListener('click',()=>{stopCredits();showCredit(creditIndex-1)});creditNext.addEventListener('click',()=>{stopCredits();showCredit(creditIndex+1)});
 byId('credits-replay').addEventListener('click',()=>{stopCredits();showCredit(0);if(!reducedMotion.matches)playCredits()});
 /* Crystal portrait, living album and a finite grand celebration. */
 const crystalFrame=byId('crystal-frame'),crystalMosaic=byId('crystal-mosaic'),crystalButton=byId('crystal-assemble');
 let crystalReady=false,crystalAssembled=false;
 function setupCrystal(){
  if(crystalReady)return;crystalReady=true;
  const crystalPhoto=byId('crystal-portrait');crystalPhoto.src=photoList[0].src;crystalPhoto.alt=photoList[0].alt;
  for(let row=0;row<4;row++){for(let col=0;col<3;col++){
   const i=row*3+col,tile=document.createElement('span');tile.className='crystal-tile';tile.setAttribute('aria-hidden','true');
   const dx=(col-1)*(36+(i%3)*7)+(i%2?11:-9),dy=(row-1.5)*(23+(i%4)*2)+(i%2?5:-5);
   tile.style.setProperty('--tile-left',(col*100/3)+'%');tile.style.setProperty('--tile-top',(row*25)+'%');
   tile.style.setProperty('--tile-bg-x',(col*50)+'%');tile.style.setProperty('--tile-bg-y',(row*100/3)+'%');
   tile.style.setProperty('--tile-x',dx+'%');tile.style.setProperty('--tile-y',dy+'%');
   tile.style.setProperty('--tile-r',((i%2?1:-1)*(9+i%5*4))+'deg');tile.style.setProperty('--tile-yaw',((i%2?1:-1)*(14+i%3*7))+'deg');tile.style.setProperty('--tile-delay',(i%6*28)+'ms');
   crystalMosaic.append(tile);
  }}
 }
 function setCrystal(value){
  crystalAssembled=value;crystalFrame.classList.toggle('is-assembled',value);crystalButton.setAttribute('aria-pressed',String(value));
  crystalButton.textContent=value?'Scatter the crystals':'Assemble the portrait';
  byId('crystal-status').textContent=value?'Your beautiful original portrait, revealed.':'The crystals are waiting to find their place.';
 }
 crystalButton.addEventListener('click',()=>setCrystal(!crystalAssembled));
 const albumFrame=byId('album-frame'),albumLeaf=byId('album-leaf'),albumPrev=byId('album-prev'),albumNext=byId('album-next'),albumSpreadCount=Math.ceil(photoList.length/2);
 let albumSpread=0,albumTarget=null,albumTimer=0,albumTouch=null;
 function setAlbumPhoto(side,photo,accessible=true){
  const img=byId('album-'+side+'-img'),caption=byId('album-'+side+'-caption');
  img.src=photo.src;img.alt=accessible?photo.alt:'';caption.textContent=photo.title;
 }
 function albumPair(spread){return[photoList[spread*2],photoList[spread*2+1]||photoList[spread*2]]}
 function updateAlbumControls(){
  const turning=albumTarget!==null;albumPrev.disabled=turning||albumSpread===0;albumNext.disabled=turning||albumSpread===albumSpreadCount-1;
  byId('album-count').textContent=turning?'Turning the page…':'Spread '+(albumSpread+1)+' of '+albumSpreadCount;
 }
 function showAlbum(spread){
  albumSpread=Math.max(0,Math.min(albumSpreadCount-1,spread));const pair=albumPair(albumSpread);
  setAlbumPhoto('left',pair[0]);setAlbumPhoto('right',pair[1]);updateAlbumControls();
 }
 function finishAlbumTurn(){
  window.clearTimeout(albumTimer);albumTimer=0;
  if(albumTarget===null)return;
  const next=albumTarget;albumTarget=null;albumLeaf.classList.remove('is-turning','is-backward');showAlbum(next);
 }
 function turnAlbum(direction){
  if(albumTarget!==null)return;const next=albumSpread+direction;if(next<0||next>=albumSpreadCount)return;
  if(reducedMotion.matches||document.hidden){showAlbum(next);return}
  const current=albumPair(albumSpread),incoming=albumPair(next),forward=direction>0;
  setAlbumPhoto('front',current[forward?1:0],false);setAlbumPhoto('back',incoming[forward?0:1],false);
  setAlbumPhoto(forward?'right':'left',incoming[forward?1:0]);
  albumTarget=next;updateAlbumControls();albumLeaf.classList.toggle('is-backward',!forward);albumLeaf.classList.add('is-turning');
  albumTimer=window.setTimeout(finishAlbumTurn,720);
 }
 albumPrev.addEventListener('click',()=>turnAlbum(-1));albumNext.addEventListener('click',()=>turnAlbum(1));
 albumLeaf.addEventListener('animationend',event=>{if(event.target===albumLeaf)finishAlbumTurn()});
 albumFrame.addEventListener('pointerdown',event=>{if(event.pointerType==='touch'||event.pointerType==='pen'){albumTouch=[event.clientX,event.clientY]}},{passive:true});
 albumFrame.addEventListener('pointerup',event=>{if(!albumTouch)return;const dx=event.clientX-albumTouch[0],dy=event.clientY-albumTouch[1];albumTouch=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)turnAlbum(dx<0?1:-1)},{passive:true});
 albumFrame.addEventListener('pointercancel',()=>{albumTouch=null},{passive:true});
 dialog.addEventListener('keydown',event=>{if(selected==='album'&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();turnAlbum(event.key==='ArrowLeft'?-1:1)}});
 const grandFrame=byId('grand-frame'),grandParticles=byId('grand-particles'),grandButton=byId('grand-play');
 let grandTimer=0;
 function stopGrand(){
  window.clearTimeout(grandTimer);grandTimer=0;grandParticles.replaceChildren();grandFrame.classList.remove('is-celebrating');grandButton.disabled=false;
 }
 function launchGrand(){
  stopGrand();const image=byId('grand-picture');image.src=photoList[0].src;image.alt=photoList[0].alt;
  byId('grand-status').textContent='Happy birthday, Harshini!';
  if(reducedMotion.matches||document.hidden)return;
  const specs=lowPower?[[20,22],[80,28]]:[[20,22],[80,28],[51,16]],sparkCount=lowPower?9:12;
  specs.forEach(([x,y],burstIndex)=>{
   const burst=document.createElement('span');burst.className='grand-burst';burst.style.setProperty('--burst-x',x+'%');burst.style.setProperty('--burst-y',y+'%');
   for(let i=0;i<sparkCount;i++){
    const spark=document.createElement('i');spark.className='grand-spark';spark.style.setProperty('--spark-a',(i*360/sparkCount+burstIndex*10)+'deg');spark.style.setProperty('--spark-radius',(-(lowPower?33:49)-(i%3)*10)+'px');spark.style.setProperty('--spark-delay',(burstIndex*160+i%3*22)+'ms');burst.append(spark);
   }
   grandParticles.append(burst);
  });
  const petalCount=lowPower?7:12;
  for(let i=0;i<petalCount;i++){
   const petal=document.createElement('i');petal.className='grand-petal';petal.style.setProperty('--petal-x',(5+(i*19)%91)+'%');petal.style.setProperty('--petal-r',(i*67%360)+'deg');petal.style.setProperty('--petal-wait',(i%5*90)+'ms');petal.style.setProperty('--petal-drift',((i%2?1:-1)*(10+i*3))+'px');grandParticles.append(petal);
  }
  grandFrame.classList.add('is-celebrating');grandButton.disabled=true;
  grandTimer=window.setTimeout(()=>{stopGrand();byId('grand-status').textContent='Happy birthday, Harshini! Celebrate again whenever you like.'},2850);
 }
 grandButton.addEventListener('click',launchGrand);

 function openPremium(name,trigger){
  if(premiumOpen||!panels.some(p=>p.dataset.premiumPanel===name))return;
  if(theaterOpen)closeMemoryTheater();if(chapterMenuOpen)setChapterMenu(false);
  opener=trigger;selected=name;premiumOpen=true;document.documentElement.classList.add('premium-open');
  pauseAutomaticClip();allBirthdayVideos.forEach(video=>{if(!video.paused)video.pause()});syncGallery();scrollMotionListeners.forEach(fn=>fn());
  panels.forEach(panel=>panel.hidden=panel.dataset.premiumPanel!==name);
  if(name==='rose')setupRose();
  if(name==='crystal'){setupCrystal();setCrystal(false)}
  if(name==='album'){finishAlbumTurn();showAlbum(0)}
  if(name==='finale'){const image=byId('grand-picture');image.src=photoList[0].src;image.alt=photoList[0].alt}
  if(name==='stars')resetStars();
  if(name==='credits'){stopCredits();showCredit(0,false)}
  if(typeof dialog.showModal==='function'){try{dialog.showModal()}catch{dialog.setAttribute('open','')}}else dialog.setAttribute('open','');
  dialog.scrollTop=0;close.focus({preventScroll:true});
  if(name==='credits'&&!reducedMotion.matches)playCredits();
  if(name==='finale')launchGrand();
 }
 function finishClose(){
  if(!premiumOpen)return;finishAlbumTurn();stopGrand();premiumOpen=false;stopCredits();document.documentElement.classList.remove('premium-open');
  syncGallery();scrollMotionListeners.forEach(fn=>fn());syncClipPlayback();if(opener)opener.focus({preventScroll:true});
 }
 function closePremium(){if(dialog.open&&typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');finishClose()}
 document.querySelectorAll('[data-premium]').forEach(button=>button.addEventListener('click',()=>openPremium(button.dataset.premium,button)));
 close.addEventListener('click',closePremium);dialog.addEventListener('cancel',event=>{event.preventDefault();closePremium()});dialog.addEventListener('close',finishClose);
 dialog.addEventListener('click',event=>{if(event.target===dialog)closePremium()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCredits();finishAlbumTurn();stopGrand()}});
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){stopCredits();finishAlbumTurn();stopGrand()}});
})();

/* A single, interruptible floral entrance; the actual name is always present. */
(function initFloralName(){
 const target=byId('floral-name'),cover=byId('welcome');
 if(!target||!cover||reducedMotion.matches)return;
 let entered=false,visible=false,bloomTimer=0;
 function cancelBloom(){window.clearTimeout(bloomTimer);bloomTimer=0;target.classList.remove('is-flowering')}
 function startBloom(){
  if(entered||!visible||scrolling||premiumOpen||studioOpen||document.hidden||reducedMotion.matches)return;
  entered=true;target.classList.add('is-flowering');bloomTimer=window.setTimeout(cancelBloom,1500);
 }
 new IntersectionObserver(entries=>{
  visible=entries.some(entry=>entry.isIntersecting);
  if(visible)startBloom();else{entered=false;cancelBloom()}
 },{threshold:.26}).observe(cover);
 onScrollMotion(()=>{if(scrolling||premiumOpen||studioOpen)cancelBloom();else startBloom()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBloom();else startBloom()});
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)cancelBloom()});
})();

