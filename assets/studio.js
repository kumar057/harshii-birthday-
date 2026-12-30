/* Birthday studio — loaded on first interaction. */
export function initBirthdayStudio(){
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
 return openStudio;
}
