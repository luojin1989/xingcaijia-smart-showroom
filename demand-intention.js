const demandIntentionServices={
 demand:{
  title:'需求调查',
  intro:'面向市场开展调查，了解行业发展、市场供给及相关采购信息，为明确采购需求和技术、商务要求提供参考。',
  listUrl:'https://www.gec123.com/demand-consult-front/demand-survey',
  endpoint:'https://www.gec123.com/djc-datagateway/djcdemandconsult/xcj/demand/homepage/query?pageNum=1&pageSize=10&sortByDesc=2&__platDomain__=www.gec123.com',
  proxy:'/api/demand-survey',
  detailUrl:id=>'https://www.gec123.com/demand-consult-front/demand-view?demandId='+encodeURIComponent(id)
 },
 intention:{
  title:'意向公开',
  intro:'提前公开采购项目、需求概况、预算金额与预计采购时间，帮助供应商了解采购安排，做好参与采购活动的准备。',
  listUrl:'https://www.gec123.com/intention-consult-front/intention-survey',
  endpoint:'https://www.gec123.com/xcj-gateway/api/v2/demand/demand/front?type=2&source=2&page=1&pageSize=10&__platDomain__=www.gec123.com',
  proxy:'/api/procurement-intentions',
  detailUrl:id=>'https://www.gec123.com/intention-consult-front/intention-view?id='+encodeURIComponent(id)
 }
};
const demandIntentionIntro='为采购前期准备提供需求调查与采购意向信息公开服务。通过面向市场征集反馈，辅助完善采购需求；通过提前公开采购安排，便于供应商了解机会、做好准备。';
const escapeDemandIntention=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const demandIntentionDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
function demandIntentionTimestamp(value){
 if(value===null||value===undefined||value==='')return NaN;
 if(typeof value==='number'||/^\d+$/.test(String(value))){const number=Number(value);return number>0&&Number.isFinite(new Date(number).getTime())?number:NaN;}
 const input=String(value).trim();
 const date=/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(input)?input.replace(' ','T')+'+08:00':input;
 return Date.parse(date);
}
async function readDemandIntention(kind,signal){
 const service=demandIntentionServices[kind];if(!service)throw new Error('不支持的信息类别');
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const timeout=AbortSignal.timeout(12000);
 const response=await fetch(local?service.proxy:service.endpoint,{cache:'no-store',signal:signal?AbortSignal.any([signal,timeout]):timeout});
 if(!response.ok)throw new Error('信息请求失败');
 const data=await response.json();
 const rows=kind==='demand'?data:data?.data;
 if(!Array.isArray(rows))throw new Error('信息格式异常');
 return rows.filter(row=>row&&row.id&&typeof row.title==='string'&&row.title.trim()).map(row=>({
  id:row.id,title:row.title,org:Number(row.anonymous)===1?'匿名单位':row.createOrgName||row.budgetOrgName||'发布单位未公布',
  published:demandIntentionTimestamp(row.createTime),deadline:demandIntentionTimestamp(row.endTime),region:row.createRegionName||'',
  budget:row.budgetAmount==null||String(row.budgetAmount).trim()===''||!Number.isFinite(Number(row.budgetAmount))?null:Number(row.budgetAmount)
 })).sort((a,b)=>(Number.isFinite(b.published)?b.published:0)-(Number.isFinite(a.published)?a.published:0)).slice(0,kind==='demand'?6:8);
}
function demandIntentionDateParts(timestamp){
 return {label:Number.isFinite(timestamp)?demandIntentionDate.format(timestamp):'日期未公布',datetime:Number.isFinite(timestamp)?new Date(timestamp).toISOString():''};
}
function demandSurveyCard(row){
 const published=demandIntentionDateParts(row.published);
 const budget=row.budget==null?'预算未确定':'¥'+row.budget.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
 return `<a class="demand-survey-card" href="${demandIntentionServices.demand.detailUrl(row.id)}" target="_blank" rel="noopener noreferrer"><h4 title="${escapeDemandIntention(row.title)}">${escapeDemandIntention(row.title)}</h4><p class="demand-survey-org" title="${escapeDemandIntention(row.org)}">${escapeDemandIntention(row.org)}</p><div class="demand-survey-budget"><span>预算金额</span><strong>${budget}</strong></div><div class="demand-survey-meta"><span>${escapeDemandIntention(row.region||'区域未公布')}</span><time datetime="${published.datetime}" title="发布时间">${published.label}</time></div></a>`;
}
function procurementIntentionRow(row){
 const published=demandIntentionDateParts(row.published);
 return `<li class="intention-notice-row"><a href="${demandIntentionServices.intention.detailUrl(row.id)}" target="_blank" rel="noopener noreferrer" title="${escapeDemandIntention(row.title)}">${escapeDemandIntention(row.title)}</a><time datetime="${published.datetime}">${published.label}</time></li>`;
}
let disposeDemandIntention=()=>{};
function showDemandIntention(panel){
 disposeDemandIntention();
 panel.innerHTML=`<div class="competition demand-intention-overview" id="demand-intention">
  <div class="competition-hero service-banner demand-intention-hero"><div><h3>需求意向公开</h3><p>${demandIntentionIntro}</p><div class="service-banner-methods"><span>采购前期准备</span><span>市场需求调查</span><span>采购意向公开</span></div><div class="actions service-banner-actions"><a class="button" href="${demandIntentionServices.demand.listUrl}" target="_blank" rel="noopener noreferrer">查看需求调查</a><a class="button secondary" href="${demandIntentionServices.intention.listUrl}" target="_blank" rel="noopener noreferrer">查看意向公开</a></div></div>
  <div class="competition-art demand-intention-art" aria-hidden="true"><svg class="competition-line-art" viewBox="0 0 420 230" fill="none"><circle cx="248" cy="109" r="91" fill="#e8edf3"/><g stroke="#45586c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="119" y="41" width="98" height="143" rx="9" fill="#f9fbfd"/><path d="M139 64h55m-55 17h55m-55 17h35"/><rect x="221" y="69" width="102" height="114" rx="9" fill="#fff"/><path d="M241 91h60m-60 16h60m-60 16h39"/><circle cx="166" cy="138" r="19" fill="#fae7dd"/><path d="m181 153 17 17M158 139l6 6 11-14"/><path d="m270 158 23-8v31l-23-8Zm-10 3h10v9h-10zm17 15 4 12h7l-3-10M301 151l9-5m-9 16h11"/></g></svg></div></div>
  <div class="demand-intention-content"><div class="demand-policy-links"><span>相关政策</span><a href="https://dl.mof.gov.cn/tongzhitonggao/202105/t20210513_3701605.htm" target="_blank" rel="noopener noreferrer">《政府采购需求管理办法》</a><i>·</i><a href="https://www.mof.gov.cn/gp/xxgkml/gks/202006/t20200603_3525327.htm" target="_blank" rel="noopener noreferrer">《关于开展政府采购意向公开工作的通知》</a></div>
  <section class="demand-info-section" aria-labelledby="demand-demand-title"><div class="demand-section-heading"><div><h3 id="demand-demand-title">需求调查</h3><p>面向市场征集反馈，辅助完善采购需求</p></div><div class="demand-section-actions"><span data-demand-count="demand"></span><a href="${demandIntentionServices.demand.listUrl}" target="_blank" rel="noopener noreferrer">查看全部</a></div></div><div class="demand-survey-grid" data-demand-list="demand" aria-label="最新需求调查公告" aria-busy="true"><div class="demand-feed-message">正在加载…</div></div><p class="demand-feed-status" data-demand-status="demand" role="status"></p></section>
  <section class="demand-info-section intention-publications" aria-labelledby="demand-intention-title"><div class="demand-section-heading"><div><h3 id="demand-intention-title">意向公开</h3><p>提前了解采购计划与安排</p></div><div class="demand-section-actions"><span data-demand-count="intention"></span><a href="${demandIntentionServices.intention.listUrl}" target="_blank" rel="noopener noreferrer">查看全部</a></div></div><div class="intention-list-heading"><span>采购意向</span><span>发布时间</span></div><ul class="intention-notice-list" data-demand-list="intention" aria-label="最新意向公开公告" aria-busy="true"><li class="demand-feed-message">正在加载…</li></ul><p class="demand-feed-status" data-demand-status="intention" role="status"></p></section>
  <p class="demand-intention-note">采购意向用于了解初步采购安排，实际采购需求、预算金额和执行时间以正式采购公告和采购文件为准。</p></div>
 </div>`;
 const view=panel.querySelector('#demand-intention'),controllers=new Map();let disposed=false;
 async function refresh(kind){
  controllers.get(kind)?.abort();const controller=new AbortController();controllers.set(kind,controller);
  const list=view.querySelector('[data-demand-list="'+kind+'"]'),status=view.querySelector('[data-demand-status="'+kind+'"]'),count=view.querySelector('[data-demand-count="'+kind+'"]');
  const current=()=>!disposed&&view.isConnected&&controllers.get(kind)===controller;
  list.setAttribute('aria-busy','true');status.textContent='';
  try{
   const items=await readDemandIntention(kind,controller.signal);if(!current())return;
   const tag=kind==='demand'?'div':'li';
   list.innerHTML=items.length?items.map(row=>kind==='demand'?demandSurveyCard(row):procurementIntentionRow(row)).join(''):`<${tag} class="demand-feed-message">暂无相关公告</${tag}>`;
   count.textContent=items.length?'最新 '+items.length+' 条':'';
  }catch{
   if(!current()||controller.signal.aborted)return;
   const tag=kind==='demand'?'div':'li';
   list.innerHTML=`<${tag} class="demand-feed-message">公告暂时无法加载，<button type="button" data-demand-retry="${kind}">点击重试</button></${tag}>`;
   count.textContent='';status.textContent='您也可以通过“查看全部”前往平台查看。';
  }finally{if(current())list.setAttribute('aria-busy','false');}
 }
 view.addEventListener('click',event=>{const retry=event.target.closest('[data-demand-retry]');if(retry&&demandIntentionServices[retry.dataset.demandRetry])refresh(retry.dataset.demandRetry);});
 const timer=setInterval(()=>{if(view.isConnected&&!document.hidden){refresh('demand');refresh('intention');}},60000);
 disposeDemandIntention=()=>{disposed=true;controllers.forEach(controller=>controller.abort());clearInterval(timer);};
 refresh('demand');refresh('intention');
}
