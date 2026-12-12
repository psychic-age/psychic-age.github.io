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
const css='.cc-archive{max-width:920px;margin:0 auto;padding:0 0 24px;color:#232529;font-family:var(--font,monospace)}.cc-archive *{box-sizing:border-box}.cc-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px solid #26292c;border-bottom:1px solid #26292c;padding:7px 0;margin:14px 0;color:#4c5153;font-size:11px}.cc-map-shell{background:#202933;border:2px solid #24292c;padding:5px;box-shadow:3px 3px 0 #a4a5a2;overflow:hidden}.cc-map-svg{display:block;width:100%;height:auto;font-family:var(--font,monospace);image-rendering:pixelated}.cc-pin{cursor:pointer;outline:none}.cc-pin:hover rect:first-of-type,.cc-pin:focus-visible rect:first-of-type{stroke:#fff;stroke-width:1.6;fill:#46505b}.cc-pin:hover text,.cc-pin:focus-visible text{fill:#fff}.cc-btn{font:inherit;font-size:12px;line-height:1.4;color:#202126;background:#f2f1ec;border:1px solid #70716f;box-shadow:inset 1px 1px #fff,inset -1px -1px #b3b4b0;padding:7px 10px;cursor:pointer;text-align:left}.cc-btn:hover,.cc-btn:focus-visible{background:#e0e0dc;outline:1px dashed #24292c}.cc-btn[aria-pressed=true]{background:#232529;color:#fff;box-shadow:none}.cc-toolbar{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}.cc-note{color:#696d6d;font-size:11px;line-height:1.7;margin:8px 0 14px}.cc-copy{font-size:14px;line-height:1.85;margin:12px 0}.cc-archive h2{font-size:18px;margin:16px 0 7px}.cc-archive h3{font-size:14px;margin:16px 0 7px}.cc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:6px;margin:10px 0}.cc-grid .cc-btn{border-left:4px solid var(--cc-color,#666)}.cc-list{margin:6px 0 18px;border-top:1px solid #b7b8b5}.cc-row{width:100%;border:0;border-bottom:1px solid #b7b8b5;background:none;text-align:left;padding:9px 5px;display:flex;gap:8px;justify-content:space-between;align-items:center;font:inherit;cursor:pointer}.cc-row:hover{background:#e3e4df}.cc-row small{color:#606463;font-size:11px}.cc-detail{border-left:4px solid var(--cc-color,#777);background:#e8e8e3;padding:12px;margin:10px 0}.cc-links{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}.cc-links a{font-size:12px;border:1px solid #848580;padding:6px 9px}.cc-links a:hover{background:#e0e0d9}.cc-caption{font-size:10px;color:#666;margin:8px 0}.cc-archive .cc-selected{background:#d4dbd7}.cc-archive .cc-stamp{font-size:11px;color:#535957;border:1px dashed #9c9e99;padding:8px;margin:12px 0}@media(max-width:460px){.cc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cc-btn{font-size:11px;padding:7px}.cc-map-shell{padding:3px}.cc-copy{font-size:13px}}';
function mountStyle(){if(!document.getElementById('cross-city-style')){const style=E('style');style.id='cross-city-style';style.textContent=css;document.head.append(style)}}
function link(id,label){const a=E('a','',label);a.href='#'+id;return a}
let pendingZone=null,pendingPlace=null;
function navToMap(zone,place){pendingZone=zone;pendingPlace=place;location.hash='map'}
function overview(root){
 root.append(E('div','cc-strip','CROSS CITY / 도시 기록 · 2086'),E('p','cc-copy','크로스 시티는 2074년 공식 개방된 세계연방정부의 직할 수도다. 정치·행정의 중심인 동시에 각성자와 일반 시민, 다양한 기관이 함께 생활하는 도시다.'));
 root.append(E('h2','','도시 구조'),E('p','cc-copy','도시 상단의 수도 크라운에서 서쪽 연결교를 건너면 포스 본부 방향이다. 계단과 승강로 아래에는 중앙역과 중심 상권이 펼쳐지고, 강변 업무지구와 벨벳은 강 건너의 생활권과 연결된다. 큰 길을 벗어나면 시장과 학교, 주택, 공원이 이어진다. 외곽에는 물류와 봉쇄선, 도시 아래에는 폐역과 수로를 포함한 언더시티가 있다.'));
 root.append(E('div','cc-stamp','편집 중인 도시 구획 초안입니다. 지리 및 세부 시설은 추후 확정됩니다.'));
 const links=E('div','cc-links');links.append(link('map','도시 지도 →'),link('locations','주요 장소 →'));root.append(links);
}
/* CITYNET CARTOGRAPHY / isolated upgrade. */
const cityAtlas={
 capital:{name:'수도 크라운',tag:'상단 단구 · 연방 행정권',tone:'유백색 관청과 거대한 옹벽. 아래쪽 도심에서 올라오는 계단마다 광장의 소란이 조금씩 옅어진다.',walk:'중앙역 → 크라운 승강로 → 시민광장 → 청사 전면',tiles:'crown'},
 force:{tag:'크라운 서쪽 · 포스 생활권',tone:'청사 뒤편까지 방송 케이블이 이어진다. 정면 광장에서는 촬영 대기 줄과 일반 통근객의 동선이 겹친다.',walk:'시민광장 → 서쪽 연결교 → 포스 본부 → 방송거리',tiles:'ridge'},
 asylum:{tag:'동부 병원지구 · 진료와 연구',tone:'가로수 사이로 외래 환자와 야간 교대 인력이 지나간다. 멀리 보이는 연구동은 종합병원 입구와 같은 길을 쓰지 않는다.',walk:'중앙역 동문 → 외래 광장 → 종합병원 → 연구동 경계',tiles:'green'},
 atlas:{tag:'북서 능선 · 제한 구역',tone:'관사 지붕과 사령부의 평평한 방벽이 한 화면에 들어온다. 일상 구역은 관문 앞에서 끝나고, 그 뒤로 도로 폭이 넓어진다.',walk:'북서 순환로 → 관사 입구 → 사령부 관문',tiles:'base'},
 downtown:{tag:'중앙 분지 · 환승과 상업',tone:'한 층 아래로 내려가면 지상 광장에서 보던 간판의 뒷면이 나온다. 큰 교차로 뒤에는 장사 마친 가게와 늦게 여는 식당이 붙어 있다.',walk:'크라운 아래 계단 → 중앙역 → 쇼핑거리 → 카페거리',tiles:'market'},
 enterprise:{tag:'동쪽 강변 · 업무와 쇼룸',tone:'유리 타워의 기단부엔 출근 인파가, 반대편 하역로엔 밤샘 정비 차량이 모인다. 퇴근길은 자연스럽게 벨벳 방향으로 휘어진다.',walk:'중앙역 동쪽 고가 → 쇼룸가 → 엔터프라이즈 타워',tiles:'tower'},
 residential:{tag:'남서 사면 · 시민의 일상',tone:'앞집 창문만큼 가까운 빨랫줄, 버스가 회차하는 시장길, 도서관 닫는 시간까지 불이 켜진 언덕. 지도에서 제일 넓은 곳은 의외로 평범하다.',walk:'시장 정류장 → 재래시장 → 시립도서관 → 동네 공원',tiles:'homes'},
 velvet:{tag:'남동 골목 · 야간 상권',tone:'큰길의 공연장 뒤로 돌아가면 숙박가와 서비스 골목이 겹친다. 한 블록 차이로 유리 간판 대신 천으로 가린 출입문이 보인다.',walk:'타워 남문 → 공연 거리 → 환락가 안쪽 → 호텔가',tiles:'neon'},
 industry:{tag:'하류 · 공업과 물류',tone:'강을 따라 창고가 길게 뻗는다. 정비 골목은 작고 낮은데, 그 바로 뒤 철도 화물선은 주거지까지 돌아서 나간다.',walk:'남서 교량 → 정비거리 → 물류 터미널 → 노동자 주택가',tiles:'rail'},
 outer:{tag:'외곽 · 출입 통제선',tone:'살아 있는 시가지와 폐쇄된 구시가지 사이에 도로가 한 번 크게 꺾인다. 바깥 풍경을 묘사할 때는 지면의 단절이 먼저 보인다.',walk:'동남 순환로 → 외곽 관문 → 완충지대',tiles:'wall'},
 under:{tag:'지하 · 비공식 생활권',tone:'배수관, 막힌 역, 임시 상가가 서로 다른 깊이에 놓여 있다. 지도 선은 길의 연속성만 뜻하며 통행 허가나 안전을 보장하지 않는다.',walk:'지상 연결부 → 폐역 층 → 배수 층 · 일부 경로 미기재',tiles:'sewer'}
};
const landmarks={
 '포스 본부':['크라운 쪽에서 연결교를 건너면 본부 전면광장이 나온다. 방송시설로 향하는 사람과 민원 동선이 광장 가장자리에서 갈라진다.','포스 문서', '#force'],
 '크로스 시티 중심가':['중앙역 출구와 대형 전광판이 만나는 도심. 광고 화면 아래는 출퇴근 동선이고, 가판대 뒤쪽 계단을 내려가면 식당과 오래된 가게가 연달아 있다.'],
 '벨벳 환락가':['메인 거리에는 공연을 기다리는 사람들이 모이고 호텔 뒤편에는 배달용 출입구가 붙어 있다. 지도상 하나의 생활권일 뿐, 단일 운영 주체를 뜻하지 않는다.','벨벳 문서','#velvet'],
 '지하 하수도(언더시티)':['낮은 수로와 점검용 둑길이 나란히 뻗다가 철도 아래에서 갈라진다. 대화 소리가 유난히 멀리 가지만, 물이 깊어지는 구간의 표식은 공식 지도가 제공하지 않는다.'],
 '아틀라스 사령부':['북서 능선의 제한 구역. 일반 도로와 사령부 구내는 관문으로 갈리며, 관사나 주변 도로에 있다는 것만으로 내부 진입이 허용되지는 않는다.','아틀라스 문서','#atlas'],
 '아크 집결지':['언더시티 안의 비공식 거점. 이 지도는 위치를 개략적인 구역으로만 표시하며, 실제 출입 동선이나 비공개 설정은 제공하지 않는다.'],
 '엔터프라이즈 타워':['전망이 트인 기업 업무지구의 수직 기준점. 시민이 드나드는 하부 쇼룸과 통제된 업무층의 동선이 나뉜다.','엔터프라이즈 문서','#enterprise'],
 '외곽 봉쇄구역':['운영 중인 시가지 바깥에 놓인 통제 구역. 경계 표식은 개략적이며 지도의 선이 민간인 출입 허가를 대신하지 않는다.'],
 '중앙역':['언덕과 저지대를 잇는 환승점. 크라운 쪽 경사 출구, 상권 쪽 평지 출구, 동부 업무지구행 고가가 서로 다른 높이에서 만난다.'],
 '시립도서관':['시장과 주거 골목 사이의 낮은 건물. 도서 반납함은 가로변 쪽, 열람실 창은 공원을 향한다. 도심의 소란에서 한 발 물러난 만남 장소.'],
 '종합병원':['외래 접수 앞에 환승 정류장이 있어 병원 이용객과 교대 직원이 섞인다. 외래 구역과 연구동의 통제 범위를 구분한다.','어사일럼 문서','#asylum'],
 '연구동':['외래 쪽에서 건물 외벽이 보이나 환자나 방문객의 동선과 별개다. 지도에는 공개 가능한 외부 경계만 놓았다.','어사일럼 문서','#asylum'],
 '시립공원':['역 앞의 넓은 길에서 한 블록 비켜 있다. 벤치와 낮은 계단이 강변 쪽으로 내려가고, 출근 시간 이후에는 통학로와 산책로가 겹친다.'],
 '재래시장':['시가지 주도로에서 가장 먼저 폭이 좁아지는 거리. 가게마다 차양 높이가 달라 시장 끝의 완만한 오르막을 걸으면 지붕이 계단처럼 겹쳐 보인다.'],
 '폐쇄된 지하역':['지상에서 이어지던 계단이 중간에서 잠긴다. 철도 층과 배수 층을 혼동하기 쉬운 지점이라 단면도에서 별도로 표시한다.']
};
Object.assign(landmarks,{
 '연방정부 청사':['크라운 단구의 가장 높은 지점. 넓은 계단은 광장으로 이어지고, 승강로를 타고 올라온 시민은 계단 아래에서 본관을 올려다보게 된다.'],
 '중앙광장':['옹벽 바로 위 열린 마당. 관공서 점심시간에는 벤치가 차고, 퇴근 무렵이면 포스 쪽 연결교를 건너가는 사람이 많다.'],
 '연방의회':['낮은 청사들이 둘러싼 높고 넓은 건물. 민원과 참관 동선이 같은 마당을 지나지만 안쪽에서 갈라진다.'],
 '외교단지':['크라운 동쪽 완만한 사면. 관용 차량과 통역 인력이 오가는 조용한 블록이라 중앙광장과는 소리의 결이 다르다.'],
 '히어로 훈련시설':['본부 뒤쪽 완충 지대. 방음벽과 공개 관람 구역 사이로 훈련 일정표가 걸린다. 구체적인 시설 내부 배치는 전시하지 않는다.'],
 '방송국':['같은 벽면에 스튜디오 대기실과 편집실 창이 층별로 이어진다. 생방송 전의 조용한 대기와 방송 후의 인파가 뚜렷하게 갈린다.'],
 '히어로 기념광장':['등판에 이름이 새겨진 기념벽 앞에서 추모객과 관광객의 걸음이 섞인다. 아침에는 방송거리로 향하는 지름길이기도 하다.'],
 '어사일럼 본부':['동부 생활권의 안내 표지가 모이는 지점. 방문객에게 보이는 공개 접견부와 건물 안쪽의 업무시설은 같은 동선이 아니다.','어사일럼 문서','#asylum'],
 '보육시설':['병원 정문에서 한 블록 들어간 낮은 건물. 통학과 면회 시간에 앞마당이 붐벼도 연구동과 직접 연결되지는 않는다.'],
 '훈련장':['관문 안쪽의 개활지. 구역 바깥에서도 낮은 옹벽 너머로 상부 구조물은 보이지만 민간 통행로는 닿지 않는다.'],
 '군수시설':['능선 뒤쪽에 길고 낮은 동이 늘어선다. 화물로와 일반 통근로는 관문 부근부터 서로 다른 방향으로 빠진다.'],
 '관사':['사령부와 같은 능선에 있지만 지상의 일상은 훨씬 조용하다. 골목 초입에 정류장과 작은 상가를 두는 배치안이다.'],
 '쇼핑거리':['큰 상점의 유리문과 작은 가게의 금속 셔터가 같은 블록에 있다. 대로의 인파를 피해 돌아가는 골목마다 배송 표지가 붙어 있다.'],
 '광장 카페거리':['중앙역에서 시장 쪽으로 꺾이는 낮은 단. 테이블 높이에서 보면 위쪽 도로의 신발과 계단 난간이 눈에 들어온다.'],
 '기업 업무단지':['타워 주변의 연결 보행층과 저층 업무동. 공용 포디움이 열려 있어도 각 건물의 상층 출입 조건은 다르다.'],
 '안드로이드 판매거리':['대형 쇼룸 전시창과 소형 수리점이 이웃한다. 신형 제품 시연이 끝나면 맞은편 가게의 부품 선반이 더 잘 보인다.'],
 '복합상업시설':['위쪽 고가 보행로와 아래쪽 배달 진입로가 같은 건물을 감싼다. 어느 층으로 들어가느냐에 따라 상점가와 업무층 동선의 인상이 달라진다.'],
 '일반 주택가':['낮은 다가구 주택과 외부 계단이 경사를 따라 잘게 끊긴다. 경사진 골목의 중간마다 평평한 작은 휴식 지점이 있다.'],
 '아파트 단지':['오래된 동과 새로 지어진 동 사이에 통학로가 지난다. 낮은 상가 줄과 작은 공터가 큰 건물의 그림자를 끊어준다.'],
 '학교·대학가':['언덕 중간의 버스 정류장에 등교 시간인 사람과 교대근무를 마친 사람이 섞인다. 작은 식당가가 대로에서 한 단 물러나 있다.'],
 '동네 공원':['담장을 낮춘 녹지라 인근 주택의 창문과 시선이 닿는다. 시장과 도서관 사이를 걷다 잠깐 방향을 바꿀 수 있는 곳.'],
 '공연장':['전면의 객석 입장 줄과 뒤편의 장비 하역이 따로 움직인다. 공연이 끝나고 문이 열리는 순간 골목의 보행 흐름이 바뀐다.'],
 '클럽 거리':['한낮에는 닫힌 출입문만 늘어서지만 밤에는 간판들이 다른 높이에서 켜진다. 좁은 옆길이 큰길 사이의 지름길이다.'],
 '호텔가':['공연 거리보다 한 블록 조용한 숙박가. 택시가 서는 전면과 야간 배달이 몰리는 후면의 분위기가 확연히 다르다.'],
 '공업단지':['낮은 작업동 지붕이 강 건너 아파트에서 보인다. 교대가 끝난 시간에는 화물 차량보다 도보 인파가 먼저 길을 채운다.'],
 '물류 터미널':['창고 앞 차량 대기열과 뒤편 철도 하역이 교차하지 않도록 나뉜다. 일반 시민의 이동은 바깥 정류장과 옆길로 이어진다.'],
 '정비거리':['덜 닫힌 셔터 사이로 작업등이 새어 나온다. 공업단지보다 건물 높이가 낮고 가게마다 맡는 장비가 다르다.'],
 '노동자 주택가':['물류시설과 강변 사이의 작은 생활권. 작업복 차림의 손님이 들르는 식당과 새벽까지 문 여는 가게를 놓았다.'],
 '폐쇄된 구시가지':['운영 중인 시가지의 직선 도로가 울타리 앞에서 끊긴다. 건물 윤곽은 읽을 수 있지만 내부나 안전한 길은 표시하지 않는다.'],
 '외곽 관문':['간선도로가 외곽의 완충선과 만나는 표시점. 공개 지도는 검문 절차와 통과 가능 여부를 싣지 않는다.'],
 '완충지대':['막힌 도로와 낮은 둔덕 사이의 넓은 빈 구간. 가까운 곳에 건물이 하나 적다는 사실만으로도 중심가와 다른 거리감이 난다.'],
 '지하 상가':['지상과 이어지던 상업 통로의 일부. 영업 중인 가게와 잠긴 셔터가 맞붙어 있어 같은 층에서도 구간별로 분위기가 다르다.']
});
const neighborZones={capital:['force','downtown'],force:['capital','downtown'],asylum:['downtown','enterprise'],atlas:['capital','industry'],downtown:['capital','residential','enterprise'],enterprise:['asylum','velvet','downtown'],residential:['downtown','industry'],velvet:['enterprise','downtown','under'],industry:['residential','outer'],outer:['industry','atlas'],under:['downtown','velvet']};
const typeNotes={'공공광장':'건물 사이가 열리는 곳이라 인파와 시야의 방향을 잡기 쉽다. 주변 골목과 높이 차를 역극에 활용할 수 있다.','교통':'도보와 차량의 동선이 갈라지는 결절점. 대합실이나 바깥 정류장을 경계로 분위기가 달라진다.','주거':'생활 시설이 가까운 구역이다. 출퇴근 외에도 통학, 장보기, 교대근무 같은 일상이 장소의 시간을 만든다.','상업':'대로 쪽 공개 출입구와 뒷골목 배송 동선이 나뉜다. 영업시간 전후 거리의 밀도가 크게 달라진다.','통제':'공개 지도는 경계와 주변 지형만 보여준다. 지도상의 인접 구역과 진입 가능 여부는 다르다.','지하':'지상 도로와 같은 위치에 보이더라도 층위가 다르다. 연결점 표시가 있는 곳을 기준으로 읽는다.'};
const officialNames=['포스 본부','크로스 시티 중심가','벨벳 환락가','지하 하수도(언더시티)','아틀라스 사령부','아크 집결지','엔터프라이즈 타워','외곽 봉쇄구역'];
const zName=z=>cityAtlas[z.id].name||z.name;
const lookup=(q)=>String(q||'').normalize('NFC').toLowerCase().replace(/[\s·ㆍ()_-]/g,'');
const allPlaces=data.flatMap(z=>z.places.map((p,i)=>({z,p,i,main:officialNames.includes(p[0])})));
const CITY_W=544,CITY_H=336;
const pinPos={capital:[270,68],force:[199,117],asylum:[405,108],atlas:[112,72],downtown:[279,165],enterprise:[449,159],residential:[148,210],velvet:[384,227],industry:[117,274],outer:[466,269]};
const localLayouts={
 crown:{bg:'#293633',road:['M0 143H161V112H263V76H544','M264 336V223H311V176H544','M72 0V88H161V112'],points:[[282,99],[205,188],[409,99],[421,249]]},
 ridge:{bg:'#24323d',road:['M0 158H149V120H277V88H544','M115 336V224H268V142','M360 0V194H544'],points:[[206,129],[376,111],[379,225],[122,239]]},
 green:{bg:'#283932',road:['M0 171H154V128H360V102H544','M130 336V220H275V128','M420 0V217H544'],points:[[355,116],[175,188],[453,77],[335,256]]},
 base:{bg:'#293338',road:['M0 247H153V171H324V134H544','M324 134V0','M440 336V247H324V134'],points:[[312,101],[152,110],[450,184],[134,266]]},
 market:{bg:'#34322d',road:['M0 174H544','M253 0V336','M86 0V111H253','M395 336V213H544'],points:[[268,134],[124,178],[358,166],[151,75],[417,250]]},
 tower:{bg:'#233636',road:['M0 200H163V141H417V96H544','M165 336V200','M300 0V252H544'],points:[[328,113],[437,144],[201,217],[374,278]]},
 homes:{bg:'#303c32',road:['M0 128H106V193H270V250H544','M179 0V105H318V167H544','M119 336V235H162V193'],points:[[97,103],[229,88],[429,112],[157,213],[322,204],[435,264]]},
 neon:{bg:'#382d39',road:['M0 125H129V161H403V115H544','M97 336V232H221V161','M413 336V238H345V161'],points:[[277,118],[137,108],[331,234],[455,200]]},
 rail:{bg:'#373631',road:['M0 161H544','M105 0V100H390V161','M247 336V215H399V161'],points:[[136,98],[393,104],[304,219],[125,255]]},
 wall:{bg:'#373032',road:['M0 128H219V178H350V229H544','M257 336V252H350V229','M90 0V128'],points:[[367,227],[389,92],[211,151],[138,232]]},
 sewer:{bg:'#222c2c',road:['M0 72H116V143H255V83H544','M0 245H184V188H423V263H544','M423 188V83','M255 188V143','M116 143V245'],points:[[276,172],[112,90],[402,229],[448,131]]}
};
function cityLabel(svg,x,y,label,color,fn,active=false){
 const g=S('g',{class:'cca-pin',role:'button',tabindex:'0','aria-label':label,'aria-pressed':String(active)},svg);
 const t=S('title',{},g);t.textContent=label;
 const w=Math.max(38,label.length*8+16);
 rect(g,x-w/2-5,y-6,w+10,35,'transparent');
 path(g,'M'+x+' '+(y-8)+'l4 4-4 4-4-4z',color,{stroke:'#12191a'});
 rect(g,x-w/2,y+3,w,15,active?'#fbefce':'#121b21',{stroke:color,'stroke-width':1.25});
 const txt=S('text',{x,y:y+14,'text-anchor':'middle',fill:active?'#142224':'#f5e9cd','font-size':8.5},g);txt.textContent=label;
 g.addEventListener('click',fn);
 g.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}});
}
function avenue(p,d,w,col,kind='street'){
 path(p,d,'none',{stroke:'#111820','stroke-width':w+5,'stroke-linejoin':'bevel'});
 path(p,d,'none',{stroke:col,'stroke-width':w,'stroke-linejoin':'bevel'});
 path(p,d,'none',{stroke:kind==='rail'?'#d2a371':'#a39b7e','stroke-width':kind==='rail'?2:.9,'stroke-dasharray':kind==='rail'?'2 4':'4 5','stroke-linejoin':'bevel'});
}
function writing(p,x,y,value,color='#c3b48e',size=8){
 const a=S('text',{x,y,fill:color,'font-size':size,opacity:.85},p);a.textContent=value;
}
function mapGrain(p,rng,color){
 for(let i=0;i<210;i++)rect(p,2+Math.floor(rng()*538),2+Math.floor(rng()*330),2+Math.floor(rng()*12),1+Math.floor(rng()*4),color,{opacity:0.15+rng()*.28});
}
function blocks(p,seeds,rng,colors,dense=10){
 for(const [cx,cy,w,h,bias=0] of seeds){
  for(let y=cy;y<cy+h;y+=dense)for(let x=cx;x<cx+w;x+=dense){
   if(rng()<.18){tree(p,x,y);continue}
   const a=4+Math.floor(rng()*6);
   building(p,x+Math.floor(rng()*4),y+Math.floor(rng()*5),a,4,4+Math.floor(rng()*9)+bias,colors[Math.floor(rng()*colors.length)]);
  }
 }
}
function mapFrame(svg,base,title,id){
 rect(svg,0,0,CITY_W,CITY_H,base);
 rect(svg,6,6,CITY_W-12,CITY_H-12,'none',{stroke:'#8c9d9270','stroke-width':1});
 writing(svg,15,19,'CITYNET / '+title,'#e0d1a9',8);
 writing(svg,15,325,id+' / 2086','#a8c4ba',8);
 path(svg,'M510 30v-14l-5 6m5-6 5 6','none',{stroke:'#dfd3b0','stroke-width':1});
 writing(svg,507,41,'N','#e0d1a9',8);
 for(let i=0;i<4;i++)rect(svg,475+i*10,318,10,3,i%2?'#2c393d':'#c4b891');
}
/* Vector pixel art, rendered below the existing accessible district pins. */
const project=(p,points,fill,extra)=>S('polygon',{points:points.map(v=>v.join(',')).join(' '),fill,...extra},p);
function pixelLine(p,d,col,w=1,extra={}){return path(p,d,'none',{stroke:col,'stroke-width':w,'stroke-linejoin':'miter',...extra});}
function futureGrid(p,w=544,h=336){
 for(let x=10;x<w-9;x+=12)pixelLine(p,'M'+x+' 10V'+(h-10),'#2b3a56',.5,{opacity:x%48===10?.58:.23});
 for(let y=10;y<h-9;y+=12)pixelLine(p,'M10 '+y+'H'+(w-10),'#2b3a56',.5,{opacity:y%48===10?.55:.23});
}
function nightRiver(p){
 const d='M22 211L70 194H130L188 218H239L294 248H338L405 212H449L523 181';
 pixelLine(p,d,'#050b18',27);pixelLine(p,d,'#10263d',20);pixelLine(p,d,'#1b4558',12);
 pixelLine(p,d,'#2a899d',1,{opacity:.7,'stroke-dasharray':'24 9 7 16'});
 const r=rand(311);for(let i=0;i<40;i++){const x=25+r()*490,y=208+12*Math.sin(x/46)+r()*13;if((x<175)||(x>388))rect(p,x,y,2+r()*8,1,i%2?'#256575':'#58506d',{opacity:.45})}
}
function deck(p,x,y,w,h,c,kind){
 const ox=10,oy=7;
 project(p,[[x+ox,y+oy],[x+w+ox,y+oy],[x+w+ox,y+h+oy],[x+ox,y+h+oy]],'#040811',{opacity:.9});
 project(p,[[x,y],[x+w-ox,y],[x+w,y+oy],[x+w,y+h-oy],[x+w-ox,y+h],[x+ox,y+h],[x,y+h-oy]],c,{stroke:'#596580','stroke-width':1});
 project(p,[[x+ox,y+h],[x+w-ox,y+h],[x+w,y+h-oy],[x+w,y+h-oy+7],[x+w-ox,y+h+7],[x+ox,y+h+7]],'#101327');
 pixelLine(p,'M'+(x+12)+' '+(y+h-3)+'H'+(x+w-12),kind==null?'#435975':kind,1,{opacity:.7,'stroke-dasharray':'7 2 2 3'});
}
function antenna(p,x,y,c){rect(p,x,y-14,1,14,'#7a879a');rect(p,x-2,y-9,5,1,'#939daf');rect(p,x,y-15,1,2,c);}
function windowStack(p,x,y,w,h,edge,body,accent,seed=1){
 const sl=6,oh=5, r=rand(seed),base=y+h;
 rect(p,x+6,base-3,w+6,8,'#060916',{opacity:.9});
 project(p,[[x+w,y],[x+w+sl,y-oh],[x+w+sl,base-oh],[x+w,base]],edge);
 rect(p,x,y,w,h,body,{stroke:'#111422','stroke-width':1});
 project(p,[[x,y],[x+sl,y-oh],[x+w+sl,y-oh],[x+w,y]],shade(body,25));
 for(let a=2;a<h-3;a+=4){for(let b=2;b<w-2;b+=4){const v=r();if(v>.24)rect(p,x+b,y+a,2,1,v>.86?accent:v>.47?'#d8c28d':shade(body,25),{opacity:v>.86?1:.72});}}
 rect(p,x+w-2,y+2,1,h-5,accent,{opacity:.75});return {x,y,w,h};
}
function megastructure(p,k,x,y,c,scale=1){
 const g=S('g',{transform:'translate('+x+' '+y+') scale('+scale+')'},p),glass='#263857',dark='#141d35',edge='#172644';
 if(k==='capital'){
  deck(g,-40,1,80,17,'#33456a',c);windowStack(g,-29,-22,58,24,edge,'#566381',c,22);
  windowStack(g,-13,-46,25,26,edge,'#647897',c,15);windowStack(g,-6,-61,11,17,'#4c5c7b','#93a9bb',c,14);
  antenna(g,0,-61,'#f8edbc');pixelLine(g,'M-28 -10H28','#dbf1f4',2);rect(g,-8,-16,16,13,'#bed9e7');
  for(let j=0;j<5;j++)pixelLine(g,'M'+(-15-j*3)+' '+(18+j*2)+'H'+(15+j*3),'#7f879a',1);
 }else if(k==='force'){
  deck(g,-30,1,60,14,'#25345a',c);
  for(const t of [[-22,-29,15,32], [6,-35,16,38], [-8,-15,16,20]])windowStack(g,...t,edge,glass,c,t[0]+551);
  pixelLine(g,'M-22 -21L-11 -36L0 -23L12 -39L23 -23',c,2);
  rect(g,-15,-13,31,2,'#9babff');rect(g,-10,-5,20,1,'#eef5ff');antenna(g,15,-35,c);
 }else if(k==='enterprise'||k==='tower'){
  deck(g,-31,2,62,15,'#304852',c);
  windowStack(g,-13,-61,26,66,'#123948','#184351',c,66);windowStack(g,-8,-72,15,13,'#12453d','#236066',c,17);
  for(let i=0;i<4;i++){rect(g,-15,-53+i*13,32,2,c,{opacity:.8});rect(g,13,-53+i*13,10,1,'#b9ffe4');}
  antenna(g,1,-72,c);windowStack(g,20,-20,9,24,edge,'#344460',c,91);
 }else if(k==='asylum'||k==='green'){
  deck(g,-35,0,70,17,'#33365d',c);
  windowStack(g,-23,-21,45,25,'#302b58','#5e5981',c,71);windowStack(g,-9,-39,18,21,'#454778','#7c79ab',c,99);
  project(g,[[-24,-23],[-18,-31],[17,-31],[23,-23]],'#6b5a9f');pixelLine(g,'M-17 -28H17',c,2);
  pixelLine(g,'M-13 -9H13M0 -16V-2','#e7e2fe',2);
 }else if(k==='velvet'||k==='neon'){
  deck(g,-34,2,68,14,'#3c3356',c);windowStack(g,-21,-30,14,35,'#472442','#533058',c,33);
  windowStack(g,-1,-43,15,48,'#4a264e','#62335e',c,35);windowStack(g,17,-21,12,26,'#52294e','#6c3f5d',c,37);
  pixelLine(g,'M-28 -11H29',c,3);pixelLine(g,'M0 -32H16V-25H0Z','#ffaddf',1);
  rect(g,-20,-25,3,15,'#eda8f8');rect(g,26,-16,9,2,'#ffaa67');
 }else if(k==='atlas'||k==='base'||k==='outer'||k==='wall'){
  deck(g,-31,1,62,12,'#344353',c);
  const far=k==='outer'||k==='wall';
  windowStack(g,-25,-14,44,20,'#1c2b4b','#465870',c,8);
  project(g,[[-29,-12],[-19,-22],[13,-22],[26,-13]],far?'#594450':'#45607a');
  for(let i=0;i<5;i++)rect(g,-21+i*9,-14,4,2,c);
  antenna(g,-18,-22,'#ff8c88');antenna(g,15,-20,c);
  if(far){pixelLine(g,'M-33 5H34','#fe8a86',2,{'stroke-dasharray':'5 4'});rect(g,22,-12,5,17,'#674b6d');}
 }else if(k==='downtown'||k==='market'){
  deck(g,-36,1,72,15,'#453f58',c);
  windowStack(g,-24,-27,17,31,'#39405e','#46536f',c,38);windowStack(g,7,-22,19,26,'#3d4161','#505571',c,45);
  project(g,[[-16,-9],[-5,-19],[26,-19],[30,-10],[18,-4],[-9,-4]],'#7d6675',{stroke:c});
  pixelLine(g,'M-5 -12H21',c,2);rect(g,-29,-19,14,7,'#ffc68b');rect(g,-27,-17,10,2,'#7b3c65');
 }else if(k==='residential'||k==='homes'){
  deck(g,-32,4,65,12,'#354557',c);
  for(const t of [[-29,-29,14,34],[-7,-39,15,44],[16,-30,14,35]])windowStack(g,...t,edge,k==='homes'?'#435b72':'#3f5368',c,t[0]+699);
  for(const j of [-20,3]){rect(g,j,-13,23,4,'#678176');rect(g,j,-15,23,1,'#acdec2');}
  pixelLine(g,'M-28 -22H26','#c3ddbf',1,{opacity:.6,'stroke-dasharray':'4 2 7 6'});
 }else{
  deck(g,-32,1,64,14,'#354054',c);
  windowStack(g,-29,-16,44,21,edge,'#464e63',c,39);
  for(const j of [-16,3,22]){rect(g,j,-25,4,23,'#59607a');rect(g,j,-27,13,2,c);rect(g,j+12,-27,1,12,c);}
  pixelLine(g,'M-27 -8H18',c,2,{'stroke-dasharray':'5 2'});
 }
 return g;
}
function skyRail(p,d,col,heavy=false){
 pixelLine(p,d,'#090b18',heavy?10:7,{transform:'translate(2 6)',opacity:.84});
 pixelLine(p,d,'#181d35',heavy?8:5);pixelLine(p,d,shade(col,-38),heavy?5:3);
 pixelLine(p,d,col,heavy?2:1,{'stroke-dasharray':heavy?'13 2':'8 3',opacity:.97});
}
function railStation(p,x,y,c,size=1){
 const g=S('g',{transform:'translate('+x+' '+y+') scale('+size+')'},p);
 project(g,[[-9,-1],[-4,-6],[8,-6],[12,-1],[8,3],[-6,3]],'#171831',{stroke:c});
 rect(g,-4,-2,10,1,'#fff0be');rect(g,-3,3,1,7,c,{opacity:.55});rect(g,7,3,1,7,c,{opacity:.55});
}
function skyTrain(p,x,y,c){
 const g=S('g',{transform:'translate('+x+' '+y+')'},p);
 path(g,'M-12 1l4-5h19l5 3v3h-28z','#c0ccdc',{stroke:'#282448','stroke-width':1});
 rect(g,-6,-2,16,2,'#162a4b');rect(g,-6,1,17,1,c);rect(g,13,0,3,1,'#fbf4bc');
}
function cityPins(p,open){
 data.filter(z=>z.id!=='under').forEach(z=>{const [x,y]=pinPos[z.id];cityLabel(p,x,y,z.id==='downtown'?'중심가':z.id==='residential'?'생활·주거':z.id==='industry'?'산업·물류':z.id==='outer'?'외곽 봉쇄':zName(z),z.color,()=>open(z.id));});
}
function habitat(p,x,y,w,c){
 const g=S('g',{transform:'translate('+x+' '+y+')'},p);
 project(g,[[-7,9],[w+13,9],[w+23,14],[3,14]],'#090b16',{opacity:.8});
 for(const a of [0,w-10]){windowStack(g,a,-18,9,30,'#323b55','#4b5472',c,134+a);pixelLine(g,'M'+(a+3)+' -10V7','#abbdc3',1,{opacity:.5});}
 project(g,[[-7,-13],[2,-23],[w+2,-23],[w+9,-15],[w+3,-9],[0,-9]],'#4f6174',{stroke:'#828da1','stroke-width':1});
 rect(g,2,-15,w,5,'#203044');pixelLine(g,'M2 -13H'+w,c,1,{'stroke-dasharray':'2 2'});
 project(g,[[5,-20],[9,-22],[w-5,-22],[w-2,-19],[w-7,-17],[8,-17]],'#49766c');
 for(let j=11;j<w-4;j+=7){rect(g,j,-22,3,2,'#a4d29c');rect(g,j,-23,2,1,'#719b8b');}
 }
/* Living City: decorative pixel scenery has no hit targets or network state. */
function detailPlane(p,cls){
 return S('g',{class:cls,'pointer-events':'none','aria-hidden':'true'},p);
}
function skyBackdrop(p){
 const g=detailPlane(p,'cca-backdrop'),r=rand(12496);
 const defs=S('defs',{},g),grad=S('linearGradient',{id:'cca-night-sky',x1:0,y1:0,x2:0,y2:1,gradientUnits:'objectBoundingBox'},defs);
 for(const [o,col] of [[0,'#111432'],[.32,'#28294d'],[.72,'#142640'],[1,'#090e22']])S('stop',{offset:o,'stop-color':col},grad);
 rect(g,7,7,530,322,'url(#cca-night-sky)');
 for(let i=0;i<57;i++){const x=9+Math.floor(r()*526),y=9+Math.floor(r()*68),c=i%6===0?'#d1a6d3':'#9ab7d2';rect(g,x,y,i%11===0?2:1,1,c,{opacity:i%5===0?.57:.28});}
 const silhouettes=['#212339','#262b47','#34344e'];
 for(let d=0;d<3;d++){
  let x=8;const level=91+d*12;while(x<534){const w=5+Math.floor(r()*10),h=8+Math.floor(r()*(29-d*5));rect(g,x,level-h,w,h,silhouettes[d]);
   if(r()>.56){rect(g,x+2,level-h-5,1,5,'#545370');rect(g,x+2,level-h-6,1,1,'#906b9a');}
   if(d>0)for(let a=4;a<h-4;a+=5)if(r()>.29)rect(g,x+2,level-h+a,1+r()*2,1,r()>.72?'#c29891':'#667a9c',{opacity:.44});
   x+=w+1+Math.floor(r()*5);
  }
 }
 const cloud=detailPlane(g,'cca-air-haze');const marks=[[24,32,59],[91,31,41],[121,34,43],[397,43,61],[451,46,66],[18,64,95],[212,41,46],[313,53,88],[452,66,71]];
 for(const [x,y,w] of marks){rect(cloud,x,y,w,2,'#717493',{opacity:.19});rect(cloud,x+8,y+2,w*.7,2,'#827494',{opacity:.13});}
 S('animateTransform',{attributeName:'transform',type:'translate',values:'-9 0;12 0;-9 0',dur:'34s',repeatCount:'indefinite'},cloud);
}
function denseBlocks(p,boxes,rng,palette,tint){
 const g=detailPlane(p,'cca-city-fabric');
 for(const [x,y,w,h,density=8] of boxes){
  for(let j=y;j<y+h;j+=density+2)for(let i=x;i<x+w;i+=density+1){
   const heat=rng(),xx=i+Math.floor(rng()*4),yy=j+Math.floor(rng()*4);
   if(heat<.11){tree(g,xx+1,yy);continue}
   if(heat<.18){rect(g,xx,yy,5,3,'#25354c');rect(g,xx+1,yy,2,1,'#bfb299');continue}
   const c=palette[Math.floor(rng()*palette.length)],bw=4+Math.floor(rng()*5),d=3+Math.floor(rng()*3),hh=3+Math.floor(rng()*12)+(heat>.82?5:0);
   building(g,xx,yy,bw,d,hh,c);
   const top=yy-hh;
   if(heat>.6){rect(g,xx+1,top+1,Math.max(2,bw-3),1,shade(c,25));rect(g,xx+bw-1,top+d+2,1,Math.max(1,hh-4),tint,{opacity:.38});}
   if(heat>.89){rect(g,xx+2,top-3,1,4,'#9389a8');rect(g,xx+2,top-4,1,1,tint);}
  }
 }
 return g;
}
function streetSign(p,x,y,w,ink,label){
 const g=detailPlane(p,'cca-sign');rect(g,x+1,y+2,w,7,'#121522');rect(g,x,y,w,7,'#212540',{stroke:ink,'stroke-width':.7});
 const t=S('text',{x:x+2,y:y+5,fill:ink,'font-size':4.1,'letter-spacing':.3},g);t.textContent=label;
 rect(g,x,y+8,4,1,ink,{opacity:.5});rect(g,x+w-5,y+8,5,1,ink,{opacity:.5});return g;
}
function pulsePixels(p,list,ink,speed,phase){
 const g=detailPlane(p,'cca-signal');
 for(const [x,y,w=2,h=1] of list)rect(g,x,y,w,h,ink,{opacity:.92});
 S('animate',{attributeName:'opacity',values:'.68;1;.8;1;.68',keyTimes:'0;.32;.46;.76;1',begin:phase+'s',dur:speed+'s',repeatCount:'indefinite'},g);
}
function sprite(p,d,type,col,sec,phase){
 const g=detailPlane(p,'cca-vehicle');const small=type==='pod',cargo=type==='cargo';
 if(type==='ferry'){
  path(g,'M-13 -3h21l6 3-6 3h-21l2-3z','#122941',{stroke:col,'stroke-width':1});
  rect(g,-6,-2,8,2,'#8ec4c9');rect(g,-25,-.5,10,1,col,{opacity:.32});
 }else if(small){
  path(g,'M-5 1l2-3h7l3 2-2 2h-8z','#788eaf',{stroke:'#151c32','stroke-width':.6});
  rect(g,-3,-1,5,1,'#c5e8fa');rect(g,4,0,2,1,col);rect(g,-11,1,5,1,col,{opacity:.42});
 }else{
  const n=cargo?27:22;
  path(g,'M-13 2l4-6h'+n+'l4 3v4h-'+(n+8)+'z',cargo?'#ae9f9e':'#9aafc7',{stroke:'#1c233b','stroke-width':1});
  for(let k=0;k<(cargo?6:5);k++)rect(g,-8+k*4,-2,3,2,cargo?'#313850':'#3c6394');
  rect(g,-8,1,n,1,col);rect(g,n-7,0,3,1,'#fff3c6');rect(g,-19,2,5,1,col,{opacity:.65});
 }
 S('animateMotion',{path:d,dur:sec+'s',begin:phase+'s',repeatCount:'indefinite',rotate:type==='ferry'?'auto':'0',calcMode:'paced'},g);
 S('animate',{attributeName:'opacity',values:'0;1;1;0',keyTimes:'0;.05;.94;1',dur:sec+'s',begin:phase+'s',repeatCount:'indefinite'},g);
 return g;
}
function cityLife(p,rails,mode){
 const g=detailPlane(p,'cca-traffic');
 sprite(g,rails[0][0],'train','#b0fcfd',20,-6.4);
 sprite(g,rails[1][0],'train','#ddadff',27,-19.3);
 sprite(g,rails[2][0],'cargo','#ffd298',31,-12.1);
 sprite(g,'M21 211L70 194H130L188 218H239L294 248H338L405 212H449L523 181','ferry','#80b7e0',46,-15.6);
 sprite(g,'M505 66H453L416 74H371L347 99H312L294 96H204L163 103H103L72 127H19','pod','#ffd3b4',26,-7.2);
 sprite(g,'M27 144H95L138 145L183 132H240L284 153H336L371 140H516','pod','#f7b1d5',18,-10.1);
 if(mode==='transit')sprite(g,rails[0][0],'train','#a3f0ed',20,-15.5);
}

function atlasSurface(open,mode,route,isSky=false){
 const p=baseSvg(CITY_W,CITY_H,isSky?'크로스 시티 공중 연결망':'크로스 시티 지상 개념도'),rng=rand(860074);
 mapFrame(p,'#101525',isSky?'UPPER DECK / TRANSFER GRID':'NIGHT SURVEY','GRID CC-00');skyBackdrop(p);
 const floor=S('g',{opacity:isSky?.47:1},p);
 project(floor,[[25,155],[44,113],[107,94],[135,77],[195,57],[339,57],[400,77],[490,105],[522,146],[526,248],[479,279],[414,300],[102,302],[65,275],[33,262]],'#0a0e1e',{stroke:'#303b59','stroke-width':2});
 project(floor,[[34,147],[52,115],[111,94],[137,80],[196,57],[337,57],[402,78],[487,106],[514,147],[518,246],[474,271],[412,289],[108,292],[69,267],[38,256]],'#27364b');
 project(floor,[[104,129],[155,92],[203,67],[332,64],[392,88],[427,113],[388,156],[319,178],[177,164]],'#18243a',{stroke:'#5e7186'});
 project(floor,[[178,128],[203,92],[244,78],[309,78],[345,100],[325,139],[242,154]],'#374863',{stroke:'#7893a5'});
 project(floor,[[208,98],[242,75],[309,74],[334,92],[310,118],[250,122]],'#53667a',{stroke:'#86a2b2'});
 nightRiver(floor);
 const warm=['#5b5572','#74647b','#3f526d','#655c67','#51606e','#6a5a65'];
 denseBlocks(floor,[[55,136,100,48],[124,169,55,22],[82,219,100,53],[50,229,40,24],[160,120,69,30],[189,147,75,38],[269,144,90,48],[336,162,87,49],[394,106,107,69],[392,182,104,24],[350,232,145,47],[122,247,127,34],[216,246,101,35],[300,263,50,22],[325,101,73,41]],rng,warm,'#aeb2e3');
 for(const [x,y,w,h] of [[49,141,37,11],[175,128,44,11],[213,172,58,8],[189,232,36,15],[423,182,59,11],[369,253,55,12],[260,258,55,10],[95,267,50,11]]){
  pixelLine(floor,'M'+x+' '+y+'H'+(x+w)+'v'+h,'#7f7699',1,{opacity:.7});
  for(let i=0;i<w-5;i+=8){rect(floor,x+i,y+3,4,1,i%3?'#d1a494':'#7dbac7',{opacity:.55});}
 }
 for(const [x,y,w,c,t] of [[53,163,17,'#cec1ea','24H'],[173,161,25,'#86dbea','CC-06'],[297,173,22,'#efb581','MARKET'],[426,148,24,'#83dfcf','E/T'],[355,239,26,'#e99ad9','VELVET'],[112,241,30,'#b5e2ba','DECK 4'],[452,236,21,'#f6b097','GATE'],[235,269,20,'#ecbc96','LOOP']])streetSign(floor,x,y,w,c,t);
 pulsePixels(floor,[[49,151],[67,155],[91,155],[188,169],[246,184],[407,188],[446,190],[375,242],[462,248],[109,250]],'#f7b398',8,-.4);
 pulsePixels(floor,[[71,161],[119,176],[158,180],[319,151],[399,163],[432,186],[452,221],[226,259],[337,268]],'#78dbdf',11,-3);
 const roads=['M36 174H113L147 149H201L229 131H310L339 147H512','M73 240H142L171 221V162H216L242 177H294L325 197H382L409 219H497','M117 78V105L151 128V150','M271 67V125L252 147V182L263 209V264','M410 104V138L437 163V216','M123 273H212L241 251H326L367 275H492'];
 for(const d of roads)avenue(floor,d,5,'#616476');
 habitat(floor,154,236,39,'#81bca8');habitat(floor,319,211,29,'#9ea6de');
 for(const [x,y] of [[105,154],[164,179],[315,176],[368,141],[213,243],[464,230],[185,210],[85,229]]){rect(floor,x,y,9,4,'#426870');rect(floor,x+1,y,2,1,'#aee0b6')}
 const rails=[
  ['M39 105H113L151 89H220L246 77H314L351 100H407L462 129H504','#73e8ee'],
  ['M48 201H111L142 183H201L235 160H298L327 144H378L407 161H509','#cba9fe'],
  ['M107 274H178L222 249H319L361 223H417L467 249H507','#e6a772'],
  ['M264 76V117L275 126V166L297 184V216L320 247','#bfffcc']
 ];
 const high=mode==='transit'||isSky||route;
 for(const [d,c] of rails)skyRail(p,d,c,high);
 for(const a of [[114,105,'#81edf0'],[267,77,'#81edf0'],[406,100,'#81edf0'],[274,160,'#d1b3ff'],[448,161,'#d1b3ff'],[150,183,'#d1b3ff'],[383,223,'#f6b579'],[115,274,'#f6b579']])railStation(p,...a,.85);
 cityLife(p,rails,mode);
 const positions={capital:[268,84,.92],force:[196,124,.82],atlas:[109,79,.88],asylum:[403,112,.83],downtown:[273,170,.84],enterprise:[449,167,.86],residential:[145,215,.77],velvet:[382,229,.88],industry:[119,276,.78],outer:[474,276,.82]};
 Object.entries(positions).sort((a,b)=>a[1][1]-b[1][1]).forEach(([k,[x,y,s]])=>{const z=data.find(a=>a.id===k);megastructure(p,k,x,y,z.color,s);});
 if(isSky||high){
  pixelLine(p,'M268 73V118L253 132V167M403 105L424 124V160M153 182L151 210','#b1eacb',1,{'stroke-dasharray':'2 3'});
  writing(p,35,35,'L+03  SKY TRANSFER','#9cffdf',8);writing(p,35,47,'L+01  WALKWAYS','#d1aefa',8);
 }
 if(mode==='access'){for(const d of ['M78 65H136V88H114V107H80Z','M449 254H505V275H482V294H444Z'])pixelLine(p,d,'#f485a3',2,{'stroke-dasharray':'4 3'});}
 const hud=detailPlane(p,'cca-survey-frame');
 rect(hud,8,8,528,320,'none',{stroke:'#8db9cf','stroke-width':.55,opacity:.7});
 for(const [x,y,dx,dy] of [[9,9,1,1],[535,9,-1,1],[9,327,1,-1],[535,327,-1,-1]])pixelLine(hud,'M'+(x+dx*9)+' '+y+'H'+x+'v'+dy*8,'#add9dc',1.05);
 writing(hud,17,22,isSky?'CITYNET / UPPER DECK':'CITYNET / NIGHT SURVEY','#d2dbd1',8);
 writing(hud,17,318,'CC-00 / A.D. 2086','#afd3cf',8);
 pixelLine(hud,'M514 31v-14l-4 5m4-5 4 5','#b5dfeb',1);writing(hud,511,43,'N','#bfdcde',8);
 cityPins(p,open);return p;
}
function atlasLocal(z,open,selected,mode,route){
 const m=cityAtlas[z.id],l=localLayouts[m.tiles],p=baseSvg(CITY_W,CITY_H,zName(z)+' 구역 지도'),rng=rand(335+data.indexOf(z)*395);
 const underground=z.id==='under';
 mapFrame(p,underground?'#141e2b':'#161d32',z.en,'LOCAL '+String(data.indexOf(z)+1).padStart(2,'0'));futureGrid(p);
 const floors=underground?[[25,49,150,82],[184,78,141,84],[338,49,172,93],[39,198,132,83],[181,188,199,93],[390,197,113,89]]
 :[[21,49,142,92],[181,46,156,92],[355,48,163,102],[23,187,148,102],[190,185,140,112],[346,188,177,104]];
 for(const [x,y,w,h] of floors)deck(p,x,y,w,h,underground?'#26384b':'#2c3855',z.color);
 if(underground){
  for(const [x,y,w,h] of floors){for(let k=0;k<5;k++){const xx=x+14+k*23;rect(p,xx,y+10,9,h-21,'#192d3e');pixelLine(p,'M'+xx+' '+(y+12)+'V'+(y+h-9),'#487680',1,{opacity:.6});}}
  for(const d of l.road){pixelLine(p,d,'#0b101f',19);pixelLine(p,d,'#384d5e',13);pixelLine(p,d,'#29747f',6);pixelLine(p,d,'#75d6c1',1,{'stroke-dasharray':'11 8'});}
  sprite(p,l.road[1],'ferry','#82c9c4',30,-9.8);pulsePixels(p,[[66,72],[122,140],[171,241],[255,186],[340,83],[420,173]],'#76c8b2',9,-4);
 }else{
  const col=m.tiles==='neon'?['#604064','#71526e','#4e496a']:m.tiles==='homes'?['#42526c','#6e6479','#4c6574']:['#465574','#5d5670','#4f6079'];
  for(const [x,y,w,h] of floors){denseBlocks(p,[[x+12,y+23,w-20,h-28]],rng,col,z.color);}
 for(const [x,y,w,t] of [[35,134,20,'24H'],[174,113,29,'LEVEL 02'],[257,213,20,'LINK'],[364,248,27,'EXIT 04'],[473,210,27,'CITYNET']])streetSign(p,x,y,w,z.color,t);
  for(const d of l.road)avenue(p,d,7,'#596176');
  for(const [x,y] of [[62,132],[153,194],[237,93],[311,191],[361,120],[446,252]]){rect(p,x,y,17,6,'#416c70');rect(p,x+3,y,1,2,'#b5dfbf');rect(p,x+10,y,2,2,'#b5dfbf');}
  const sky=m.tiles==='wall'||m.tiles==='base'?'M37 140H159L218 105H351L401 142H512':'M31 111H130L179 83H317L362 108H517';
  const deckline=m.tiles==='neon'?'M28 216H128L173 184H387L434 217H512':'M28 240H99L151 205H359L416 235H510';
  skyRail(p,sky,'#76d9ec',mode==='transit');skyRail(p,deckline,z.color,mode==='transit');
  sprite(p,sky,'train','#8eecf6',18,-8.2);sprite(p,deckline,'pod',z.color,21,-14.4);
  pulsePixels(p,[[41,161],[155,159],[222,94],[289,201],[378,189],[434,127],[496,232]],z.color,7,-2.5);
  railStation(p,297,205,z.color,.9);
  if(m.tiles==='base'||m.tiles==='wall')pixelLine(p,'M31 166H127L184 127H337L393 169H510',mode==='access'?'#ff8691':'#a3607d',2,{'stroke-dasharray':'6 3'});
  if(m.tiles==='rail')skyRail(p,'M30 292H173L211 272H516','#d4a585',true);
  if(m.tiles==='homes'){habitat(p,92,153,51,'#9ad0ad');habitat(p,337,130,45,'#8fbcaa');} if(m.tiles==='market')habitat(p,309,86,45,'#ffc684');
 }
 if(route)l.road.slice(0,2).forEach(d=>pixelLine(p,d,'#f3dd8b',2,{'stroke-dasharray':'6 4'}));
 const pinJobs=[];
 z.places.forEach((a,i)=>{
  const [x,y]=l.points[i],k=m.tiles;
  if(underground){deck(p,x-20,y-17,40,27,'#385366',z.color);rect(p,x-12,y-13,24,14,'#19303b');pixelLine(p,'M'+(x-8)+' '+(y-9)+'H'+(x+8),'#85dbbf',2);}
  else if(a[1].includes('공원')||a[1].includes('광장')){
   deck(p,x-24,y-13,52,25,'#32595b','#91dabd');
   for(let n=0;n<3;n++){tree(p,x-16+n*12,y-3);rect(p,x-16+n*12,y+4,6,1,'#b8dab7');}
  }else if(i===0||a[1]==='기관'){const code={crown:'capital',ridge:'force',green:'asylum',base:'atlas',market:'downtown',tower:'enterprise',homes:'residential',neon:'velvet',rail:'industry',wall:'outer'}[k];megastructure(p,code,x,y,z.color,.68);}
  else if(a[1]==='교통'){deck(p,x-24,y-13,52,21,'#3a5066',z.color);railStation(p,x,y,z.color,1.5);}
  else {deck(p,x-16,y-9,36,19,'#344360',z.color);windowStack(p,x-11,y-24,26,29,'#202b4e','#536585',z.color,i*12+6);rect(p,x-7,y-20,18,2,z.color,{opacity:.79});}
  if(mode==='access'&&['기관','통제','비공식','폐쇄','연구'].includes(a[1]))rect(p,x-24,y-23,48,42,'none',{stroke:'#ff89a4','stroke-width':2,'stroke-dasharray':'3 3'});
  pinJobs.push(()=>cityLabel(p,x,y+8,a[0],z.color,()=>open(i),selected===i));
 });pinJobs.forEach(fn=>fn());return p;
}

const atlasCss=`
.cc-archive.cca{max-width:1230px;padding:0 0 22px;--fg:#eee5cd;--dim:#aec2b9;--line:#566c65;--base:#141726;--box:#212844;color:var(--fg);font-family:var(--font,monospace)}
.cca button,.cca input,.cca a{font:inherit}.cca button{cursor:pointer}.cca a{color:#def0bc}.cca button:focus-visible,.cca a:focus-visible,.cca input:focus-visible{outline:2px solid #f1d798;outline-offset:2px}.cca .cca-pin{cursor:pointer;outline:none}.cca .cca-pin:hover rect:nth-of-type(2),.cca .cca-pin:focus-visible rect:nth-of-type(2){stroke:#fff4bc;stroke-width:2.3}.cca svg{font-family:monospace}
.cca-header,.cca-foot{background:#191f33;border:1px solid #52665c;padding:12px 15px}.cca-header{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.cca-header h2{margin:4px 0;font-size:clamp(21px,4vw,36px);line-height:1.15;color:#f3e9ca}.cca-kicker,.cca-micro{letter-spacing:.1em;color:#b8d3ba;font-size:11px}.cca-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.cca-control,.cca-chip,.cca-row{background:#252d46;border:1px solid #607c70;color:#f2ead2;padding:7px 9px;min-height:42px}.cca-control[aria-pressed=true],.cca-chip[aria-pressed=true]{background:#d9dcb0;color:#182726;border-color:#f2ebbb}.cca-control:hover,.cca-chip:hover,.cca-row:hover{border-color:#dbc584}.cca-control:disabled{opacity:.48;cursor:default}
.cca-body{background:#141726;border:1px solid #4e625a;border-top:0;display:grid;grid-template-columns:minmax(0,1.85fr) minmax(245px,1fr);gap:1px}.cca-left,.cca-right{min-width:0;padding:13px}.cca-right{border-left:1px solid #4e625a;background:#1a2033}.cca-tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:9px}.cca-zoom{margin-left:auto;display:flex;gap:5px}.cca-map{border:1px solid #7c8b73;background:#222d31;overflow:auto;max-height:620px;overscroll-behavior:contain}.cca-map .cc-map-svg{display:block;height:auto;max-width:none;min-width:0;width:100%;margin:auto}.cca-map:focus-visible{outline:2px solid #f2d495}.cca-legend{display:flex;flex-wrap:wrap;gap:6px 15px;margin:9px 0;color:#d7d1be;font-size:11px}.cca-legend span:before{content:'';width:9px;height:9px;display:inline-block;margin-right:5px;background:var(--swatch,#b7bba5);border:1px solid #f0dabb88}.cca-copy{font-size:14px;line-height:1.65;color:#eee6d2;margin:8px 0}.cca-note{color:#b9c8be;font-size:12px;line-height:1.6;margin:7px 0}.cca-detail{border-left:3px solid var(--accent,#b9d8bb);padding:4px 8px 4px 12px;margin:10px 0 14px;background:#233331}.cca-detail h3,.cca-right h3{margin:5px 0;font-size:16px;color:#fff1cf}.cca-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:8px}.cca-chip{text-align:left;border-left:3px solid var(--accent,#afc4a4);padding:6px 8px;line-height:1.3;font-size:12px!important}.cca-search{margin:13px 0 0;border-top:1px solid #52665c;padding-top:9px}.cca-search label{display:block;font-size:12px;color:#bed3c2;margin-bottom:5px}.cca-search input{display:block;width:100%;min-height:44px;background:#111c22;color:#fff3d0;border:1px solid #587b6b;padding:9px;font-size:16px}.cca-hits{display:grid;gap:4px;margin-top:5px}.cca-row{text-align:left;font-size:12px!important;line-height:1.5}.cca-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:12px;line-height:1.55}.cca-crumbs{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cca-crumbs button{min-height:42px}.cca-index{padding:14px;background:#1a2033;border:1px solid #52665c}.cca-index .cca-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.cca-index h3{margin:19px 0 5px}.cca-control{font-size:12px!important}.cca-settings{display:flex;justify-content:space-between;flex-wrap:wrap;gap:7px}.cca-mode-name{color:#e4e5b1}.cca-map-note{margin-top:8px}
@media(min-width:801px){.cca-pano .cca-body{grid-template-columns:1fr}.cca-pano .cca-right{border-left:0;border-top:1px solid #4e625a}.cca-pano .cca-map{max-height:none}.cca-pano .cca-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(max-width:800px){.cca-body{grid-template-columns:1fr}.cca-right{border-left:0;border-top:1px solid #4e625a}.cca-header,.cca-left,.cca-right{padding:10px}.cca-map{max-height:440px}.cca-tools{gap:5px}.cca-zoom{margin-left:0}.cca-header h2{font-size:25px}.cca-theater{display:none}}
@media(max-width:470px){.cca-index .cca-grid{grid-template-columns:1fr 1fr}.cca-top{gap:4px}.cca .cca-control{padding:6px}.cca-tools{align-items:stretch}}
@media(prefers-reduced-motion:reduce){.cca *{scroll-behavior:auto!important}}
`;
function mountAtlasStyle(){if(!document.getElementById('cca-sheet')){let style=E('style');style.id='cca-sheet';style.textContent=atlasCss;document.head.append(style)}}
function atlasUI(root){
 root.classList.add('cca');mountAtlasStyle();
 let zone=data.find(z=>z.id===pendingZone)?.id||null;
 let selected=Number.isInteger(pendingPlace)?pendingPlace:null;
 let level=zone==='under'?'under':'surface', mode='terrain', routes=false, zoom=1, query='';
 let motionSupported=true, panorama=false;
 let motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{const saved=sessionStorage.getItem('citynet-motion');if(saved!==null)motion=saved==='on'}catch{}
 pendingZone=null;pendingPlace=null;
 const set=(z,idx=null)=>{zone=z;selected=idx;level=z==='under'?'under':(z&&level==='under'?'surface':level);zoom=1;draw(true)};
 function pressed(text,active,fn){const b=button(text,fn,'cca-control');b.setAttribute('aria-pressed',String(active));return b}
 function draw(moveFocus){
 root.replaceChildren();const z=data.find(v=>v.id===zone),p=z?.places[selected],record=z?cityAtlas[z.id]:null;
 const hdr=E('header','cca-header');const title=E('div');title.append(E('div','cca-kicker','CITYNET CARTOGRAPHY / 2086'),E('h2','',z?zName(z):level==='under'?'언더시티 단면':level==='sky'?'크로스 시티 공중 연결망':'크로스 시티 도시 지도'));hdr.append(title);
 const crumbs=E('nav','cca-crumbs');crumbs.setAttribute('aria-label','지도 위치');
 if(z){crumbs.append(button('← '+(level==='under'?'지하 전체':level==='sky'?'공중 연결망':'도시 전체'),()=>set(null),'cca-control'));if(p)crumbs.append(button('← '+zName(z),()=>set(z.id),'cca-control'))}
 else crumbs.append(pressed('지상',level==='surface',()=>{level='surface';zoom=1;draw(true)}),pressed('공중',level==='sky',()=>{level='sky';zoom=1;draw(true)}),pressed('지하',level==='under',()=>{level='under';zoom=1;draw(true)}));hdr.append(crumbs);
 const wrap=E('div','cca-body'),left=E('div','cca-left'),right=E('aside','cca-right');
 const tools=E('div','cca-tools');for(const [id,t] of [['terrain','지형'],['transit','교통'],['access','통제']])tools.append(pressed(t,mode===id,()=>{mode=id;draw(false);root.querySelectorAll('.cca-tools > button')[['terrain','transit','access'].indexOf(id)]?.focus()}));
 tools.append(pressed('동선 보기',routes,()=>{routes=!routes;draw(false);root.querySelectorAll('.cca-tools > button')[3]?.focus()}));
 const motionBtn=pressed(motion?'움직임 끄기':'움직임 켜기',motion,()=>{
 motion=!motion;try{sessionStorage.setItem('citynet-motion',motion?'on':'off')}catch{}
 updateMotion();
 });motionBtn.classList.add('cca-motion');tools.append(motionBtn);
 const theater=pressed(panorama?'지도·목록 나란히':'전경 크게',panorama,()=>{panorama=!panorama;updateTheater();});theater.classList.add('cca-theater');tools.append(theater);
 function updateTheater(){root.classList.toggle('cca-pano',panorama);theater.setAttribute('aria-pressed',String(panorama));theater.textContent=panorama?'지도·목록 나란히':'전경 크게';}
 const zoomBox=E('div','cca-zoom');zoomBox.setAttribute('aria-label','지도 배율');
 const minus=button('−',()=>scale(-.25),'cca-control'),plus=button('+',()=>scale(.25),'cca-control');minus.setAttribute('aria-label','지도 축소');plus.setAttribute('aria-label','지도 확대');
 const reset=button('100%',()=>scale(1-zoom),'cca-control');reset.setAttribute('aria-label','지도 배율 초기화');zoomBox.append(minus,reset,plus);tools.append(zoomBox);
 const well=E('div','cca-map');well.tabIndex=0;well.setAttribute('aria-label','지도를 확대하면 이 영역에서 가로 및 세로로 이동할 수 있습니다.');
 const selectPlace=i=>{selected=i;draw(true)};
 if(z)well.append(atlasLocal(z,selectPlace,selected,mode,routes));else if(level!=='under')well.append(atlasSurface(set,mode,routes,level==='sky'));else{
 const svg=baseSvg(CITY_W,CITY_H,'언더시티 개략 단면도');mapFrame(svg,'#121a2b','UNDERCITY SECTION','SURVEY CC-B');futureGrid(svg);mapGrain(svg,rand(424),'#516985');
 const tiers=[[67,'B1 / 지상 연결부','#849277'],[127,'B2 / 폐역과 지하상가','#688388'],[202,'B3 / 배수관과 수로','#4d7882'],[266,'B4 / 공개 범위 밖','#554c4c']];
 tiers.forEach(([y,n,c],i)=>{path(svg,'M28 '+y+'H124L145 '+(y+10)+'H315L337 '+(y-5)+'H508V'+(y+29)+'H360L333 '+(y+35)+'H143L116 '+(y+24)+'H28Z',c,{opacity:.7});writing(svg,35,y+15,n,'#f0e2b7',10);if(i<3)cityLabel(svg,351+i*44,y+9,['언더시티','폐쇄된 지하역','지하 하수도'][i],c,()=>set('under',[null,1,0][i]));});
 if(routes||mode==='transit')path(svg,'M265 57V131L282 152V206L303 223V262','none',{stroke:'#d8d289','stroke-width':3,'stroke-dasharray':'5 4'});
 if(mode==='access')writing(svg,345,285,'NOT MAPPED','#ffc387',10);
 well.append(svg);
 }
 function scale(incr){zoom=Math.max(1,Math.min(2,zoom+incr));const img=well.firstElementChild;img.style.width=(zoom*100)+'%';reset.textContent=Math.round(zoom*100)+'%';minus.disabled=zoom===1;plus.disabled=zoom===2;}
 function updateMotion(){
 const svg=well.firstElementChild;motionSupported=typeof svg.pauseAnimations==='function';
 if(motionSupported){if(motion)svg.unpauseAnimations();else svg.pauseAnimations()}
 motionBtn.setAttribute('aria-pressed',String(motion&&motionSupported));
 motionBtn.textContent=motion?'움직임 끄기':'움직임 켜기';motionBtn.disabled=!motionSupported;
 }
 scale(0);left.append(tools,well);
 const legend=E('div','cca-legend');const keys=mode==='access'?[['#e7a080','경계·통제 표시'],['#8caa82','일상 생활권']]:mode==='transit'||level==='sky'?[['#73e8ee','상부 자기부상선'],['#cba9fe','중층 보행 데크'],['#e6a772','하부 순환선']]:level==='under'?[['#849277','지상 연결부'],['#688388','폐역과 상가'],['#4d7882','배수 층']]:[['#64809a','상단 단구'],['#526184','야간 시가지'],['#2a899d','수계']];
 for(const [color,label] of keys){const s=E('span','',label);s.style.setProperty('--swatch',color);legend.append(s)}left.append(legend,E('p','cca-note cca-map-note','지도와 경로는 창작용 개념도입니다. 시설 내부, 축척, 실제 소요 시간은 확정하지 않았습니다.'));
 if(z){const detail=E('section','cca-detail');detail.style.setProperty('--accent',z.color);
 const title=E('h3','',p?p[0]:zName(z));title.tabIndex=-1;title.id='cca-current';detail.append(E('div','cca-micro',p?(officialNames.includes(p[0])?'기존 역극 장소 / ':'세부 배치안 / ')+p[1]:record.tag),title);
 if(p){const info=landmarks[p[0]];detail.append(E('p','cca-copy',info?.[0]||typeNotes[p[1]]||'이 장소는 '+zName(z)+'의 '+p[1]+' 영역으로 표시했습니다. 구체적인 이름·운영 주체·실내 배치는 확정하지 않습니다.'));if(info?.[2]){const a=E('a','',info[1]+' ↗');a.href=info[2];detail.append(a)}}
 else detail.append(E('p','cca-copy',record.tone));detail.append(E('p','cca-note','주요 동선: '+record.walk));right.append(detail);
 }else{
 const overview=E('h3','',level==='surface'?'높이로 갈라지는 도시':level==='sky'?'도로 위의 두 번째 도시':'지상과 다른 층위');
 overview.tabIndex=-1;overview.id='cca-current';right.append(overview,E('p','cca-copy',level==='surface'?'크라운 상단에서 포스 쪽으로 공중교가 뻗는다. 그 아래로 중앙역, 강변 상권, 주거동의 보행 데크가 서로 다른 높이에 겹친다. 상부와 지하 지도를 켜서 비교할 수 있다.':level==='sky'?'청록은 상부 자기부상선, 보라는 중층 보행 데크, 주황은 하부 순환선이다. 환승 구조와 생활권의 연결 관계를 개략적으로 표시했다.':'폐쇄된 역과 하수로가 같은 수평선에 놓이지 않는다. 단면에서 층을 고르거나 언더시티 전체를 연다.'));
 }
 const grid=E('div','cca-grid');
 const chip=(name,color,act,on=false)=>{const b=button(name,act,'cca-chip');b.style.setProperty('--accent',color);b.setAttribute('aria-pressed',String(on));grid.append(b);return b};
 if(z)z.places.forEach((a,i)=>chip(a[0],z.color,()=>selectPlace(i),i===selected));else if(level==='under')chip('언더시티 확대',data.at(-1).color,()=>set('under'));else data.filter(v=>v.id!=='under').forEach(v=>chip(zName(v),v.color,()=>set(v.id)));
 right.append(E('div','cca-micro',z?'구역 내 장소':level==='under'?'지하 구역':'생활권 선택'),grid);
 if(z){const around=E('div','cca-tools');around.style.marginTop='8px';for(const id of neighborZones[z.id]){const v=data.find(item=>item.id===id);around.append(button(zName(v)+' ↗',()=>set(id),'cca-control'));}right.append(E('h3','','이어지는 생활권'),around);}

 const search=E('div','cca-search'),label=E('label','','모든 층에서 장소 찾기'),inp=E('input'),hits=E('div','cca-hits');label.htmlFor='cca-searchbox';inp.id='cca-searchbox';inp.type='search';inp.placeholder='예: 중앙역, 사령부, 언더시티';inp.value=query;hits.setAttribute('aria-live','polite');
 const aliases={'크라운':'수도','역':'중앙역','하수구':'지하하수도','아크':'아크집결지','포스':'포스본부','벨벳':'벨벳환락가'};
 function results(){hits.replaceChildren();const k=lookup(query);if(!k)return;const q=aliases[k]||k;
 const zs=data.filter(v=>[zName(v),v.name,v.en].some(x=>lookup(x).includes(k)));
 const ps=allPlaces.filter(({p,z:v})=>lookup(p[0]).includes(q)||lookup(p[1]).includes(q)||lookup(zName(v)).includes(k));
 for(const v of zs.slice(0,2))hits.append(button(zName(v)+' · 구역 지도',()=>{query='';set(v.id)},'cca-row'));
 for(const {p,z:v,i} of ps.slice(0,6))hits.append(button(p[0]+' · '+zName(v),()=>{query='';set(v.id,i)},'cca-row'));
 if(!zs.length&&!ps.length)hits.append(E('p','cca-note','일치하는 장소가 없습니다. 다른 이름이나 시설 종류를 입력해 보세요.'));
 }
 inp.addEventListener('input',()=>{query=inp.value;results()});search.append(label,inp,hits);right.append(search);results();
 wrap.append(left,right);root.append(hdr,wrap);updateMotion();updateTheater();
 const foot=E('footer','cca-foot');foot.append(link('city','← 크로스 시티 폴더'),E('span','','CITYNET / 지리 편집본 · 주거 및 추가 시설 배치는 제안'),link('locations','주요 장소 →'));root.append(foot);
 if(moveFocus){root.querySelector('#cca-current')?.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'auto'});}
 }
 draw(false)
}

function locations(root){
 root.append(E('div','cc-strip','CITYNET / LOCATION INDEX'),E('p','cc-note','주요 채팅방 및 장소 목록. 항목을 누르면 해당 구역의 확대 지도가 열립니다.'));
 const official=['포스 본부','크로스 시티 중심가','벨벳 환락가','지하 하수도(언더시티)','아틀라스 사령부','아크 집결지','엔터프라이즈 타워','외곽 봉쇄구역'];
 function row(z,p,i){const b=button('',()=>navToMap(z.id,i),'cc-row');const name=E('span','',p[0]),meta=E('small','',zName(z)+' ↗');b.append(name,meta);return b}
 const main=E('div','cc-list');official.forEach(n=>{for(const z of data){const i=z.places.findIndex(p=>p[0]===n);if(i>=0){main.append(row(z,z.places[i],i));break;}}});root.append(E('h2','','주요 장소'),main,E('h2','','추가 장소 · 제안'));
 data.forEach(z=>{const rest=z.places.map((p,i)=>({p,i})).filter(({p})=>!official.includes(p[0]));if(!rest.length)return;const list=E('div','cc-list');rest.forEach(({p,i})=>list.append(row(z,p,i)));root.append(E('h3','',zName(z)),list)});
 const links=E('div','cc-links');links.append(link('map','도시 지도 →'),link('city','← 크로스 시티'));root.append(links);
}
window.CrossCityArchive={has:id=>ids.has(id),text:id=>ids.has(id)?['도시 구획 초안 · 지리와 추가 시설은 추후 확정',...data.flatMap(zone=>[zone.name,zone.en,zone.desc,...zone.places.map(place=>place.join(' · '))])]:[],render(id,container){mountStyle();const root=E('section','cc-archive');container.append(root);if(id==='map')atlasUI(root);else if(id==='locations')locations(root);else overview(root)}};
})();

