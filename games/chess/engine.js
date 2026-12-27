/* ================= 체스 ================= */
var CH_VAL={p:100,n:320,b:330,r:500,q:900,k:20000};
var CH_GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
var CH_NAME={k:'킹',q:'퀸',r:'룩',b:'비숍',n:'나이트',p:'폰'};
var CH_PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
function chInitState(){
  var back=['r','n','b','q','k','b','n','r'], b=new Array(64).fill('');
  for(var f=0;f<8;f++){
    b[f]=back[f]; b[8+f]='p'; b[48+f]='P'; b[56+f]=back[f].toUpperCase();
  }
  return {b:b,turn:'w',castle:'KQkq',ep:-1,half:0};
}
function chCol(p){ return p===p.toUpperCase()?'w':'b'; }
function chOpp(c){ return c==='w'?'b':'w'; }
function chAttacked(b,sq,by){
  var f=sq%8,r=(sq/8)|0,i,nf,nr,p;
  // pawns
  var pr=by==='w'?r+1:r-1;
  if(pr>=0&&pr<8)for(i=-1;i<=1;i+=2){
    nf=f+i; if(nf<0||nf>7)continue;
    p=b[pr*8+nf];
    if(p&&chCol(p)===by&&p.toLowerCase()==='p')return true;
  }
  var kn=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  for(i=0;i<8;i++){
    nf=f+kn[i][0];nr=r+kn[i][1];
    if(nf<0||nf>7||nr<0||nr>7)continue;
    p=b[nr*8+nf];
    if(p&&chCol(p)===by&&p.toLowerCase()==='n')return true;
  }
  for(var df=-1;df<=1;df++)for(var dr=-1;dr<=1;dr++){
    if(!df&&!dr)continue;
    nf=f+df;nr=r+dr;
    if(nf<0||nf>7||nr<0||nr>7)continue;
    p=b[nr*8+nf];
    if(p&&chCol(p)===by&&p.toLowerCase()==='k')return true;
  }
  var dirs=[[1,0,'rq'],[-1,0,'rq'],[0,1,'rq'],[0,-1,'rq'],[1,1,'bq'],[1,-1,'bq'],[-1,1,'bq'],[-1,-1,'bq']];
  for(i=0;i<8;i++){
    nf=f;nr=r;
    while(true){
      nf+=dirs[i][0];nr+=dirs[i][1];
      if(nf<0||nf>7||nr<0||nr>7)break;
      p=b[nr*8+nf];
      if(p){
        if(chCol(p)===by&&dirs[i][2].indexOf(p.toLowerCase())>-1)return true;
        break;
      }
    }
  }
  return false;
}
function chPseudo(st,color){
  var b=st.b,moves=[],f,r,sq,p,t,i,nf,nr;
  function add(from,to,extra){
    var m={from:from,to:to};
    if(extra)for(var k in extra)m[k]=extra[k];
    moves.push(m);
  }
  for(sq=0;sq<64;sq++){
    p=b[sq]; if(!p||chCol(p)!==color)continue;
    t=p.toLowerCase(); f=sq%8; r=(sq/8)|0;
    if(t==='p'){
      var dir=color==='w'?-1:1, startRow=color==='w'?6:1, promoRow=color==='w'?0:7;
      nr=r+dir;
      if(nr>=0&&nr<8&&!b[nr*8+f]){
        if(nr===promoRow)['q','r','b','n'].forEach(function(pr){ add(sq,nr*8+f,{promo:pr}); });
        else add(sq,nr*8+f);
        if(r===startRow&&!b[(r+2*dir)*8+f])add(sq,(r+2*dir)*8+f,{double:true});
      }
      for(i=-1;i<=1;i+=2){
        nf=f+i; if(nf<0||nf>7||nr<0||nr>7)continue;
        var to=nr*8+nf, tp=b[to];
        if(tp&&chCol(tp)!==color){
          if(nr===promoRow)['q','r','b','n'].forEach(function(pr){ add(sq,to,{promo:pr}); });
          else add(sq,to);
        }else if(!tp&&to===st.ep)add(sq,to,{ep:true});
      }
    }else if(t==='n'||t==='k'){
      var offs=t==='n'?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
                      :[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(i=0;i<offs.length;i++){
        nf=f+offs[i][0];nr=r+offs[i][1];
        if(nf<0||nf>7||nr<0||nr>7)continue;
        var tp2=b[nr*8+nf];
        if(!tp2||chCol(tp2)!==color)add(sq,nr*8+nf);
      }
      if(t==='k'){
        var home=color==='w'?60:4, opp=chOpp(color);
        if(sq===home&&!chAttacked(b,home,opp)){
          var ks=color==='w'?'K':'k', qs=color==='w'?'Q':'q';
          if(st.castle.indexOf(ks)>-1&&!b[home+1]&&!b[home+2]&&
             !chAttacked(b,home+1,opp)&&!chAttacked(b,home+2,opp))
            add(sq,home+2,{castle:'K'});
          if(st.castle.indexOf(qs)>-1&&!b[home-1]&&!b[home-2]&&!b[home-3]&&
             !chAttacked(b,home-1,opp)&&!chAttacked(b,home-2,opp))
            add(sq,home-2,{castle:'Q'});
        }
      }
    }else{
      var dirs=[];
      if(t==='r'||t==='q')dirs=dirs.concat([[1,0],[-1,0],[0,1],[0,-1]]);
      if(t==='b'||t==='q')dirs=dirs.concat([[1,1],[1,-1],[-1,1],[-1,-1]]);
      for(i=0;i<dirs.length;i++){
        nf=f;nr=r;
        while(true){
          nf+=dirs[i][0];nr+=dirs[i][1];
          if(nf<0||nf>7||nr<0||nr>7)break;
          var tp3=b[nr*8+nf];
          if(!tp3)add(sq,nr*8+nf);
          else{ if(chCol(tp3)!==color)add(sq,nr*8+nf); break; }
        }
      }
    }
  }
  return moves;
}
function chApply(st,m){
  var b=st.b.slice(),p=b[m.from],color=chCol(p),t=p.toLowerCase();
  var captured=b[m.to];
  b[m.from]='';
  if(m.ep){ var capSq=m.to+(color==='w'?8:-8); captured=b[capSq]; b[capSq]=''; }
  b[m.to]=m.promo?(color==='w'?m.promo.toUpperCase():m.promo):p;
  if(m.castle){
    var home=color==='w'?60:4;
    if(m.castle==='K'){ b[home+1]=b[home+3]; b[home+3]=''; }
    else{ b[home-1]=b[home-4]; b[home-4]=''; }
  }
  var castle=st.castle;
  if(t==='k')castle=castle.replace(color==='w'?/[KQ]/g:/[kq]/g,'');
  [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(function(x){
    if(m.from===x[0]||m.to===x[0])castle=castle.replace(x[1],'');
  });
  return {b:b,turn:chOpp(color),castle:castle,
    ep:m.double?(m.from+m.to)/2:-1,
    half:(t==='p'||captured)?0:st.half+1};
}
function chInCheck(st,color){
  var k=color==='w'?'K':'k',sq=st.b.indexOf(k);
  return sq>-1&&chAttacked(st.b,sq,chOpp(color));
}
function chLegal(st,color){
  return chPseudo(st,color).filter(function(m){
    return !chInCheck(chApply(st,m),color);
  });
}
function chEval(st){
  var s=0;
  for(var sq=0;sq<64;sq++){
    var p=st.b[sq]; if(!p)continue;
    var t=p.toLowerCase(),r=(sq/8)|0,f=sq%8;
    var pst=chCol(p)==='w'?CH_PST[t][sq]:CH_PST[t][(7-r)*8+f];
    var v=CH_VAL[t]+pst;
    s+=chCol(p)==='w'?v:-v;
  }
  return s;
}
function chOrder(st,moves){
  moves.forEach(function(m){
    var cap=st.b[m.to];
    m._s=(cap?CH_VAL[cap.toLowerCase()]*10-CH_VAL[st.b[m.from].toLowerCase()]/10:0)
        +(m.promo?900:0);
  });
  moves.sort(function(a,b){ return b._s-a._s; });
  return moves;
}
function chSearch(st,depth,alpha,beta,ply){
  var color=st.turn;
  if(st.half>=100)return 0;
  var moves=chLegal(st,color);
  if(!moves.length)return chInCheck(st,color)?-100000+ply:0;
  if(depth===0)return (color==='w'?1:-1)*chEval(st);
  chOrder(st,moves);
  var best=-Infinity;
  for(var i=0;i<moves.length;i++){
    var sc=-chSearch(chApply(st,moves[i]),depth-1,-beta,-alpha,ply+1);
    if(sc>best)best=sc;
    if(sc>alpha)alpha=sc;
    if(alpha>=beta)break;
  }
  return best;
}
function chAiPick(st,diff){
  var moves=chLegal(st,st.turn);
  if(!moves.length)return null;
  var pieces=st.b.filter(function(p){return p;}).length;
  var depth=diff===0?1:diff===1?2:(pieces<=12?4:3);
  chOrder(st,moves);
  var scored=moves.map(function(m){
    return {m:m,sc:-chSearch(chApply(st,m),depth-1,-Infinity,Infinity,1)};
  });
  scored.sort(function(a,b){ return b.sc-a.sc; });
  if(diff===2){
    // 상대의 다음 수 외통을 허용하는 후보는 강하게 감점
    var checked=0;
    for(var ci=0;ci<scored.length&&checked<6;ci++){
      if(scored[ci].sc<scored[0].sc-400)break;
      checked++;
      var ns=chApply(st,scored[ci].m);
      var replies=chLegal(ns,ns.turn),allows=false;
      for(var ri=0;ri<replies.length;ri++){
        if(chIsMate(chApply(ns,replies[ri]),st.turn)){ allows=true; break; }
      }
      if(allows)scored[ci].sc-=60000;
    }
    scored.sort(function(a,b){ return b.sc-a.sc; });
  }
  if(diff===0){
    if(Math.random()<0.3&&scored.length>3)
      return scored[Math.floor(Math.random()*Math.min(8,scored.length))].m;
    var near=scored.filter(function(x){ return x.sc>=scored[0].sc-180; });
    return near[Math.floor(Math.random()*near.length)].m;
  }
  if(diff===1){
    var near2=scored.filter(function(x){ return x.sc>=scored[0].sc-45; });
    return near2[Math.floor(Math.random()*near2.length)].m;
  }
  var near3=scored.filter(function(x){ return x.sc>=scored[0].sc-8; });
  return near3[Math.floor(Math.random()*near3.length)].m;
}


function chIsMate(st,color){
  return chInCheck(st,color) && !chLegal(st,color).length;
}
function chPosKey(st){
  const ep=st.ep>=0 && chLegal(st,st.turn).some(move=>move.ep) ? st.ep : -1;
  return [st.b.join(','),st.turn,st.castle,ep].join('|');
}
