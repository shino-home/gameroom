/* ================= shared ================= */
function $(id){ return document.getElementById(id); }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; } return a; }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
/* 확인 팝업 본문: 온점 뒤에서 줄을 나눈다 (문장 중간에서 지저분하게 꺾이지 않게) */
function sentenceBreaks(s){ return String(s).replace(/\. /g,'.<br>'); }

var toastTimer=null;
function showToast(msg){
  var t=$('toast'); if(!t) return; t.textContent=msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ t.classList.remove('show'); },3200);
}
/* 멀티 연동 시 점검: 닉네임 등 외부 문자열을 넣는 innerHTML 출력부 */
function showOverlay(html){ var b=$('overlayBox'),o=$('overlay'); if(!b||!o) return; b.innerHTML=html; o.hidden=false; }
function hideOverlay(){ var b=$('overlayBox'),o=$('overlay'); if(o) o.hidden=true; if(b) b.innerHTML=''; }

var currentView='hub';
function showView(name){
  if(name==='hub'){ location.assign('../../../'+(location.search==='?lab' ? '?lab' : '')); return; }
  currentView=name;
  var view=document.querySelector('body > [id^="view"]'); if(view) view.hidden=false;
  hideOverlay();
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>showView('hub')));
function wireSeg(id,onChange){
  var box=$(id); if(!box) return;
  box.addEventListener('click',function(e){
    var btn=e.target.closest('button'); if(!btn) return;
    box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed','false'); });
    btn.setAttribute('aria-pressed','true');
    onChange(btn.dataset.v);
  });
}
function segVal(id){ var box=$(id); if(!box) return null; var b=box.querySelector('[aria-pressed="true"]'); return b?b.dataset.v:null; }


// 뒤로 가기 캐시가 종료한 판과 AI 타이머를 되살리지 않도록 한다.
window.addEventListener("pageshow", e=>{ if(e.persisted) location.reload(); });
