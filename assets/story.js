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
// Fetch and initialize interactive experiences only on first use.
try{if(localStorage.getItem('harshini-birthday-theme')==='day')document.documentElement.setAttribute('data-birthday-theme','day')}catch{}
let studioPromise=null,cinemaPromise=null;
const experienceStatus=byId('experience-load-status');
function loadExperience(kind){
 if(kind==='studio'){
  if(!studioPromise)studioPromise=import('./studio.js').then(module=>module.initBirthdayStudio()).catch(error=>{studioPromise=null;throw error});
  return studioPromise;
 }
 if(!cinemaPromise)cinemaPromise=import('./cinema.js').then(module=>module.initCinematicEdition()).catch(error=>{cinemaPromise=null;throw error});
 return cinemaPromise;
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-studio-tab],[data-premium]');
 if(!button||button.getAttribute('aria-busy')==='true')return;
 const kind=button.hasAttribute('data-studio-tab')?'studio':'cinema';
 button.setAttribute('aria-busy','true');experienceStatus.hidden=true;
 try{
  const open=await loadExperience(kind);
  if(typeof open!=='function')throw Error('Experience unavailable');
  open(kind==='studio'?button.dataset.studioTab:button.dataset.premium,button);
 }catch(error){
  console.error('Unable to load birthday experience',error);
  experienceStatus.textContent='This experience could not load. Please try the button again.';experienceStatus.hidden=false;
 }finally{button.removeAttribute('aria-busy')}
});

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

