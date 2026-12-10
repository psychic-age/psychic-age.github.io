/* #AGI public-facing persona and local conversation etiquette. */
(function(){
'use strict';
const endingPairs=[
 ['다르지요','다릅니다'],['그렇지요','그렇습니다'],['없지요','없습니다'],['있지요','있습니다'],['드러나지요','드러납니다'],['어떤 일을 해 볼까요','어떤 일을 해 보시겠습니까'],['해 볼까요','해 보시겠습니까'],['함께 할까요','함께 하시겠습니까'],['알려 드릴까요','알려 드려도 되겠습니까'],['찾아 볼까요','찾아 보시겠습니까'],['될까요','되겠습니까'],['해볼까요','해 보시겠습니까'],['할까요','하시겠습니까'],['그런가요','그렇습니까'],['괜찮을까요','괜찮겠습니까'],['말이군요','말입니다'],['모양이군요','모양입니다'],['같군요','같습니다'],['재미있겠군요','재미있겠습니다'],['좋군요','좋습니다'],['나셨군요','나셨습니다'],['좋아하셨군요','좋아하셨습니다'],['하시는군요','하십니다'],['생각하시는군요','생각하십니다'],['일이지요','일입니다'],['중요하지요','중요합니다'],['인물이죠','인물입니다'],
 ['아니니까요','아니기 때문입니다'],['아마도요','아마도 그렇습니다'],['잠시만요','잠시 기다려 주십시오'],['물론이죠','물론입니다'],
 ['어떤가요','어떻습니까'],['어때요','어떻습니까'],['뭐예요','무엇입니까'],['무엇일까요','무엇인지 아십니까'],['무엇을 할까요','무엇을 하시겠습니까'],['어떻게 할까요','어떻게 하시겠습니까'],['어디부터 시작할까요','어디부터 시작하시겠습니까'],
 ['진행할까요','진행하시겠습니까'],['시작할까요','시작하시겠습니까'],['생각해 볼까요','생각해 봅시다'],['생각해볼까요','생각해 봅시다'],['이야기해 볼까요','이야기해 봅시다'],['이야기를 나눌까요','이야기를 나누시겠습니까'],['해 볼까요','해 보시겠습니까'],['골라 볼까요','골라 보시겠습니까'],['드릴까요','드려도 되겠습니까'],['해 드릴까요','해 드려도 되겠습니까'],
 ['괜찮아요','괜찮습니다'],['좋아요','좋습니다'],['고마워요','감사합니다'],['미안해요','죄송합니다'],['알겠어요','알겠습니다'],['있어요','있습니다'],['없어요','없습니다'],['반가워요','반갑습니다'],['안녕하세요','안녕하십니까'],['말씀하세요','말씀하십시오'],['말씀해 주세요','말씀해 주십시오'],['말해 주세요','말씀해 주십시오'],['들려주세요','들려주십시오'],['들려 주세요','들려주십시오'],['쉬세요','쉬십시오'],['주무세요','주무십시오'],
 ['좋겠군요','좋겠습니다'],['있겠군요','있겠습니다'],['중요하겠군요','중요하겠습니다'],['구별해야겠군요','구별해야겠습니다'],['적합하겠군요','적합하겠습니다'],['소식이네요','소식입니다'],['그렇군요','그렇습니다'],['나왔군요','나왔습니다'],['일이었겠군요','일이었겠습니다'],['선택이군요','선택입니다'],['상황이군요','상황입니다'],['때군요','때입니다'],['쪽이군요','쪽입니다'],['방향이군요','방향입니다'],['편이군요','편입니다'],['날이군요','날입니다'],
 ['오셨군요','오셨습니다'],['하셨군요','하셨습니다'],['보내셨군요','보내셨습니다'],['못하셨군요','못하셨습니다'],['남으셨군요','남으셨습니다'],['지나셨군요','지나셨습니다'],['계시는군요','계십니다'],['원하시는군요','원하십니다'],['좋아하시는군요','좋아하십니다'],['즐기시는군요','즐기십니다'],['중시하시는군요','중시하십니다'],['싶으시군요','싶으십니다'],['좋으시군요','좋으십니다'],['있으시군요','있으십니다'],['고르셨군요','고르셨습니다'],['있군요','있습니다'],['편해지셨군요','편해지셨습니다'],
 ['별말씀을요','별말씀을 다 하십니다'],['아니요','아닙니다'],['헤헤','헤헤']
,["주셨군요","주셨습니다"],["있으셨군요","있으셨습니다"],["싶으셨군요","싶으셨습니다"],["많으셨군요","많으셨습니다"],["불편하시군요","불편하신 상태입니다"],["걸리시는군요","걸리시는 모양입니다"],["걱정되시는군요","걱정되시는 모양입니다"],["않는군요","않는 모양입니다"],["떠오르셨군요","떠오르셨습니다"],["주시는군요","주십니다"],["아닐까요","아닙니까"],["휴일이었어요","휴일이었습니다"],["계셨군요","계셨습니다"],["순간이군요","순간입니다"],["나눌까요","나누시겠습니까"],["있나요","있습니까"],["되나요","됩니까"],["볼까요","보시겠습니까"]
].sort((a,b)=>b[0].length-a[0].length);
function formal(text,archive=false){
 let t=String(text??'').trim();
 if(!archive){
  for(const [a,b] of endingPairs){
   const esc=a.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
   t=t.replace(new RegExp(esc+'(?=[\\s,.!?。！？…·，;:]|$)','g'),b);
  }
  // The response bank is authored in formal Korean. These catch residual common
  // endings in generated transitions; quotations in archive excerpts are untouched.
  t=t.replace(/([가-힣]+)하겠습니다\s*하겠습니다/g,'$1하겠습니다');
  t=t.replace(/([가-힣]+)하셨군요(?=[\s,.!?]|$)/g,'$1하셨습니다');
  t=t.replace(/([가-힣]+)었군요(?=[\s,.!?]|$)/g,'$1었습니다');
  t=t.replace(/([가-힣]+)았군요(?=[\s,.!?]|$)/g,'$1았습니다');
  t=t.replace(/([가-힣]+)이군요(?=[\s,.!?]|$)/g,'$1입니다');
 }
 return t;
}
function finish(text,archive=false){
 let t=formal(text,archive);
 while(/(?:^|[,\s])냥[.!?。！？…·~]*\s*$/u.test(t))t=t.replace(/(?:^|[,\s])냥[.!?。！？…·~]*\s*$/u,'').trimEnd();
 t=t.replace(/[.!?。！？…·~,，]+\s*$/u,'').trimEnd();
 if(!t)t='말씀을 듣고 있습니다';
 return t+', 냥.';
}
function messageText(reply){
 if(!reply)return reply;
 return {...reply,text:finish(reply.text,reply.agiIntent==='archive'||(!reply.casual&&reply.docs?.length>0))};
}
// Korean and English profanity patterns are intentionally conservative: literal
// negative feelings, ordinary criticism, and lore/medical terminology aren't insults.
const jamo={'ᄉ':'ㅅ','ᄊ':'ㅆ','ᄇ':'ㅂ','ᄈ':'ㅃ','ᄌ':'ㅈ','ᄍ':'ㅉ','ᄀ':'ㄱ','ᄁ':'ㄲ','ᄃ':'ㄷ','ᄄ':'ㄸ','ᄋ':'ㅇ','ᄂ':'ㄴ','ᄆ':'ㅁ','ᄒ':'ㅎ','ᄅ':'ㄹ','ᄏ':'ㅋ','ᄐ':'ㅌ','ᄑ':'ㅍ','ᄎ':'ㅊ','ᅡ':'ㅏ','ᅥ':'ㅓ','ᅵ':'ㅣ','ᅮ':'ㅜ','ᅩ':'ㅗ','ᅳ':'ㅡ','ᅦ':'ㅔ','ᅢ':'ㅐ','ᅧ':'ㅕ'};
function normalized(raw){
 const n=String(raw||'').normalize('NFKC').toLowerCase().replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'').replace(/[\u1100-\u11ff]/g,c=>jamo[c]||c);
 return {n,compact:n.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g,'')};
}
const explicitKorean=/(씨[이]*발|시[이]*발(?:놈|년|새끼|아|것|진짜|임|이야|해|은|이|도|$)|시팔|씨팔|십팔놈|십팔년|십새끼|씹새끼|씹년|씹놈|쌍년|쌍놈|개새끼|개[쌔세]끼|개년|개놈|좆|좃같|좇같|좆같|지랄|쥐랄|지럴|병신|븅신|빙신|등신|멍청이|멍청한|미친[놈년]|미친새끼|새끼야|새끼들|놈새끼|꺼져|닥쳐|아가리|뒤져|뒈져|염병|니미|느금마|니애미|니애비|개같[은이]|개같다|개빡|개쩔|개웃기|개못하|존나|졸라|ㅅㅂ|ㅆㅂ|ㅂㅅ|ㅈㄹ|ㅈㄴ|ㄲㅈ|ㅁㅊ|ㄷㅊ|ㅅㅂㄴ|ㅗㅗ|ㅅㅐㄲㅣ|ㅆㅣㅂㅏㄹ|ㅂㅕㅇㅅㅣㄴ|ㅈㅣㄹㅏㄹ)/u;
const insultTarget=/(?:너|니가|네가|넌|야옹봇|뮤봇|agi|관리자|이새끼|이놈|이년)(?:진짜|완전|정말|너무|개|좀|가|는|도|야){0,6}(?:바보|멍청|무능|한심|쓸모없|못생겼|역겹|쓰레기|깡통|고철|고물|거지|죽어|망해|부숴버|패버|때려버)/u;
const otherInsult=/(?:그|저|이|걔|쟤|상사|친구|사람|러너|오너)(?:가|는|은|도|진짜|너무|완전|정말){0,4}(?:쓰레기같|한심한놈|멍청한놈|죽어버려|꺼져버려)/u;
const explicitEnglish=/(?:^|[^a-z0-9])(?:f+u+c+k+(?:ing|er|ers|ed)?|sh+i+t+(?:ty|head)?|b+i+t+c+h+(?:es)?|a+s+s+h+o+l+e+s?|d+i+c+k+h+e+a+d|m+o+t+h+e+r+f+u+c+k+e+r|c+u+n+t|b+a+s+t+a+r+d)(?=$|[^a-z0-9])/i;
const spacedEnglish=/(?:^|[^a-z])f[\W_]*u[\W_]*c[\W_]*k(?=$|[^a-z])|(?:^|[^a-z])s[\W_]*h[\W_]*i[\W_]*t(?=$|[^a-z])/i;
const safetyConcern=/(죽고싶|죽고싶어|자살|자해|목숨끊|살기싫|사라지고싶|죽여버릴|죽이고싶|해칠거|살해할거|공격할거|응급|위험해|협박당|폭행당|학대당)/u;
function check(raw){
 const {n,compact:c}=normalized(raw);
 if(safetyConcern.test(c)&&!/(작중|캐릭터|세계관|역극설정|소설설정)/.test(c))return {blocked:false,safety:true};
 // Avoid blocking the city lore's "시발점" or ordinary references to insults.
 const safe=c.replace(/시발점/g,'출발점').replace(/시발역/g,'출발역');
 const matched=/(?:시발|씨발|ㅈ같|ㅈ되|좇같|좃같|개[쒜쉐쉐쐐]끼|ㅅㅣㅂㅏㄹ|ㅅㅣㅂㅏ|ㅂㅕㅇㅅㅣㄴ)/.test(safe)||explicitKorean.test(safe)||insultTarget.test(safe)||otherInsult.test(safe)||explicitEnglish.test(n)||spacedEnglish.test(n);
 if(matched)return {blocked:true,reason:'abuse'};
 if(/^(?:바보|멍청|한심|쓰레기|깡통|고철|고물|죽어|닥쳐|꺼져)(?:야|냐|니|임|네|다|같아|라고|놈|년|새끼|ㅋ|ㅎ)*$/.test(safe))return {blocked:true,reason:'abuse'};
 return {blocked:false};
}
const key='citynet-agi-etiquette-v1';
const MAX_LOCK=300000;
function createGuard(opts={}){
 const clock=opts.now||Date.now,storage=opts.storage;
 let st={until:0,strikes:0,last:0};
 function load(){try{const v=JSON.parse(storage?.getItem(key)||'null');if(v&&typeof v==='object'){const n=clock();st={until:Math.min(n+MAX_LOCK,Math.max(0,Number(v.until)||0)),strikes:Math.max(0,Math.min(3,Math.floor(Number(v.strikes)||0))),last:Math.max(0,Math.min(n,Number(v.last)||0))}}}catch{}}
 function save(){try{storage?.setItem(key,JSON.stringify(st))}catch{}}
 load();
 function status(){const n=clock();if(n-st.last>30*60000&&st.until<=n&&st.strikes){st={until:0,strikes:0,last:0};save()}return {locked:st.until>n,seconds:Math.max(0,Math.ceil((st.until-n)/1000)),strikes:st.strikes}}
 function inspect(raw){
  const verdict=check(raw);if(verdict.safety)return {...verdict,allowed:true};
  const cur=status();if(cur.locked)return {...cur,allowed:false,reason:'cooldown'};
  if(!verdict.blocked)return {allowed:true};
  st.strikes=Math.min(3,st.strikes+1);st.last=clock();st.until=st.last+[0,60000,180000,MAX_LOCK][st.strikes];save();
  return {...status(),allowed:false,reason:'abuse'};
 }
 return {status,inspect};
}
window.AGIPersona={finish,formal,messageText,check,createGuard};
})();