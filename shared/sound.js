/* ================= 공통 효과음 =================
   배경음 없이 짧은 효과음만 코드로 만든다. 소리 켬/끔은 한곳에서
   관리하고(localStorage, 손상 시 켬으로 복구), 게임별 기존 소리
   토글을 눌러도 이 설정과 맞춰진다. */
var BangSnd=(function(){
  var KEY='bangatgan:sound';
  var ctx=null;
  var on=true;
  try{ on=localStorage.getItem(KEY)!=='0'; }catch(e){ on=true; }
  function save(){ try{ localStorage.setItem(KEY,on?'1':'0'); }catch(e){} }
  function ac(){
    if(!on) return null;
    try{
      if(!ctx){
        var AC=window.AudioContext||window.webkitAudioContext;
        if(!AC) return null;
        ctx=new AC();
      }
      if(ctx.state==='suspended') ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }
  function tone(freq,dur,type,vol,delay,slide){
    var c=ac(); if(!c) return;
    var t=c.currentTime+(delay||0);
    var o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';
    o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(vol||0.12,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t+dur+0.02);
  }
  function noise(dur,freq,vol,delay,type){
    var c=ac(); if(!c) return;
    var t=c.currentTime+(delay||0);
    var len=Math.max(1,Math.floor(c.sampleRate*dur));
    var buf=c.createBuffer(1,len,c.sampleRate);
    var d=buf.getChannelData(0);
    for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
    var src=c.createBufferSource(); src.buffer=buf;
    var f=c.createBiquadFilter(); f.type=type||'bandpass'; f.frequency.value=freq||1200;
    var g=c.createGain(); g.gain.setValueAtTime(vol||0.15,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(t);
  }
  function jingle(base){
    [0,4,7,12].forEach(function(s,i){
      tone((base||1568)*Math.pow(2,s/12),0.22,'triangle',0.10,i*0.07);
    });
    noise(0.18,5200,0.05,0,'highpass');
  }
  function play(kind){
    if(!on) return;
    try{
      if(kind==='tap'){ tone(740,0.06,'triangle',0.07,0,520); noise(0.03,2400,0.04); }
      else if(kind==='win'){
        [523,659,784,1047,1319].forEach(function(f,i){ tone(f,0.34,'triangle',0.13,i*0.12); });
        tone(262,0.6,'triangle',0.08,0.48); tone(523,0.6,'triangle',0.08,0.48);
        noise(0.35,6000,0.04,0.36,'highpass');
      }
      else if(kind==='jingle') jingle(1568);
      else if(kind==='thud'){ tone(180,0.13,'sine',0.20,0,90); noise(0.07,500,0.16,0,'lowpass'); }
      else if(kind==='flip'){ noise(0.14,2600,0.16,0,'highpass'); tone(620,0.10,'triangle',0.07,0.05,880); }
      else if(kind==='card'){ noise(0.10,3200,0.14,0,'highpass'); tone(520,0.07,'triangle',0.06,0.03); }
      else if(kind==='reveal'){ noise(0.06,1800,0.18); tone(340,0.10,'triangle',0.14,0.02,220); }
      else if(kind==='tile'){ tone(1350,0.06,'triangle',0.10); noise(0.04,3600,0.08); }
      else if(kind==='discard'){ tone(980,0.07,'triangle',0.12,0,620); noise(0.05,2800,0.12); }
      else if(kind==='shuffle'){
        for(var i=0;i<9;i++) noise(0.07,1400+Math.random()*1600,0.13,i*0.075);
      }
      else if(kind==='ron'){
        tone(392,0.16,'square',0.08); tone(392,0.16,'square',0.08,0.16);
        tone(784,0.34,'triangle',0.14,0.32); jingle(1175);
      }
      else if(kind==='tsumo'){
        [659,784,988,1319].forEach(function(f,i){ tone(f,0.26,'triangle',0.13,i*0.10); });
        jingle(1568);
      }
    }catch(e){ /* 소리는 없어도 게임 진행에 영향 없음 */ }
  }
  var btn=null;
  function paint(){
    if(!btn) return;
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '+
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
      '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/>'+
      (on?'<path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>'
         :'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';
    btn.title=on?'소리 끄기':'소리 켜기';
    btn.setAttribute('aria-pressed',on?'true':'false');
    btn.setAttribute('aria-label',on?'소리 끄기':'소리 켜기');
  }
  function set(v,announce){
    on=!!v; save(); paint();
    if(on&&announce) play('tap');
  }
  function mount(){
    if(document.querySelector('.bang-snd-btn,#ytSoundBtn')) return;
    var host=document.querySelector('.backbar')||document.querySelector('header.top');
    if(!host) return;
    btn=document.createElement('button');
    btn.type='button';
    btn.className='bang-snd-btn';
    btn.addEventListener('click',function(){ set(!on,true); });
    paint();
    host.appendChild(btn);
  }
  /* 공통 버튼 톡 소리. 타일·카드·주사위·보드 칸은 게임 쪽 소리가 따로 있어 건너뛴다. */
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button,a.chip,.chip,.card');
    if(!b||b.disabled) return;
    if(b.classList.contains('bang-snd-btn')) return;
    var label=(b.textContent||'')+' '+(b.getAttribute('aria-label')||'');
    if(/소리/.test(label)){
      /* 게임별 기존 토글과 공통 설정을 맞춘다 (다시 그려진 뒤 상태 확인) */
      setTimeout(function(){
        var cur=document.getElementById(b.id)||b;
        var pressed=cur.getAttribute&&cur.getAttribute('aria-pressed');
        if(pressed==='true'||pressed==='false') set(pressed==='true',false);
        else if(/켜짐|켬/.test(cur.textContent||'')) set(true,false);
        else if(/꺼짐|끔/.test(cur.textContent||'')) set(false,false);
      },0);
      return;
    }
    if(b.closest('[data-su],[data-die],[data-cat],[id^="ccOct"],.dv-tile-btn,.mjx-hand,.om-cell,.ch-sq,.jg-point')) return;
    if(/(^|\s)(dv-tile|su-card|cc-oct|yt-die|gs-card|sd-card|ip-card|cp-card)(\s|$)/.test(b.className||'')) return;
    play('tap');
  });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount);
  else mount();
  return {
    play:play, set:set,
    get on(){ return on; }
  };
})();
