var YT_PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function ytPipsHtml(v){
  var pips='';
  for(var i=0;i<9;i++){
    var on=YT_PIPS[v].indexOf(i)>-1;
    pips+='<span class="pip'+(on?(v===1?' red':''):' off')+'"></span>';
  }
  return pips;
}
