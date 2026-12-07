const icons=["<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 5h3l3 13h14l3-9H7\"/><circle cx=\"11\" cy=\"24\" r=\"2\"/><circle cx=\"22\" cy=\"24\" r=\"2\"/><path d=\"M13 5h9m-4.5-3v6\"/></svg>", "<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 4h13l5 5v18H7z\"/><path d=\"M20 4v6h5M11 13h9M11 17h5\"/><path d=\"m18 21 3 3 6-7\"/></svg>", "<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><ellipse cx=\"13\" cy=\"8\" rx=\"8\" ry=\"4\"/><path d=\"M5 8v6c0 2 3.6 4 8 4m8-10v5M5 14v6c0 2 3.6 4 8 4\"/><ellipse cx=\"22\" cy=\"18\" rx=\"6\" ry=\"3\"/><path d=\"M16 18v6c0 1.7 2.7 3 6 3s6-1.3 6-3v-6\"/></svg>", "<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"12\" r=\"8\"/><path d=\"m11 19-2 10 7-4 7 4-2-10\"/><path d=\"m16 7 1.5 3 3.5.5-2.5 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.5-2.5-2.5 3.5-.5z\"/></svg>", "<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m7 21 2-7L22 1l6 6-13 13-8 1zM19 4l6 6M7 27h20\"/><path d=\"M3 24c2-2 4-1 5 0s3 2 5 0\"/></svg>", "<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"14\" cy=\"13\" r=\"9\"/><path d=\"m21 20 8 8\"/></svg>"];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const serviceNames=services.map(s=>s[0]);
const serviceIcons=[icons[0],icons[1],icons[3],icons[2],icons[1],icons[4],icons[5],icons[1]];
const serviceTabList=document.querySelector('#service-tabs');
serviceTabList.innerHTML=serviceNames.map((name,i)=>`<button id="service-tab-${i}" type="button" role="tab" aria-selected="${i===0}" aria-controls="service-panel" tabindex="${i===0?0:-1}" data-service="${i}"><span>${serviceIcons[i]||icons[0]}</span>${name}</button>`).join('');
let activeService=0,disposeProductCarousel=()=>{};
const mallEndpoint = 'https://www.gec123.com/xcj-gateway/api/v2/xcjmallbase/v1/public/search-goods?marketId=1528707582670311435&pageSize=8&__platDomain__=zc-mall.gec123.com';
const escapeGoods = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let mallCatalogRequest;
async function loadMallCatalog() {
 const read = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error('商城商品请求失败');
  const data = await response.json();
  if (!Array.isArray(data.groupList)) throw new Error('商城商品格式异常');
  return data.groupList;
 };
 return {groups:await read(mallEndpoint,{signal:AbortSignal.timeout(3500)})};
}
function setupCarousel({windowEl,track,items,render,prev,next,dots,counter,interval=5000,visible=4}){
 let index=0,busy=false,hover=false,focused=false,lock;
 const count=items.length,loop=count>visible,clones=loop?visible:0;
 const expanded=loop?[...items.slice(-clones),...items,...items.slice(0,clones)]:items;
 track.innerHTML=expanded.map((item,i)=>render(item,loop&&(i<clones||i>=clones+count))).join('');
 if(dots)dots.innerHTML=(loop?items:[]).map((_,i)=>`<button type="button" aria-label="切换到第${i+1}项"></button>`).join('');
 function position(animate=true){
  const first=track.firstElementChild;
  if(!first)return;
  const gap=Number.parseFloat(getComputedStyle(track).columnGap)||0;
  track.style.transition=animate?'transform .5s ease':'none';
  track.style.transform=`translateX(-${(index+clones)*(first.getBoundingClientRect().width+gap)}px)`;
  const logical=((index%count)+count)%count;
  if(counter)counter.textContent=`${String(logical+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
  dots?.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===logical);b.setAttribute('aria-current',i===logical?'true':'false')});
 }
 function move(delta){if(!loop||busy)return;busy=true;index+=delta;position();lock=setTimeout(()=>{index=((index%count)+count)%count;position(false);busy=false},520)}
 if(prev){prev.disabled=!loop;prev.onclick=()=>move(-1)}
 if(next){next.disabled=!loop;next.onclick=()=>move(1)}
 dots?.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(!busy){index=i;position()}});
 windowEl.onmouseenter=()=>hover=true;windowEl.onmouseleave=()=>hover=false;
 windowEl.onfocusin=()=>focused=true;windowEl.onfocusout=e=>{if(!windowEl.contains(e.relatedTarget))focused=false};
 const resize=()=>position(false);window.addEventListener('resize',resize);
 const timer=setInterval(()=>{if(!hover&&!focused&&!document.hidden&&!reducedMotion.matches&&!document.querySelector('#image-dialog').open)move(1)},interval);
 position(false);
 return()=>{clearInterval(timer);clearTimeout(lock);window.removeEventListener('resize',resize)};
}
async function initProducts(){
 const filters=document.querySelector('#category-tabs');
 const status=document.querySelector('#goods-status');
 status.textContent='正在加载商品…';
 let result;
 try {
  mallCatalogRequest ||= loadMallCatalog();
  result=await mallCatalogRequest;
 } catch {
  mallCatalogRequest=undefined;
  status.textContent='商品暂时无法加载，请刷新重试。';
  return;
 }
 if (!filters.isConnected) return;
 const catalog=result.groups.flatMap(group=>(group.goodsList || []).map(item=>({
  id:item.productId ?? String(item.id ?? '').split('_')[0],category:group.groupName,name:item.name,spec:item.stock,unit:item.units,
  price:item.price,sales:item.commerceNum,
  image:/^group1\/[\w/.-]+$/.test(item.imagePath ?? '') ? 'https://www.gec123.com/'+item.imagePath : ''
 })));
 status.textContent=catalog.length ? '' : '暂无商品';
 if (!catalog.length) return;
 catalog.sort((a,b)=>(Number(b.sales)||0)-(Number(a.sales)||0) || String(a.id).localeCompare(String(b.id),'en',{numeric:true}));
 const categories=['精选商品',...new Set(catalog.map(item=>item.category))];
 filters.innerHTML=categories.map((name,i)=>`<button type="button" class="${i===0?'active':''}" aria-pressed="${i===0}" data-category="${escapeGoods(name)}">${escapeGoods(name)}</button>`).join('');
 function show(category){
  disposeProductCarousel();
  const items=(category==='精选商品'?catalog:catalog.filter(item=>item.category===category)).slice(0,8);
  const render=p=>`<a class="goods-card" href="https://zc-mall.gec123.com/goods-detail?g=${encodeURIComponent(p.id)}" target="_blank" rel="noopener noreferrer"><div class="goods-picture">${p.image?`<img src="${escapeGoods(p.image)}" alt="${escapeGoods(p.name)}" loading="lazy">`:''}<span>${escapeGoods(p.category)}</span></div><div class="goods-content"><h4 title="${escapeGoods(p.name)}">${escapeGoods(p.name)}</h4><p>${escapeGoods(p.spec)}</p><div class="goods-price"><strong>${p.price==null?'价格待定':'¥'+Number(p.price).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><span>${p.unit?'/'+escapeGoods(p.unit):''}</span><span class="goods-sales-inline">销量 <b>${p.sales==null?'—':Number(p.sales).toLocaleString('zh-CN')}</b> ${escapeGoods(p.unit)}</span></div></div></a>`;
  document.querySelector('#goods-track').innerHTML=items.map(render).join('');

 }
 filters.querySelectorAll('button').forEach(b=>b.onclick=()=>{filters.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});show(b.dataset.category)});
 show('精选商品');
}
const dealEndpoint='https://www.gec123.com/xcj-gateway/api/v2/xcjmalltrade/v1/public/index/deals?marketId=1528707582670311435&__platDomain__=zc-mall.gec123.com';
let dealTimer;
function dealTimeLabel(timestamp){
 const minutes=Math.max(0,Math.floor((Date.now()-timestamp)/60000));
 if(minutes<1)return '刚刚';
 if(minutes<60)return minutes+'分钟前';
 if(minutes<1440)return Math.floor(minutes/60)+'小时前';
 return new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(timestamp);
}
function initDeals(){
 const list=document.querySelector('#deal-list');
 const status=document.querySelector('#deal-status');
 const read=async url=>{
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(9500)});
  if(!response.ok)throw new Error('成交接口不可用');
  const items=await response.json();
  if(!Array.isArray(items))throw new Error('成交数据格式异常');
  return items.filter(item=>item.stockOrgName&&item.providerOrgName&&Number.isFinite(item.dealTime));
 };
 async function refresh(){
  let items;
  try {
   const endpoint=location.hostname==='127.0.0.1'&&['8767','8768','8769'].includes(location.port)?'/api/mall-deals':dealEndpoint;
   items=await read(endpoint);
  } catch {
   if(list.isConnected)status.textContent=list.children.length?'更新失败 · 已保留上次记录':'暂时无法获取成交动态';
   return;
  }
  if(!list.isConnected)return;
  status.textContent=items.length?'':'暂无成交记录';
  list.classList.remove("is-scrolling");
  list.innerHTML=items.sort((a,b)=>b.dealTime-a.dealTime).slice(0,6).map(item=>{
   const buyer=escapeGoods(item.stockOrgName), supplier=escapeGoods(item.providerOrgName);
   return `<li class="live-deal"><span class="live-deal-text" title="${buyer} 向 ${supplier} 下单成交"><strong>${buyer}</strong> 向 ${supplier} 下单成交</span><time datetime="${new Date(item.dealTime).toISOString()}">${dealTimeLabel(item.dealTime)}</time></li>`;
  }).join('');
  list.classList.toggle('can-scroll',list.children.length>2);
 }
 list.addEventListener('animationend',()=>{
  if(!list.classList.contains('is-scrolling'))return;
  list.append(list.children[0]);
  list.append(list.children[0]);
  list.classList.remove('is-scrolling');
 });
 const rotation=setInterval(()=>{
  if(!list.isConnected){clearInterval(rotation);return;}
  if(!document.hidden&&!reducedMotion.matches&&!list.matches(':hover')&&list.classList.contains('can-scroll'))list.classList.add('is-scrolling');
 },3400);
 refresh();
 dealTimer=setInterval(()=>{if(!document.hidden)refresh()},60000);
}
function showTenderOverview(panel) {
 const steps=['项目管理','电子招标','电子投标','在线开标','评标与定标','合同与归档'];
 const features=[
  ['不见面开评标','支持远程开标与在线评审，开展唱标、澄清和在线磋商。'],
  ['全过程留痕','集中管理招投标文件、合同和电子档案，便于追溯与核查。'],
  ['数字身份与签章','通过 CA 数字证书、数字签名及电子签章，支持身份核验和文件签署。'],
  ['采购风控与监管','通过风险提示和过程记录，协助采购单位及监管方开展核查。']
 ];
 panel.innerHTML=`<div class="competition tender-overview" id="electronic-tender">
 <div class="competition-hero service-banner"><div><h3>全程电子招投标</h3>
 <p>面向政企采购单位和代理机构，支持从电子招标、投标到不见面开评标、合同管理及电子归档的全流程线上办理。</p>
 <div class="service-banner-methods"><span>不见面开评标</span><span>电子签章</span><span>全过程留痕</span></div>
 <div class="actions service-banner-actions"><a class="button" href="#tender-process">查看招投标流程</a></div></div>
 <div class="competition-art" aria-hidden="true"><svg class="competition-line-art" viewBox="0 0 420 230" fill="none">
 <circle cx="240" cy="110" r="89" fill="#e8edf3"/>
 <g stroke="#45586c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
 <rect x="205" y="30" width="106" height="132" rx="10" fill="#f9fbfd"/><path d="M224 55h65m-65 15h49m-49 15h65"/>
 <rect x="100" y="88" width="156" height="93" rx="9" fill="#fff"/><path d="M100 154h156m-78 27v15m-28 0h56M134 125l20-15 22 13 34-21"/>
 <circle cx="289" cy="146" r="23" fill="#fae2d9"/><path d="m280 146 7 7 12-14" stroke="#a63d2c"/>
 </g></svg></div></div>
 <section id="tender-process" class="competition-section"><div class="mall-subhead"><h3 class="service-section-title">全流程招投标</h3></div>
 <ol class="tender-steps">${steps.map(step=>`<li>${step}</li>`).join('')}</ol>
 <p class="tender-roles">采购人、代理机构、投标人和评审专家可在线协作，采购监督方可跟踪项目过程。</p></section>
 <section class="competition-section"><div class="mall-subhead"><h3 class="service-section-title">核心能力</h3></div>
 <div class="tender-features">${features.map(([title,detail])=>`<article><h4>${title}</h4><p>${detail}</p></article>`).join('')}</div></section></div>`;
}

const relatedServices = {
 '智采商城': ['智能商品上架', 'supplier'],
 '电子竞采': ['智能招标文件解析', 'agency'],
 '服务智选': ['供应商智能展厅', 'supplier'],
 '资产租售': ['亲笔签电子签章', 'agency'],
 '需求意向公开': ['供应商智能展厅', 'supplier'],
 '评审专家抽取': ['智采学堂', 'trainer'],
 '资源查询服务': ['供应商智能展厅', 'supplier'],
 '全程电子招投标': ['智能招标文件解析', 'agency']
};
const resourceNames = {supplier:'供应商', agency:'代理机构', finance:'金融机构', trainer:'咨询培训师'};

function renderRelated(nav, label, id, title, resource) {
 nav.hidden = false;
 nav.innerHTML = `<span>${label}</span>
   <a href="#${id}">${title}<span aria-hidden="true">↗</span></a>
   <a href="#sr-tab-${resource}">${resourceNames[resource]}资源<span aria-hidden="true">↗</span></a>`;
}

function updateServiceLinks(service) {
 const nav = document.getElementById('service-related');
 const entry = relatedServices[service];
 nav.hidden = !entry;
 if (!entry) return;
 const [product, resource] = entry;
 const productIndex = smartProducts.findIndex(item => item.name === product);
 renderRelated(nav, '相关展区', `product-tab-${productIndex}`, product, resource);
}

function showService(index){
 updateServiceLinks(serviceNames[index]);
 activeService=index;clearInterval(dealTimer);disposeProductCarousel();disposeAssetRental();disposeDemandIntention();
 const panel=document.querySelector('#service-panel');
 serviceTabList.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-selected',String(index===i));b.tabIndex=index===i?0:-1});
 panel.setAttribute('aria-labelledby',`service-tab-${index}`);
 if(services[index][0]==='电子竞采'){showCompetition(panel);return}
 if(services[index][0]==='全程电子招投标'){showTenderOverview(panel);return}
 if(services[index][0]==='服务智选'){showServiceChoice(panel);return}
 if(services[index][0]==='资产租售'){showAssetRental(panel);return}
 if(services[index][0]==='需求意向公开'){showDemandIntention(panel);return}
 if(services[index][0]==='评审专家抽取'){showExpertDraw(panel);return}
 if(services[index][0]==='资源查询服务'){showResourceSearch(panel);return}
 if(index!==0){panel.innerHTML=`<div class="service-summary"><div class="service-summary-icon">${serviceIcons[index]||icons[0]}</div><div><span class="summary-label">行采家 · 智能化交易服务</span><h3>${services[index][0]}</h3><p>${services[index][1].replace('未达到未达到','未达到').replace('智能匹配未核心','智能匹配为核心')}</p></div></div>`;return}
 panel.innerHTML=`<div class="mall-showcase"><div class="mall-hero service-banner"><div class="mall-copy"><h3>智采商城</h3><p class="mall-description">面向政企单位的直接采购服务平台，覆盖日常办公、工程辅材、物资保障等小额高频采购场景，支持从寻源、比价到下单、履约的全流程线上管理，帮助单位控制采购成本、防范合规风险。</p><div class="purchase-methods service-banner-methods"><span>直接订购</span><span>商品议价</span><span>商品竞价</span><span>商品抽选</span></div><div class="actions mall-actions service-banner-actions"><a class="button" href="https://zc-mall.gec123.com/" target="_blank" rel="noopener noreferrer">前往商城首页</a><a class="button secondary" href="smart-mall/" target="_blank" rel="noopener noreferrer">商城介绍</a><a class="button secondary" href="https://zc-mall.gec123.com/platform-settle-instructions" target="_blank" rel="noopener noreferrer">商家入驻</a></div></div></div><div id="mall-goods" class="mall-goods"><div class="mall-subhead"><div><h3>核心品类 · 热销商品</h3><p>覆盖日常办公到作业保障的多元需求</p></div></div><div class="category-tabs" id="category-tabs" aria-label="商品品类筛选"></div><div class="goods-window"><div class="goods-track" id="goods-track"></div></div><div class="goods-bottom"><span class="demo-label" id="goods-status" role="status"></span></div></div><div class="deal-board live-deals"><div class="mall-subhead"><h3 class="service-section-title">商城成交动态</h3><span id="deal-status" role="status">正在加载…</span></div><div class="live-deal-viewport"><ul id="deal-list" class="live-deal-list" aria-label="最近成交记录"></ul></div></div></div>`;
 initProducts();initDeals();
}
serviceTabList.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>showService(i));
function tabKeyboard(list,callback){list.addEventListener('keydown',event=>{const buttons=[...list.querySelectorAll('[role="tab"]')];let index=buttons.indexOf(document.activeElement);if(index<0)return;if(event.key==='ArrowRight')index=(index+1)%buttons.length;else if(event.key==='ArrowLeft')index=(index-1+buttons.length)%buttons.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=buttons.length-1;else return;event.preventDefault();callback(index);buttons[index].focus()})}
tabKeyboard(serviceTabList,showService);
const smartProducts=[
 {name:aiEcosystem.name,description:aiEcosystem.intro},
 {name:'供应商智能展厅',description:'依托 AI 画像引擎，将企业诚信记录、产品能力、业绩案例等信息数字化呈现，帮助供应商展示实力，助力采购单位识别优质供给。',tags:['企业展示','智能寻源','供需匹配'],template:0},
 {name:'亲笔签电子签章',description:'支持电子印章在线创建、用印授权管理、文件加密传输与司法存证，覆盖从发起、签署到存证的线上流程。',tags:['在线签署','用印授权','可信存证'],template:2},
 {name:'智能商品上架',description:'面向供应商的 AI 上架工具，支持商品信息智能生成、跨平台商品迁移与批量导入，让商品上架更便捷。',tags:['智能生成','批量导入','跨平台迁移'],template:1},
 {name:'电子保函',description:'依托行采家金融服务中心，连接金融机构，提供投标、履约与预付款等电子保函服务，以保函替代现金保证金。',tags:['投标保函','履约保函','预付款保函'],icon:'guarantee'},
 {name:'CA数字证书',description:'提供身份认证、电子合同签章、标书加解密等数字证书服务，支持办理、续期、解锁与补办。',tags:['身份认证','电子签章','标书加解密'],icon:'certificate'},
 {name:'智采学堂',description:'面向政企采购参与方的在线学习平台，涵盖政策理论、实操技能、系统操作、案例分析与内控管理等课程。',tags:['政策理论','业务实操','内控管理'],icon:'learning'},
 {name:'智能招标文件解析',description:'上传或关联招标采购文件后，智能提取项目信息、评审标准、技术参数与商务条款，帮助供应商把握采购需求。',tags:['AI 文件解析','结构化摘要','采购需求提取'],icon:'analysis'}
];
showService(['#resource-search','#resource-query'].includes(location.hash)?serviceNames.indexOf('资源查询服务'):['#expert-draw','#expert-library-service'].includes(location.hash)?serviceNames.indexOf('评审专家抽取'):location.hash==='#demand-intention'?serviceNames.indexOf('需求意向公开'):location.hash==='#asset-rental'?serviceNames.indexOf('资产租售'):location.hash==='#service-choice'?serviceNames.indexOf('服务智选'):['#electronic-tender','#tender-process'].includes(location.hash)?serviceNames.indexOf('全程电子招投标'):location.hash==='#electronic-competition'?serviceNames.indexOf('电子竞采'):0);
const productIcons={guarantee:'<path d="M7 3h18v26H7zM11 9h10M11 14h10"/><circle cx="16" cy="22" r="4"/><path d="m14 22 2 2 3-4"/>',certificate:'<path d="M5 4h22v24H5zM10 9h12M10 14h6"/><circle cx="22" cy="22" r="5"/><path d="m19 26-1 5 4-2 4 2-1-5"/>',learning:'<path d="M3 5c5-2 9-2 13 1 4-3 8-3 13-1v22c-5-2-9-2-13 1-4-3-8-3-13-1zM16 6v22M7 11h5M20 11h5M7 16h5M20 16h5"/>',analysis:'<path d="M6 3h14l6 6v20H6zM20 3v7h6M10 14h10M10 19h5"/><circle cx="22" cy="23" r="5"/><path d="m26 27 4 4"/>'};
const productTabs=document.querySelector('#product-tabs');
const productConnections = {
 [aiEcosystem.name]: ['电子竞采','agency'],
 '供应商智能展厅': ['资源查询服务','supplier'],
 '亲笔签电子签章': ['资产租售','supplier'],
 '智能商品上架': ['智采商城','supplier'],
 '电子保函': ['全程电子招投标','finance'],
 'CA数字证书': ['全程电子招投标','agency'],
 '智采学堂': ['评审专家抽取','trainer'],
 '智能招标文件解析': ['全程电子招投标','agency']
};
productTabs.innerHTML=smartProducts.map((p,i)=>`<button type="button" id="product-tab-${i}" role="tab" aria-selected="${i===0}" tabindex="${i===0?0:-1}" aria-controls="product-panel">${p.name}</button>`).join('');
function showProduct(index){
 const [service, resource] = productConnections[smartProducts[index].name];
 renderRelated(document.getElementById('product-related'), '配套服务', `service-tab-${serviceNames.indexOf(service)}`, service, resource);
 const panel=document.querySelector('#product-panel');panel.setAttribute('aria-labelledby',`product-tab-${index}`);
 productTabs.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1});
 if(index===0){
  panel.innerHTML=renderAiEcosystem();
  return;
 }
 const p=smartProducts[index];const icon=p.template!==undefined?document.querySelector(`#product-template-${p.template}`).content.querySelector('.mini-icon').innerHTML:`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${productIcons[p.icon]}</svg>`;
 panel.innerHTML=`<div class="product-overview product-${index}"><div class="product-overview-copy"><span class="summary-label">行采家 · 智能化产品</span><h3>${p.name}</h3><p>${p.description}</p><div class="overview-tags">${p.tags.map(x=>`<span>${x}</span>`).join('')}</div></div><div class="product-symbol" aria-hidden="true"><div class="symbol-orbit"></div><div class="symbol-core">${icon}</div></div></div>`;
}
productTabs.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>showProduct(i));tabKeyboard(productTabs,showProduct);showProduct(0);
const supplyIcons={supplier:'<path d="M4 12h24v16H4zM3 12l4-8h18l4 8M11 28V18h10v10M4 12c0 5 6 5 6 0 0 5 6 5 6 0 0 5 6 5 6 0 0 5 6 5 6 0"/>',agency:'<path d="M4 8h24v20H4zM11 8V4h10v4M4 16h24M13 14h6v5h-6z"/>',finance:'<path d="m3 10 13-7 13 7H3zM6 13v11m7-11v11m7-11v11m7-11v11M3 28h26M2 24h28"/>',trainer:'<path d="M4 3h24v19H16M8 8h15M17 13h6M17 17h6"/><circle cx="8" cy="19" r="4"/><path d="M2 29v-2a6 6 0 0 1 12 0v2M23 22v7"/>'};
document.querySelectorAll('.supply-icon').forEach(el=>el.innerHTML=`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${supplyIcons[el.dataset.icon]}</svg>`);
function showCase(index){
 document.querySelector('#case-tabs').innerHTML=cases.map(([name],i)=>`<button class="${index===i?'active':''}" data-index="${i}">${name}</button>`).join('');
 document.querySelectorAll('#case-tabs button').forEach(button=>button.onclick=()=>showCase(Number(button.dataset.index)));
 const [name,items]=cases[index];
 document.querySelector('#case-panel').innerHTML=`<div><h3>${name}</h3><p>以数字化服务连接行业需求<br>共建高效、透明的采购体验</p></div><div class="case-list">${items.filter(Boolean).map(unit=>`<a href="https://www.djzcai.com/resource-serve/backstage/resource-helper/stock/${caseResourceIds[unit]}" target="_blank" rel="noopener noreferrer" aria-label="查看${unit}详情（新标签页）">${unit}</a>`).join('')}</div>`;
}showCase(0);
function showPlatforms(){
 const groups=[['地区小额','区域小额采购'],['国有企业','国企采购'],['行政事业单位','单位采购']];
 const banners=['jiangjin.svg','gaoxin.svg','xiushan.svg','wenlv.svg','lvfa.svg','dianjiang.svg','chongshi.svg','chuanmei.svg','kaizhou.svg'];
 const backgrounds=['#f5f5f5','#1bb0da','#fff','#fff','#fff','#fff','#287ed0','#9a2529','#2985a0'];
 document.querySelector('#platform-grid').innerHTML=groups.map(([type,label])=>`<div class="platform-group"><h3>${label}</h3><div class="platform-grid">${platforms.map((p,i)=>({p,i})).filter(({p})=>p[0]===type).map(({p,i})=>{const [,name,url]=p;return `<a class="platform-card image-only-platform" style="--platform-background:${backgrounds[i]}" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="访问${name}（新窗口）"><img src="assets/platform-banners/${banners[i]}?v=20261123-3" alt="${name}"></a>`}).join('')}</div></div>`).join('');
}showPlatforms();


const dialog=document.querySelector('#image-dialog');
document.querySelector('#close-dialog').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const policyTrack=document.querySelector('#policy-track');
setupCarousel({windowEl:document.querySelector('.policy-window'),track:policyTrack,items:policyDocuments,render:(p,clone)=>`<button type="button" class="policy-card" data-policy="${p.key}" ${clone?'aria-hidden="true" tabindex="-1"':''} aria-label="查看${p.issuer}制度文件截图"><div class="policy-paper"><img src="assets/policies/${p.key}.png" alt="${p.issuer}：${p.title}" loading="lazy"></div><div class="policy-caption"><span>${p.category}</span><h3>${p.issuer}</h3><p>${p.number}</p></div></button>`,prev:document.querySelector('#policy-prev'),next:document.querySelector('#policy-next'),dots:document.querySelector('#policy-dots'),counter:document.querySelector('#policy-count'),interval:6000});
policyTrack.addEventListener('click',e=>{const card=e.target.closest('[data-policy]');if(!card)return;const p=policyDocuments.find(x=>x.key===card.dataset.policy);dialog.querySelector('img').src=`assets/policies/${p.key}.png`;dialog.querySelector('img').alt=`${p.issuer}：${p.title}`;dialog.showModal()});
window.addEventListener('pagehide',event=>{if(event.persisted)return;clearInterval(dealTimer);disposeProductCarousel()});
