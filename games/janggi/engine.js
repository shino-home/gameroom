/* ================= 장기 ================= */
// 초(cho)=대문자, 아래쪽, 선공 / 한(han)=소문자, 위쪽. 판 9열×10행, idx=r*9+f (r0=한 진영 맨 위)
var JG_VAL={k:100000,a:300,e:300,h:500,c:700,r:1300,p:200};
var JG_NAME={k:'궁',a:'사',e:'상',h:'마',c:'포',r:'차',p:'졸'};
var JG_HAN_NAME={k:'궁',a:'사',e:'상',h:'마',c:'포',r:'차',p:'병'};
function jgSide(p){ return p===p.toUpperCase()?'cho':'han'; }
function jgOpp(s){ return s==='cho'?'han':'cho'; }
function jgIn(f,r){ return f>=0&&f<9&&r>=0&&r<10; }
function jgPalaceOf(f,r){
  if(f>=3&&f<=5&&r>=0&&r<=2)return 'han';
  if(f>=3&&f<=5&&r>=7&&r<=9)return 'cho';
  return null;
}
function jgInitState(arrange){
  // arrange: 'hh' 마상상마 / 'ee' 상마마상 / 'he' 마상마상 / 'eh' 상마상마 (초 기준 왼쪽부터)
  var pair={hh:['h','e','e','h'],ee:['e','h','h','e'],
            he:['h','e','h','e'],eh:['e','h','e','h']}[arrange]||['h','e','e','h'];
  var b=new Array(90).fill('');
  function put(f,r,p){ b[r*9+f]=p; }
  // 초 (아래)
  put(0,9,'R');put(1,9,pair[0].toUpperCase());put(2,9,pair[1].toUpperCase());
  put(3,9,'A');put(5,9,'A');
  put(6,9,pair[2].toUpperCase());put(7,9,pair[3].toUpperCase());put(8,9,'R');
  put(4,8,'K'); put(1,7,'C');put(7,7,'C');
  [0,2,4,6,8].forEach(function(f){ put(f,6,'P'); });
  // 한 (위, 좌우 대칭)
  put(0,0,'r');put(1,0,pair[3]);put(2,0,pair[2]);
  put(3,0,'a');put(5,0,'a');
  put(6,0,pair[1]);put(7,0,pair[0]);put(8,0,'r');
  put(4,1,'k'); put(1,2,'c');put(7,2,'c');
  [0,2,4,6,8].forEach(function(f){ put(f,3,'p'); });
  return {b:b,turn:'cho',half:0};
}
function jgPseudo(st,side){
  var b=st.b,moves=[];
  function add(from,to){ moves.push({from:from,to:to}); }
  function canLand(sq){
    var p=b[sq];
    return !p||jgSide(p)!==side;
  }
  for(var sq=0;sq<90;sq++){
    var p=b[sq]; if(!p||jgSide(p)!==side)continue;
    var t=p.toLowerCase(),f=sq%9,r=(sq/9)|0,i,nf,nr,to,tp;
    if(t==='r'){
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        nf=f;nr=r;
        while(true){
          nf+=d[0];nr+=d[1];
          if(!jgIn(nf,nr))break;
          to=nr*9+nf;tp=b[to];
          if(!tp)add(sq,to);
          else{ if(jgSide(tp)!==side)add(sq,to); break; }
        }
      });
      // 궁성 대각선
      jgPalaceDiag(f,r).forEach(function(d){
        nf=f;d2:for(var step=1;step<=2;step++){
          nf=f+d[0]*step;nr=r+d[1]*step;
          if(jgPalaceOf(nf,nr)!==jgPalaceOf(f,r))break;
          to=nr*9+nf;tp=b[to];
          if(!tp)add(sq,to);
          else{ if(jgSide(tp)!==side)add(sq,to); break d2; }
        }
      });
    }else if(t==='c'){
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        nf=f;nr=r;var screen=false;
        while(true){
          nf+=d[0];nr+=d[1];
          if(!jgIn(nf,nr))break;
          to=nr*9+nf;tp=b[to];
          if(!screen){
            if(tp){ if(tp.toLowerCase()==='c')break; screen=true; }
          }else{
            if(!tp)add(sq,to);
            else{
              if(jgSide(tp)!==side&&tp.toLowerCase()!=='c')add(sq,to);
              break;
            }
          }
        }
      });
      jgPalaceDiag(f,r).forEach(function(d){
        var screen=false;
        for(var step=1;step<=2;step++){
          nf=f+d[0]*step;nr=r+d[1]*step;
          if(jgPalaceOf(nf,nr)!==jgPalaceOf(f,r))break;
          to=nr*9+nf;tp=b[to];
          if(!screen){
            if(tp){ if(tp.toLowerCase()==='c')break; screen=true; }
          }else{
            if(!tp)add(sq,to);
            else{ if(jgSide(tp)!==side&&tp.toLowerCase()!=='c')add(sq,to); break; }
          }
        }
      });
    }else if(t==='h'){
      [[0,-1,-1,-2],[0,-1,1,-2],[0,1,-1,2],[0,1,1,2],
       [-1,0,-2,-1],[-1,0,-2,1],[1,0,2,-1],[1,0,2,1]].forEach(function(d){
        var lf=f+d[0],lr=r+d[1];
        if(!jgIn(lf,lr)||b[lr*9+lf])return;
        nf=f+d[2];nr=r+d[3];
        if(jgIn(nf,nr)&&canLand(nr*9+nf))add(sq,nr*9+nf);
      });
    }else if(t==='e'){
      [[0,-1,-1,-2,-2,-3],[0,-1,1,-2,2,-3],[0,1,-1,2,-2,3],[0,1,1,2,2,3],
       [-1,0,-2,-1,-3,-2],[-1,0,-2,1,-3,2],[1,0,2,-1,3,-2],[1,0,2,1,3,2]].forEach(function(d){
        var lf=f+d[0],lr=r+d[1],mf=f+d[2],mr=r+d[3];
        if(!jgIn(lf,lr)||b[lr*9+lf])return;
        if(!jgIn(mf,mr)||b[mr*9+mf])return;
        nf=f+d[4];nr=r+d[5];
        if(jgIn(nf,nr)&&canLand(nr*9+nf))add(sq,nr*9+nf);
      });
    }else if(t==='k'||t==='a'){
      var pal=jgPalaceOf(f,r);
      [[1,0],[-1,0],[0,1],[0,-1]].concat(jgPalaceDiag(f,r)).forEach(function(d){
        nf=f+d[0];nr=r+d[1];
        if(jgPalaceOf(nf,nr)!==pal)return;
        if(canLand(nr*9+nf))add(sq,nr*9+nf);
      });
    }else if(t==='p'){
      var fwd=side==='cho'?-1:1;
      [[0,fwd],[1,0],[-1,0]].forEach(function(d){
        nf=f+d[0];nr=r+d[1];
        if(jgIn(nf,nr)&&canLand(nr*9+nf))add(sq,nr*9+nf);
      });
      // 궁성 대각선 전진
      jgPalaceDiag(f,r).forEach(function(d){
        if(d[1]!==fwd)return;
        nf=f+d[0];nr=r+d[1];
        if(jgPalaceOf(nf,nr)!==jgPalaceOf(f,r))return;
        if(canLand(nr*9+nf))add(sq,nr*9+nf);
      });
    }
  }
  return moves;
}
function jgPalaceDiag(f,r){
  // 궁성 대각선이 있는 칸(모서리·중앙)에서 대각 방향 목록
  var pal=jgPalaceOf(f,r);
  if(!pal)return [];
  var top=pal==='han'?0:7;
  var isCenter=(f===4&&r===top+1);
  var isCorner=(f===3||f===5)&&(r===top||r===top+2);
  if(!isCenter&&!isCorner)return [];
  if(isCenter)return [[1,1],[1,-1],[-1,1],[-1,-1]];
  return [[f===3?1:-1,r===top?1:-1]];
}
function jgApply(st,m){
  var b=st.b.slice();
  if(m.pass)return {b:b,turn:jgOpp(st.turn),half:st.half+1};
  var captured=b[m.to];
  b[m.to]=b[m.from]; b[m.from]='';
  return {b:b,turn:jgOpp(st.turn),half:captured?0:st.half+1};
}
function jgFacing(st){
  var kf=-1,kr=-1,cf=-1,cr=-1;
  for(var sq=0;sq<90;sq++){
    if(st.b[sq]==='k'){ kf=sq%9;kr=(sq/9)|0; }
    if(st.b[sq]==='K'){ cf=sq%9;cr=(sq/9)|0; }
  }
  if(kf!==cf||kf<0)return false;
  for(var r=kr+1;r<cr;r++)if(st.b[r*9+kf])return false;
  return true;
}
function jgAttacked(b,sq,by){
  // by 진영이 sq 칸의 기물을 잡을 수 있는가 (포는 포를 못 잡음)
  var f=sq%9,r=(sq/9)|0,i,nf,nr,p;
  var tgtCannon=b[sq]&&b[sq].toLowerCase()==='c';
  function isEnemy(p,t){ return p&&jgSide(p)===by&&(!t||p.toLowerCase()===t); }
  var dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(i=0;i<4;i++){
    nf=f;nr=r;var screen=false;
    while(true){
      nf+=dirs[i][0];nr+=dirs[i][1];
      if(!jgIn(nf,nr))break;
      p=b[nr*9+nf]; if(!p)continue;
      if(!screen){
        if(isEnemy(p,'r'))return true;
        if(p.toLowerCase()==='c')break;
        screen=true;
      }else{
        if(isEnemy(p,'c')&&!tgtCannon)return true;
        break;
      }
    }
  }
  var pal=jgPalaceOf(f,r);
  if(pal){
    var dd=jgPalaceDiag(f,r);
    for(i=0;i<dd.length;i++){
      var screen2=false;
      for(var step=1;step<=2;step++){
        nf=f+dd[i][0]*step;nr=r+dd[i][1]*step;
        if(jgPalaceOf(nf,nr)!==pal)break;
        p=b[nr*9+nf]; if(!p)continue;
        if(!screen2){
          if(isEnemy(p,'r'))return true;
          if(p.toLowerCase()==='c')break;
          screen2=true;
        }else{
          if(isEnemy(p,'c')&&!tgtCannon)return true;
          break;
        }
      }
    }
  }
  var ho=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  for(i=0;i<8;i++){
    var hf=f-ho[i][0],hr=r-ho[i][1];
    if(!jgIn(hf,hr)||!isEnemy(b[hr*9+hf],'h'))continue;
    var lf=hf+(Math.abs(ho[i][0])===2?(ho[i][0]>0?1:-1):0);
    var lr=hr+(Math.abs(ho[i][1])===2?(ho[i][1]>0?1:-1):0);
    if(jgIn(lf,lr)&&!b[lr*9+lf])return true;
  }
  var eo=[[2,3],[3,2],[-2,3],[-3,2],[2,-3],[3,-2],[-2,-3],[-3,-2]];
  for(i=0;i<8;i++){
    var ef=f-eo[i][0],er=r-eo[i][1];
    if(!jgIn(ef,er)||!isEnemy(b[er*9+ef],'e'))continue;
    var sx=eo[i][0]>0?1:-1,sy=eo[i][1]>0?1:-1,l1,m1;
    if(Math.abs(eo[i][1])===3){ l1=[ef,er+sy]; m1=[ef+sx,er+2*sy]; }
    else{ l1=[ef+sx,er]; m1=[ef+2*sx,er+sy]; }
    if(jgIn(l1[0],l1[1])&&!b[l1[1]*9+l1[0]]&&jgIn(m1[0],m1[1])&&!b[m1[1]*9+m1[0]])return true;
  }
  var fwd=by==='cho'?-1:1;
  var pcands=[[f,r-fwd],[f-1,r],[f+1,r]];
  for(i=0;i<3;i++){
    nf=pcands[i][0];nr=pcands[i][1];
    if(jgIn(nf,nr)&&isEnemy(b[nr*9+nf],'p'))return true;
  }
  if(pal){
    for(var df=-1;df<=1;df+=2)for(var dr=-1;dr<=1;dr+=2){
      nf=f+df;nr=r+dr;
      if(jgPalaceOf(nf,nr)!==pal)continue;
      if(!isEnemy(b[nr*9+nf],'p'))continue;
      if(-dr!==fwd)continue;
      var pd=jgPalaceDiag(nf,nr);
      for(i=0;i<pd.length;i++)if(pd[i][0]===-df&&pd[i][1]===-dr)return true;
    }
  }
  var adj=[[1,0],[-1,0],[0,1],[0,-1]];
  for(i=0;i<4;i++){
    nf=f+adj[i][0];nr=r+adj[i][1];
    if(!jgIn(nf,nr))continue;
    p=b[nr*9+nf];
    if(p&&jgSide(p)===by&&pal&&jgPalaceOf(nf,nr)===pal&&
       (p.toLowerCase()==='k'||p.toLowerCase()==='a'))return true;
  }
  if(pal){
    for(var df2=-1;df2<=1;df2+=2)for(var dr2=-1;dr2<=1;dr2+=2){
      nf=f+df2;nr=r+dr2;
      if(jgPalaceOf(nf,nr)!==pal)continue;
      p=b[nr*9+nf];
      if(!p||jgSide(p)!==by||(p.toLowerCase()!=='k'&&p.toLowerCase()!=='a'))continue;
      var kd=jgPalaceDiag(nf,nr);
      for(i=0;i<kd.length;i++)if(kd[i][0]===-df2&&kd[i][1]===-dr2)return true;
    }
  }
  return false;
}
function jgInCheck(st,side){
  var sq=st.b.indexOf(side==='cho'?'K':'k');
  if(sq<0)return true;
  return jgAttacked(st.b,sq,jgOpp(side));
}
function jgLegal(st,side){
  var wasFacing=jgFacing(st);
  return jgPseudo(st,side).filter(function(m){
    var b=st.b.slice();
    b[m.to]=b[m.from]; b[m.from]='';
    var ks=b.indexOf(side==='cho'?'K':'k');
    if(ks<0||jgAttacked(b,ks,jgOpp(side)))return false;
    if(wasFacing&&jgFacing({b:b}))return false; // 빅장은 반드시 풀어야 함
    return true;
  });
}
function jgEval(st){
  // 초 관점 점수 (100=1점)
  var s=0;
  for(var sq=0;sq<90;sq++){
    var p=st.b[sq]; if(!p)continue;
    var t=p.toLowerCase(),r=(sq/9)|0,f=sq%9,v=JG_VAL[t];
    if(t==='p')v+=(jgSide(p)==='cho'?(6-r):(r-3))*6+(f===4?8:0);
    if(t==='r'||t==='c')v+=(f===4?10:0);
    if(t==='h')v+=r>=3&&r<=6?12:0;
    s+=jgSide(p)==='cho'?v:-v;
  }
  return s;
}
function jgOrder(st,moves){
  moves.forEach(function(m){
    var cap=st.b[m.to];
    m._s=cap?JG_VAL[cap.toLowerCase()]*10-JG_VAL[st.b[m.from].toLowerCase()]/10:0;
  });
  moves.sort(function(a,b){ return b._s-a._s; });
  return moves;
}
function jgSearch(st,depth,alpha,beta,ply){
  var side=st.turn;
  if(st.b.indexOf(side==='cho'?'K':'k')<0)return -100000+ply;
  if(depth===0)return (side==='cho'?1:-1)*jgEval(st);
  var moves=jgPseudo(st,side);
  if(jgFacing(st)){
    moves=moves.filter(function(m){ return !jgFacing(jgApply(st,m)); });
    if(!moves.length)return -100000+ply;
  }
  if(!moves.length){
    if(jgInCheck(st,side))return -100000+ply;
    return -jgSearch(jgApply(st,{pass:true}),depth-1,-beta,-alpha,ply+1);
  }
  jgOrder(st,moves);
  var best=-Infinity;
  for(var i=0;i<moves.length;i++){
    var sc=-jgSearch(jgApply(st,moves[i]),depth-1,-beta,-alpha,ply+1);
    if(sc>best)best=sc;
    if(sc>alpha)alpha=sc;
    if(alpha>=beta)break;
  }
  return best;
}
function jgIsMate(st,side){
  return !jgLegal(st,side).length&&(jgInCheck(st,side)||jgFacing(st));
}
function jgAiPick(st,diff){
  var moves=jgLegal(st,st.turn);
  var inCheck=jgInCheck(st,st.turn)||jgFacing(st);
  if(!moves.length)return inCheck?null:{pass:true};
  if(diff>0){
    for(var mi=0;mi<moves.length;mi++){
      if(jgIsMate(jgApply(st,moves[mi]),jgOpp(st.turn)))return moves[mi];
    }
  }
  var depth=diff===0?1:diff===1?2:3;
  jgOrder(st,moves);
  var scored=moves.map(function(m){
    return {m:m,sc:-jgSearch(jgApply(st,m),depth-1,-Infinity,Infinity,1)};
  });
  if(!inCheck&&diff>0){
    var passSc=-jgSearch(jgApply(st,{pass:true}),depth-1,-Infinity,Infinity,1)-35;
    scored.push({m:{pass:true},sc:passSc});
  }
  scored.sort(function(a,b){ return b.sc-a.sc; });
  if(diff===0){
    if(Math.random()<0.3&&scored.length>3)
      return scored[Math.floor(Math.random()*Math.min(8,scored.length))].m;
    var near=scored.filter(function(x){ return x.sc>=scored[0].sc-220; });
    return near[Math.floor(Math.random()*near.length)].m;
  }
  if(diff===1){
    var near2=scored.filter(function(x){ return x.sc>=scored[0].sc-60; });
    return near2[Math.floor(Math.random()*near2.length)].m;
  }
  var near3=scored.filter(function(x){ return x.sc>=scored[0].sc-10; });
  return near3[Math.floor(Math.random()*near3.length)].m;
}

