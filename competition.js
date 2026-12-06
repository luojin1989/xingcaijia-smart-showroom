const competitionEndpoints = [
 'https://www.gec123.com/xcj-gateway/api/v2/xcjejc/v1/public/text/packages?__platDomain__=www.gec123.com&bidState=1&order=-iat&pageNum=1&pageSize=12',
 'https://www.gec123.com/xcj-gateway/api/v1/notices/stable?__platDomain__=www.gec123.com&pi=1&ps=12&publishSite=1&sourceType=6&type=306,300,307'
];
const competitionDate = new Intl.DateTimeFormat('zh-CN', {
 timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
function competitionTime(value) {
 return Number.isFinite(value) ? competitionDate.format(value) : '未公布';
}
const competitionDay = new Intl.DateTimeFormat('en-CA', {
 timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit'
});
function projectPublishLabel(value, now=Date.now()) {
 if (!Number.isFinite(value)) return '未公布';
 const elapsed=now-value;
 if (elapsed>=0 && elapsed<3600000) {
  const minutes=Math.floor(elapsed/60000);
  return minutes===0?'刚刚':minutes+'分钟前';
 }
 const date=competitionDay.format(value);
 const today=competitionDay.format(now);
 if (date===competitionDay.format(now-86400000)) return '昨天';
 if (date===competitionDay.format(now-172800000)) return '前天';
 return date.slice(0,4)===today.slice(0,4)?date.slice(5):date;
}
function remainingBidTime(value, upcoming=false) {
 if (!Number.isFinite(value)) return '待公布';
 const seconds = Math.max(0, Math.floor((value-Date.now())/1000));
 if (!seconds) return upcoming ? '已开始' : '已截止';
 const days = Math.floor(seconds/86400);
 return (days ? days+'天 ' : '') + Math.floor(seconds%86400/3600)+'时 '+Math.floor(seconds%3600/60)+'分 '+seconds%60+'秒';
}
const competitionAssetBase=new URL('.',document.currentScript.src);
async function readCompetition(index,options={}) {
 const validate = async (url,cached=false) => {
  const response = await fetch(url,{cache:'no-store',signal:options.signal?AbortSignal.any([options.signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)});
  if (!response.ok) throw new Error('公告请求失败');
  const data = await response.json();
  const items = index===1 ? data.notices : data;
  if (!Array.isArray(items)) throw new Error('公告格式异常');
  const headerTotal=response.headers.get('X-Total-Count');
  const total=index===1?Number(data.total):headerTotal==null?NaN:Number(headerTotal);
  return {items,cached,total:Number.isFinite(total)?total:items.length};
 };
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const endpoint=new URL(local?'/api/competition-'+index:index===2?competitionEndpoints[0].replace('bidState=1','bidState=2'):competitionEndpoints[index],location.href);
 if(options.pageSize)endpoint.searchParams.set(local?'pageSize':index===1?'ps':'pageSize',String(options.pageSize));
 return validate(endpoint);
}
function showCompetition(panel) {
 const methods=[
  ['公开招标','邀请招标','询价','竞争性谈判','竞争性磋商','单一来源'],
  ['竞价采购','询比采购','谈判采购','直接采购'],
  ['寻源快采','应急快采','电子反拍','竞争性比选']
 ];
 panel.innerHTML=`<div class="competition" id="electronic-competition">
  <div class="competition-hero service-banner"><div>
   <h3>电子竞采</h3>
   <p>参考政府采购、招投标、央国企采购相关政策法规，结合单位内控，实现政企行业高效、公平、合规的竞争性采购服务。</p>
   <div class="competition-methods service-banner-methods">${methods.map(row=>`<div class="competition-method-row">${row.map(name=>`<span>${name}</span>`).join('')}</div>`).join('')}</div>
   <div class="actions mall-actions service-banner-actions">
    <a class="button" href="electronic-competition/#/projects" target="_blank" rel="noopener noreferrer">前往项目大厅</a>
    <a class="button secondary" href="electronic-competition/" target="_blank" rel="noopener noreferrer">了解电子竞采</a>
    <a class="button secondary" href="https://www.gec123.com/xcjenquiry-manage/procurement-type-choose" target="_blank" rel="noopener noreferrer">发布公告</a>
   </div>
  </div><div class="competition-art" aria-hidden="true"><svg class="competition-line-art" viewBox="0 0 420 230" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="242" cy="107" r="96" fill="#e8edf3"/>
<path d="M46 196h327" stroke="#d3dce7"/>
<g stroke="#45586c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<rect x="244" y="46" width="93" height="130" rx="10" fill="#f9fbfd"/>
<path d="M262 68h48m-48 12h34m-34 13h55m-55 13h49"/>
<circle cx="313" cy="148" r="14" fill="#e1ebf0"/><path d="m307 148 4 4 8-9"/>
<path d="M170 71v109m-31 0h62m-86-85h110m-93 0-21 51h42zm76 0-21 51h42z" fill="#f6f9fc"/>
<path d="M111 146a21 12 0 0 0 42 0m34 0a21 12 0 0 0 42 0"/>
<circle cx="170" cy="95" r="6" fill="#d46e5d"/>
</g></svg></div></div>
  <section class="competition-section"><div class="mall-subhead"><div class="competition-project-tabs" aria-label="项目状态"><button type="button" data-bid-state="1" aria-pressed="true">正在进行</button><button type="button" data-bid-state="2" aria-pressed="false">即将开始</button></div><span data-status="0" role="status">正在加载…</span></div><div class="competition-grid"></div></section>
  <section class="competition-section"><div class="mall-subhead"><h3 class="service-section-title">最新采购结果</h3><span data-status="1" role="status">正在加载…</span></div><div class="competition-feed-window"><ul class="competition-feed"></ul></div></section>
 </div>`;
 const view=panel.querySelector('.competition');
 const feed=view.querySelector('.competition-feed');
 const grid=view.querySelector('.competition-grid');
 function projectCard(item) {
  const limitLabel = { '0': '最高限价', '1': '最低限价' }[String(item.priceLimitType)] ?? '限价';
  const budget=item.totalLimit==null?'未公布':Number(item.totalLimit).toLocaleString('zh-CN',{maximumFractionDigits:2})+(item.chargeUnit?' '+escapeGoods(item.chargeUnit):'');
  const deadline=state===2?item.enqStartTime:item.bidEndTime;
  const cutoff=Number.isFinite(deadline)?deadline:'';
  return `<a class="competition-card" href="https://www.gec123.com/xe/notice/view-notice?noticeId=${encodeURIComponent(item.noticeId)}" target="_blank" rel="noopener noreferrer">
    <h4 title="${escapeGoods(item.noticeName)}">${escapeGoods(item.noticeName)}</h4>
    <dl class="competition-key"><div><dt>${limitLabel}</dt><dd class="competition-budget">${budget}</dd></div><div class="competition-deadline"><dt>${state===2?"距报价开始":"距报价截止"}</dt><span class="competition-status ${state===2?"is-upcoming":"is-live"}">${state===2?"即将开始":"正在进行"}</span><dd data-bid-end="${cutoff}">${remainingBidTime(deadline,state===2)}</dd></div></dl>
    <footer class="competition-meta"><div class="competition-tags"><span class="competition-area">[${escapeGoods(item.belongAreaName||'区域未公布')}]</span><span class="competition-method">${escapeGoods(item.purchaseWayName||'方式未公布')}</span><span class="competition-directory" title="${escapeGoods(item.goodsDirectory)}">${escapeGoods(item.goodsDirectory||'品目未公布')}</span><time data-published="${Number.isFinite(item.publishTime)?item.publishTime:''}">${projectPublishLabel(item.publishTime)}</time></div></footer>
   </a>`;
 }
 function resultRow(item) {
  return `<li><strong title="${escapeGoods(item.title)}">${escapeGoods(item.title)}</strong><span title="${escapeGoods(item.buyerName)}">${escapeGoods(item.buyerName||'采购单位未公布')}</span><time>${competitionTime(item.issueTime)}</time></li>`;
 }
 let state=1;
 let projectRequest=0;
 const tabs=[...view.querySelectorAll('[data-bid-state]')];
 tabs.forEach(button=>button.onclick=()=>{
  const next=Number(button.dataset.bidState);
  if(next===state)return;
  state=next;
  tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
  grid.replaceChildren();
  refresh(state===1?0:2);
 });
 async function refresh(index) {
  const request=index===1?0:++projectRequest;
  const current=()=>view.isConnected&&(index===1||request===projectRequest);
  const slot=index===1?1:0;
  const status=view.querySelector('[data-status="'+slot+'"]');
  if(index!==1&&!grid.children.length)status.textContent="正在加载…";
  try {
   const {items,cached}=await readCompetition(index);
   if (!current()) return;
   status.textContent=items.length?(cached?'历史数据快照':''):(index!==1?'暂无项目':'暂无成交公告');
   if(index!==1)grid.innerHTML=items.slice(0,6).map(projectCard).join('');
   else {
    feed.classList.remove('is-scrolling');
    feed.innerHTML=items.slice().sort((a,b)=>b.issueTime-a.issueTime).slice(0,12).map(resultRow).join('');
   }
  } catch { if (current()) status.textContent='暂时无法获取公告'; }
 }
 refresh(0);
 refresh(1);
 const refreshTimer=setInterval(()=>{if(view.isConnected&&!document.hidden){refresh(state===1?0:2);refresh(1)}},60000);
 const countdownTimer=setInterval(()=>{
  if (!view.isConnected) {clearInterval(countdownTimer);clearInterval(rotationTimer);clearInterval(refreshTimer);return;}
  grid.querySelectorAll('[data-published]').forEach(el=>{
   const label=projectPublishLabel(el.dataset.published===''?NaN:Number(el.dataset.published));
   if(el.textContent!==label)el.textContent=label;
  });
  grid.querySelectorAll('[data-bid-end]').forEach(el=>{const end=el.dataset.bidEnd===''?NaN:Number(el.dataset.bidEnd); const left=end-Date.now(); el.textContent=remainingBidTime(end,state===2); el.classList.toggle('is-urgent',state===1&&left>0&&left<=86400000);});
 },1000);
 feed.addEventListener('animationend',event=>{
  if(event.animationName!=='competition-feed-up'||!feed.classList.contains('is-scrolling'))return;
  feed.append(feed.firstElementChild);
  feed.classList.remove('is-scrolling');
 });
 const rotationTimer=setInterval(()=>{
  if(view.isConnected&&!document.hidden&&!reducedMotion.matches&&!feed.parentElement.matches(':hover')&&feed.children.length>3)feed.classList.add('is-scrolling');
 },3400);
}
