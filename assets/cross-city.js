/* CROSS CITY / independent archive module. No AGI dependencies. */
(function(){
'use strict';
const data=[
{id:'capital',name:'수도',en:'CAPITAL',color:'#d8d6c6',x:156,y:36,desc:'연방정부의 행정 중추. 도시에서 가장 높은 지대에 청사와 공공시설이 자리한다.',places:[['연방정부 청사','행정기관'],['중앙광장','공공광장'],['연방의회','행정기관'],['외교단지','공공시설']]},
{id:'force',name:'포스',en:'FORCE',color:'#487bbf',x:92,y:69,desc:'포스 본부를 중심으로 히어로 활동 시설과 방송·상업시설이 함께 발달한 생활권.',places:[['포스 본부','기관'],['히어로 훈련시설','훈련'],['방송국','문화'],['히어로 기념광장','공공광장']]},
{id:'asylum',name:'어사일럼',en:'ASYLUM',color:'#9879bf',x:224,y:72,desc:'연구·의료시설과 일반 진료시설, 의료진의 생활시설이 인접해 있다.',places:[['어사일럼 본부','기관'],['종합병원','의료'],['연구동','연구'],['보육시설','복지']]},
{id:'atlas',name:'아틀라스',en:'ATLAS',color:'#77b9d8',x:57,y:39,desc:'시가지 북서쪽의 제한된 군사 생활권. 사령부는 일반 도로와 구분된 구내에 있다.',places:[['아틀라스 사령부','기관'],['훈련장','군사시설'],['군수시설','군사시설'],['관사','주거']]},
{id:'downtown',name:'크로스 시티 중심가',en:'DOWNTOWN',color:'#d6ae73',x:156,y:99,desc:'가장 많은 시민이 오가는 도심. 대중교통, 상점, 식당, 공연시설과 주거건물이 뒤섞여 있다.',places:[['크로스 시티 중심가','상업'],['중앙역','교통'],['쇼핑거리','상업'],['시립공원','공원'],['광장 카페거리','상업']]},
{id:'enterprise',name:'엔터프라이즈',en:'ENTERPRISE',color:'#57afa5',x:266,y:108,desc:'엔터프라이즈 타워와 업무지구를 중심으로 개발된 고밀도 상업 생활권.',places:[['엔터프라이즈 타워','기관'],['기업 업무단지','업무'],['안드로이드 판매거리','상업'],['복합상업시설','상업']]},
{id:'residential',name:'생활·주거구역',en:'RESIDENTIAL',color:'#a3b78e',x:110,y:155,desc:'도시의 가장 넓은 생활권. 신축 아파트부터 오래된 골목까지 다양한 주택과 학교, 시장, 공원이 들어서 있다.',places:[['일반 주택가','주거'],['아파트 단지','주거'],['학교·대학가','교육'],['재래시장','상업'],['시립도서관','문화'],['동네 공원','공원']]},
{id:'velvet',name:'벨벳 환락가',en:'VELVET',color:'#d36fa7',x:236,y:151,desc:'주거지역과 업무지구 사이에 발달한 야간 상권. 밤이면 공연장과 유흥시설의 간판이 골목을 밝힌다.',places:[['벨벳 환락가','유흥'],['공연장','문화'],['클럽 거리','유흥'],['호텔가','숙박']]},
{id:'industry',name:'산업·물류구역',en:'INDUSTRIAL',color:'#9b9185',x:57,y:195,desc:'공장, 창고, 정비시설과 물류 터미널이 자리한 외곽 생활권.',places:[['공업단지','산업'],['물류 터미널','교통'],['정비거리','산업'],['노동자 주택가','주거']]},
{id:'outer',name:'외곽 봉쇄구역',en:'RESTRICTED',color:'#a66a70',x:274,y:201,desc:'시가지와 외부 지역을 구분하는 봉쇄선 및 주변 지역. 일부 구간은 민간인 출입이 제한된다.',places:[['외곽 봉쇄구역','통제'],['폐쇄된 구시가지','폐쇄'],['외곽 관문','교통'],['완충지대','통제']]},
{id:'under',name:'언더시티',en:'UNDERCITY',color:'#929ba5',desc:'지하 하수도, 폐쇄된 지하 교통시설과 지상의 건물 아래 형성된 비공식 생활권.',places:[['지하 하수도(언더시티)','지하'],['폐쇄된 지하역','지하'],['지하 상가','상업'],['아크 집결지','비공식']]}
];
const ids=new Set(['city-overview','map','locations']);
const E=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const S=(tag,attrs,parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs||{}).forEach(([k,v])=>e.setAttribute(k,String(v)));if(parent)parent.append(e);return e};
const rect=(p,x,y,w,h,fill,extra)=>S('rect',{x,y,width:w,height:h,fill,...extra},p);
const path=(p,d,fill,extra)=>S('path',{d,fill,...extra},p);
const rand=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const shade=(hex,n)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(hex.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('');
function building(p,x,y,w,d,h,c,windows=true){
 const g=S('g',{},p);
 path(g,'M'+x+' '+(y+d)+'h'+w+'l5 4h-'+w+'z','#00000035');
 rect(g,x,y-h+d,w,h,c);
 path(g,'M'+(x+w)+' '+(y-h)+'l5 -3v'+(h+d)+'l-5 3z',shade(c,-34));
 rect(g,x,y-h,w,d,shade(c,25));
 rect(g,x+2,y-h+2,Math.max(1,w-4),Math.max(1,d-3),shade(c,10));
 if(windows)for(let yy=y-h+d+3;yy<y+d-1;yy+=5)for(let xx=x+2;xx<x+w-2;xx+=4)rect(g,xx,yy,2,2,(xx+yy)%3?'#d9d7a4':'#58636a');
 return g;
}
function tree(p,x,y){rect(p,x+1,y+4,2,4,'#625746');rect(p,x,y,4,5,'#4d6e58');rect(p,x+1,y-2,3,3,'#759179');rect(p,x+3,y+2,2,3,'#3e5a4a')}
function road(p,d,w=5){path(p,d,'none',{stroke:'#242a30','stroke-width':w+2,'stroke-linejoin':'miter'});path(p,d,'none',{stroke:'#747a7b','stroke-width':w});path(p,d,'none',{stroke:'#b9b49b','stroke-width':.65,'stroke-dasharray':'3 4'})}
function button(txt,fn,cls='cc-btn'){const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function marker(svg,x,y,label,color,fn,small=false){
 const g=S('g',{class:'cc-pin',role:'button',tabindex:0,'aria-label':label+' 지도 열기'},svg);
 const t=S('title',{},g);t.textContent=label;
 const w=Math.max(16,Math.min(108,label.length*(small?5.3:6.1)+12));
 rect(g,x-w/2,y+3,w,small?11:13,'#12171e',{stroke:color,'stroke-width':.8});
 rect(g,x-2,y-2,4,5,color);
 const text=S('text',{x,y:y+(small?10.5:12),'text-anchor':'middle',fill:'#f5f3e9','font-size':small?5.2:6.1},g);text.textContent=label;
 g.addEventListener('click',fn);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}});
 return g;
}
function baseSvg(w,h,label){return S('svg',{viewBox:'0 0 '+w+' '+h,class:'cc-map-svg','aria-label':label,'shape-rendering':'crispEdges'})}
function overviewMap(open,layer){
 const svg=baseSvg(320,242,layer==='under'?'언더시티 지하 지도':'크로스 시티 전체 지도');
 rect(svg,0,0,320,242,'#202933');
 const rng=rand(2086);
 if(layer==='under'){
  rect(svg,7,7,306,228,'#25292d');
  for(let i=0;i<65;i++){const x=10+Math.floor(rng()*290),y=12+Math.floor(rng()*213);rect(svg,x,y,5+Math.floor(rng()*13),3,'#30383b')}
  for(const d of ['M15 52H78V98H160V48H300','M35 220V151H160V98H251V197H305','M78 98V220','M160 151H212V220','M251 98V24']){path(svg,d,'none',{stroke:'#101417','stroke-width':15});path(svg,d,'none',{stroke:'#515d61','stroke-width':10});path(svg,d,'none',{stroke:'#587c84','stroke-width':3})}
  [[78,98],[160,98],[160,151],[251,197]].forEach(([x,y])=>{rect(svg,x-11,y-8,22,16,'#716e61',{stroke:'#12181a'});rect(svg,x-8,y-5,16,10,'#969083')});
  marker(svg,160,151,'언더시티',data[10].color,()=>open('under'));
  return svg;
 }
 // A compact, stepped city: outer greenbelt, urban basin, high government terraces.
 for(let i=0;i<115;i++){const x=Math.floor(rng()*320),y=Math.floor(rng()*242);rect(svg,x,y,6+Math.floor(rng()*15),4+Math.floor(rng()*7),['#2d3d3b','#354743','#2a383b','#394b43'][i%4])}
 path(svg,'M31 30H76V17H123V9H197V17H250V29H277V48H294V76H307V167H295V202H275V219H236V230H78V220H41V205H21V176H13V78H22V49H31Z','#111921');
 path(svg,'M34 33H79V20H126V13H194V20H247V32H274V51H290V79H303V164H291V199H272V215H233V226H81V216H44V201H25V173H17V81H26V52H34Z','#72766f');
 path(svg,'M39 38H82V25H128V18H192V25H244V37H268V56H285V81H298V160H286V194H266V210H230V221H84V211H49V197H30V169H22V84H31V56H39Z','#555f61');
 // Terraces, retaining walls and central high ground; not hard district boundaries.
 path(svg,'M84 37H118V24H197V35H230V59H255V91H234V117H89V97H70V59H84Z','#343c40');
 path(svg,'M84 32H118V20H197V31H230V55H255V86H234V111H89V92H70V55H84Z','#858c87');
 path(svg,'M126 26H193V37H205V57H194V74H120V57H108V39H126Z','#3b4548');
 path(svg,'M126 21H193V32H205V52H194V69H120V52H108V34H126Z','#a2a59a');
 path(svg,'M24 155H52V168H89V180H144V195H195V184H246V173H298V190H248V199H194V210H141V197H87V185H50V172H24Z','#324f63');
 path(svg,'M24 159H50V172H88V184H142V199H194V188H247V177H298','none',{stroke:'#54768a','stroke-width':2});
 // Ordinary buildings are the fabric of the city. Institutions are compact landmarks.
 const clusters=[[43,54,32,25],[73,83,48,45],[190,47,53,45],[242,80,38,32],[38,105,48,48],[93,117,50,45],[145,117,46,54],[200,115,38,50],[252,129,29,36],[80,184,52,24],[201,195,46,17],[36,186,34,17],[112,74,80,34]];
 for(const [cx,cy,cw,ch] of clusters)for(let y=cy;y<cy+ch;y+=10)for(let x=cx;x<cx+cw;x+=9){if(rng()<.2){tree(svg,x,y);continue}const col=['#a3aaa7','#b4b1a3','#828f91','#b5a598','#777f85'][Math.floor(rng()*5)];building(svg,x,y,5+Math.floor(rng()*3),4,3+Math.floor(rng()*12),col);}
 for(const d of ['M36 82H108V58H156V97H265V158','M54 46V117H156V169H269','M92 72V150H214V77H267','M156 98V150H75V196','M230 145V202','M38 144H79','M267 158V197'])road(svg,d,4);
 for(const x of [74,156,230]){rect(svg,x-4,164,8,36,'#252d32');rect(svg,x-3,164,6,36,'#858784');}
 [[126,134],[136,138],[144,132],[185,151],[192,154],[199,150],[41,124],[46,129],[247,64]].forEach(([x,y])=>tree(svg,x,y));
 // Government spire and institution landmarks.
 building(svg,148,49,17,9,24,'#d2d5cf');building(svg,153,26,7,6,10,'#e9e8d9');rect(svg,155,10,2,8,'#dce9e8');
 building(svg,86,79,13,8,19,data[1].color);building(svg,98,82,8,7,10,'#9bb0ca');
 building(svg,219,80,14,8,17,data[2].color);rect(svg,224,67,3,10,'#e9e4ef');rect(svg,221,70,9,3,'#e9e4ef');
 building(svg,52,48,17,8,10,data[3].color,false);
 building(svg,260,120,12,8,28,data[5].color);
 building(svg,229,157,14,7,13,data[7].color);
 rect(svg,232,148,9,2,'#f3b3de');
 building(svg,151,110,13,7,12,'#c9b48b');
 for(let i=0;i<3;i++)building(svg,42+i*11,204,10,7,6,'#8b8880',false);
 // Perimeter wall fragments and fictional overview labels.
 for(let x=81;x<233;x+=15)rect(svg,x,224,4,4,'#c6c4ad');
 path(svg,'M276 186H288V198H276V210H255','none',{stroke:'#c3787b','stroke-width':2,'stroke-dasharray':'4 3'});
 data.filter(z=>z.id!=='under').forEach(z=>marker(svg,z.x,z.y,z.id==='downtown'?'중심가':z.id==='residential'?'생활·주거':z.id==='industry'?'산업·물류':z.id==='enterprise'?'엔터프라이즈':z.name,z.color,()=>open(z.id)));
 return svg;
}
function detailMap(z,open){
 const svg=baseSvg(320,198,z.name+' 세부 지도');
 const underground=z.id==='under',rng=rand(2086+data.indexOf(z)*37);
 rect(svg,0,0,320,198,underground?'#20282c':'#414a49');
 for(let i=0;i<120;i++){let x=4+Math.floor(rng()*310),y=4+Math.floor(rng()*187);rect(svg,x,y,4+Math.floor(rng()*10),3,underground?'#29373a':'#53605a')}
 const spots=[[70,54],[169,45],[255,76],[95,130],[218,143],[161,171]];
 const roads=['M0 96H320','M117 0V96H174V198','M232 0V40H276V198','M0 151H117V96','M174 151H320'];
 for(const d of roads){if(underground){path(svg,d,'none',{stroke:'#14191b','stroke-width':15});path(svg,d,'none',{stroke:'#687474','stroke-width':10});path(svg,d,'none',{stroke:'#59858b','stroke-width':2})}else road(svg,d,9);}
 if(!underground){
 for(let y=22;y<190;y+=14)for(let x=10;x<312;x+=12){
 if(Math.abs(y-96)<13||Math.abs(y-151)<12||Math.abs(x-117)<13||Math.abs(x-174)<13||Math.abs(x-276)<12||spots.slice(0,z.places.length).some(([px,py])=>Math.abs(x-px)<23&&Math.abs(y-py)<18))continue;
 if(rng()<.26){tree(svg,x,y);continue;}
 building(svg,x,y,7+Math.floor(rng()*3),5,4+Math.floor(rng()*12),['#a3aaa7','#a4a59b','#909b96','#b5a598','#727c80'][Math.floor(rng()*5)]);
 }
 }
 z.places.forEach((place,i)=>{
 const [x,y]=spots[i];rect(svg,x-20,y-15,40,30,underground?'#494d47':'#7f8a80',{stroke:'#283030'});
 if(underground){rect(svg,x-13,y-10,26,14,shade(z.color,-35),{stroke:'#171e20'});rect(svg,x-9,y-7,18,7,'#657976');}
 else if(place[1]==='공원'||place[1]==='공공광장'){rect(svg,x-15,y-10,30,17,'#6b856c');for(let k=0;k<4;k++)tree(svg,x-12+k*7,y-7);}
 else {building(svg,x-13,y+2,26,11,place[1]==='기관'?24:11,z.color);}
 marker(svg,x,y+7,place[0],z.color,()=>open(i),true);
 });
 return svg;
}
const css='.cc-archive{max-width:920px;margin:0 auto;padding:0 0 24px;color:#232529;font-family:var(--font,monospace)}.cc-archive *{box-sizing:border-box}.cc-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px solid #26292c;border-bottom:1px solid #26292c;padding:7px 0;margin:14px 0;color:#4c5153;font-size:11px}.cc-map-shell{background:#202933;border:2px solid #24292c;padding:5px;box-shadow:3px 3px 0 #a4a5a2;overflow:hidden}.cc-map-svg{display:block;width:100%;height:auto;font-family:var(--font,monospace);image-rendering:pixelated}.cc-pin{cursor:pointer;outline:none}.cc-pin:hover rect:first-of-type,.cc-pin:focus-visible rect:first-of-type{stroke:#fff;stroke-width:1.6;fill:#46505b}.cc-pin:hover text,.cc-pin:focus-visible text{fill:#fff}.cc-btn{font:inherit;font-size:12px;line-height:1.4;color:#202126;background:#f2f1ec;border:1px solid #70716f;box-shadow:inset 1px 1px #fff,inset -1px -1px #b3b4b0;padding:7px 10px;cursor:pointer;text-align:left}.cc-btn:hover,.cc-btn:focus-visible{background:#e0e0dc;outline:1px dashed #24292c}.cc-btn[aria-pressed=true]{background:#232529;color:#fff;box-shadow:none}.cc-toolbar{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}.cc-note{color:#696d6d;font-size:11px;line-height:1.7;margin:8px 0 14px}.cc-copy{font-size:14px;line-height:1.85;margin:12px 0}.cc-archive h2{font-size:18px;margin:16px 0 7px}.cc-archive h3{font-size:14px;margin:16px 0 7px}.cc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:6px;margin:10px 0}.cc-grid .cc-btn{border-left:4px solid var(--cc-color,#666)}.cc-list{margin:6px 0 18px;border-top:1px solid #b7b8b5}.cc-row{width:100%;border:0;border-bottom:1px solid #b7b8b5;background:none;text-align:left;padding:9px 5px;display:flex;gap:8px;justify-content:space-between;align-items:center;font:inherit;cursor:pointer}.cc-row:hover{background:#e3e4df}.cc-row small{color:#606463;font-size:11px}.cc-detail{border-left:4px solid var(--cc-color,#777);background:#e8e8e3;padding:12px;margin:10px 0}.cc-links{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}.cc-links a{font-size:12px;border:1px solid #848580;padding:6px 9px}.cc-links a:hover{background:#e0e0d9}.cc-caption{font-size:10px;color:#666;margin:8px 0}.cc-archive .cc-selected{background:#d4dbd7}.cc-archive .cc-stamp{font-size:11px;color:#535957;border:1px dashed #9c9e99;padding:8px;margin:12px 0}@media(max-width:460px){.cc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cc-btn{font-size:11px;padding:7px}.cc-map-shell{padding:3px}.cc-copy{font-size:13px}}';
function mountStyle(){if(!document.getElementById('cross-city-style')){const style=E('style');style.id='cross-city-style';style.textContent=css;document.head.append(style)}}
function link(id,label){const a=E('a','',label);a.href='#'+id;return a}
let pendingZone=null,pendingPlace=null;
function navToMap(zone,place){pendingZone=zone;pendingPlace=place;location.hash='map'}
function overview(root){
 root.append(E('div','cc-strip','CROSS CITY / 도시 기록 · 2086'),E('p','cc-copy','크로스 시티는 2074년 공식 개방된 세계연방정부의 직할 수도다. 정치·행정의 중심인 동시에 각성자와 일반 시민, 다양한 기관이 함께 생활하는 도시다.'));
 root.append(E('h2','','도시 구조'),E('p','cc-copy','도심의 높은 지대에는 연방정부의 행정시설이 자리하고, 그 아래로 상업·업무지구와 기관별 시설이 이어진다. 도시의 넓은 면적은 일반 시민의 주거지, 학교, 시장, 공원, 교통시설로 이루어져 있다. 외곽에는 공업·물류시설과 봉쇄구역이, 지하에는 언더시티가 존재한다.'));
 root.append(E('div','cc-stamp','편집 중인 도시 구획 초안입니다. 지리 및 세부 시설은 추후 확정됩니다.'));
 const links=E('div','cc-links');links.append(link('map','도시 지도 →'),link('locations','주요 장소 →'));root.append(links);
}
function map(root){
 let zone=pendingZone,selected=pendingPlace,layer=zone==='under'?'under':'surface';pendingZone=null;pendingPlace=null;
 function draw(focus){
 root.replaceChildren();const z=data.find(d=>d.id===zone);
 const bar=E('div','cc-strip');bar.append(E('span','','CITYNET / '+(z?z.en:'CITY MAP')),E('span','','2086 · 지리 초안'));root.append(bar);
 const tools=E('div','cc-toolbar');
 if(z){tools.append(button('← 전체 도시',()=>{zone=null;selected=null;draw(true)}));if(selected!==null)tools.append(button('← '+z.name+' 지도',()=>{selected=null;draw(true)}));}
 else {for(const [l,t] of [['surface','지상 지도'],['under','지하 지도']]){const b=button(t,()=>{layer=l;draw(true)});b.setAttribute('aria-pressed',String(layer===l));tools.append(b)}}
 root.append(tools);
 if(z)root.append(E('h2','',z.name),E('p','cc-note',z.desc));
 else root.append(E('p','cc-note','지도 위의 이름을 누르면 해당 생활권의 확대 지도가 열립니다. 아래 목록에서도 이동할 수 있습니다.'));
 const shell=E('div','cc-map-shell');const open=id=>{zone=id;selected=null;draw(true)};
 shell.append(z?detailMap(z,i=>{selected=i;draw(true)}):overviewMap(open,layer));root.append(shell,E('p','cc-caption',z?'확대 지도 / 장소 배치는 확정 전 개념도입니다.':'도시 전체 / 축척 및 경계는 개념도입니다.'));
 if(z){
 if(selected!==null&&z.places[selected]){const p=z.places[selected],panel=E('section','cc-detail');panel.style.setProperty('--cc-color',z.color);panel.append(E('div','cc-note',p[1]+' / '+z.en),E('h2','',p[0]),E('p','cc-copy','이 장소의 상세 설정은 추후 등록됩니다.'));root.append(panel);}
 const grid=E('div','cc-grid');z.places.forEach((p,i)=>{const b=button(p[0],()=>{selected=i;draw(true)});b.style.setProperty('--cc-color',z.color);if(selected===i)b.classList.add('cc-selected');grid.append(b)});root.append(E('h3','','구역 내 장소'),grid);
 }else{const grid=E('div','cc-grid');data.filter(d=>layer==='under'?d.id==='under':d.id!=='under').forEach(d=>{const b=button(d.name+' ↗',()=>open(d.id));b.style.setProperty('--cc-color',d.color);grid.append(b)});root.append(E('h3','','구역 선택'),grid);}
 const links=E('div','cc-links');links.append(link('city','← 크로스 시티'),link('locations','주요 장소 →'));root.append(links);if(focus){root.setAttribute('tabindex','-1');root.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'auto'})}
 }draw(false);
}
function locations(root){
 root.append(E('div','cc-strip','CITYNET / LOCATION INDEX'),E('p','cc-note','주요 채팅방 및 장소 목록. 항목을 누르면 해당 구역의 확대 지도가 열립니다.'));
 const official=['포스 본부','크로스 시티 중심가','벨벳 환락가','지하 하수도(언더시티)','아틀라스 사령부','아크 집결지','엔터프라이즈 타워','외곽 봉쇄구역'];
 function row(z,p,i){const b=button('',()=>navToMap(z.id,i),'cc-row');const name=E('span','',p[0]),meta=E('small','',z.name+' ↗');b.append(name,meta);return b}
 const main=E('div','cc-list');official.forEach(n=>{for(const z of data){const i=z.places.findIndex(p=>p[0]===n);if(i>=0){main.append(row(z,z.places[i],i));break;}}});root.append(E('h2','','주요 장소'),main,E('h2','','추가 장소 · 제안'));
 data.forEach(z=>{const rest=z.places.map((p,i)=>({p,i})).filter(({p})=>!official.includes(p[0]));if(!rest.length)return;const list=E('div','cc-list');rest.forEach(({p,i})=>list.append(row(z,p,i)));root.append(E('h3','',z.name),list)});
 const links=E('div','cc-links');links.append(link('map','도시 지도 →'),link('city','← 크로스 시티'));root.append(links);
}
window.CrossCityArchive={has:id=>ids.has(id),render(id,container){mountStyle();const root=E('section','cc-archive');container.append(root);if(id==='map')map(root);else if(id==='locations')locations(root);else overview(root)}};
})();
