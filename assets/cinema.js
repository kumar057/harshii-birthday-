/* Cinematic experiences — loaded on first interaction. */
export function initCinematicEdition(){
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
 close.addEventListener('click',closePremium);dialog.addEventListener('cancel',event=>{event.preventDefault();closePremium()});dialog.addEventListener('close',finishClose);
 dialog.addEventListener('click',event=>{if(event.target===dialog)closePremium()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCredits();finishAlbumTurn();stopGrand()}});
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){stopCredits();finishAlbumTurn();stopGrand()}});
 return openPremium;
}
