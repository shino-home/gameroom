function sdChipHtml(amount){
  var cls=amount>=100?'c100':amount>=50?'c50':amount>=20?'c20':'c10';
  var lab=amount>=100?'100':amount>=50?'50':amount>=20?'20':'10';
  return '<span class="sd-chip '+cls+'" aria-hidden="true">'+lab+'</span>';
}
function sdPotPileHtml(pot){
  if(pot<=0) return '<span class="sd-chipstack">'+sdChipHtml(10)+'</span>';
  var stacks=[];
  var rest=pot;
  [100,50,20,10].forEach(function(v){
    var n=Math.floor(rest/v); rest-=n*v;
    if(n>0) stacks.push({v:v,n:Math.min(n,3)});
  });
  if(!stacks.length) stacks.push({v:10,n:1});
  return stacks.slice(0,4).map(function(st){
    var chips='';
    for(var i=0;i<st.n;i++) chips+=sdChipHtml(st.v);
    return '<span class="sd-chipstack">'+chips+'</span>';
  }).join('');
}
