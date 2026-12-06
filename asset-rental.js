const assetRentalBase=new URL('.',document.currentScript.src);
let disposeAssetRental=()=>{};
function escapeAssetRental(value) {
 return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function assetRentalNumber(value) {
 return value==null||value===''||!Number.isFinite(Number(value))?null:Number(value);
}
function assetRentalTimestamp(value) {
 const timestamp=assetRentalNumber(value);
 return timestamp!=null&&timestamp>0?timestamp:NaN;
}
function assetRentalProjectCard(item,timeline) {
 const upcoming=timeline==='bid_waiting';
 const total=assetRentalNumber(item.totalLimit);
 const unitPrice=assetRentalNumber(item.price);
 const unit=item.chargeUnit;
 const money=value=>value.toLocaleString('zh-CN',{maximumFractionDigits:2});
 const deadline=assetRentalTimestamp(upcoming?item.enqStartTime:item.enqEndTime);
 const published=assetRentalTimestamp(item.publishTime);
 const types={LEASE:'资产租赁',DISPOSAL:'资产处置'};
 const methods={1:'一次性报价',2:'在线公开竞价',4:'综合评分'};
 const category=item.goodsDirectory||types[item.stockDirType]||'资产租售';
 const lot=Number(item.packageCount)>1?`<span class="asset-rental-lot">标包 ${escapeAssetRental(item.packageNo||'未公布')}</span>`:'';
 return `<a class="competition-card asset-rental-project-card" href="https://xa.gec123.com/xa/notice/view-notice?noticeId=${encodeURIComponent(item.noticeId)}" target="_blank" rel="noopener noreferrer">
  <h4 title="${escapeAssetRental(item.noticeName)}">${escapeAssetRental(item.noticeName)}</h4>
  <p class="asset-rental-project-org" title="${escapeAssetRental(item.stockOrgName)}"><span class="asset-rental-org-name">${escapeAssetRental(item.stockOrgName||'发布单位未公布')}</span>${lot}</p>
  <dl class="competition-key"><div class="asset-rental-total-price"><dt>起始价</dt><dd class="competition-budget">${total==null?'未公布':money(total)+' 元'}</dd></div>
   ${unitPrice!=null&&unit&&unit!=='元'?`<div class="asset-rental-unit-price"><dt>起始单价</dt><dd>${money(unitPrice)} ${escapeAssetRental(unit)}</dd></div>`:'<div class="asset-rental-unit-price is-empty" aria-hidden="true"></div>'}
   <div class="competition-deadline"><dt>${upcoming?'距报价开始':'距报价截止'}</dt><span class="competition-status ${upcoming?'is-upcoming':'is-live'}">${upcoming?'即将开始':'正在进行'}</span><dd data-asset-deadline="${Number.isFinite(deadline)?deadline:''}">${remainingBidTime(deadline,upcoming)}</dd></div>
  </dl>
  <footer class="competition-meta"><div class="competition-tags"><span class="competition-area" title="${escapeAssetRental(item.belongAreaName)}">[${escapeAssetRental(item.belongAreaName||'区域未公布')}]</span><span class="competition-method">${escapeAssetRental(methods[item.purchaseWayType]||'方式未公布')}</span><span class="competition-directory" title="${escapeAssetRental(category)}">${escapeAssetRental(category)}</span><time data-asset-published="${Number.isFinite(published)?published:''}">${projectPublishLabel(published)}</time></div></footer>
 </a>`;
}
async function loadAssetRentalProjects(timeline,signal) {
 if(!['bid_running','bid_waiting'].includes(timeline))throw new Error('项目状态无效');
 signal?.throwIfAborted();
 const params=new URLSearchParams({timeline,pi:'1',ps:'6',order:'-iat',__platDomain__:'xa.gec123.com'});
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const endpoint=local?new URL('/api/asset-rental-projects?timeline='+timeline,location.href):new URL('https://www.gec123.com/xcj-gateway/api/v1/rentorsale/public/home/zs-items?'+params);
 const validate=raw=>{
  if(!raw||!Array.isArray(raw.packages))throw new Error('项目数据格式异常');
  const packages=raw.packages.filter(item=>item&&item.noticeId&&typeof item.noticeName==='string'&&item.noticeName.trim());
  return {packages,total:Number.isFinite(Number(raw.total))&&Number(raw.total)>=packages.length?Number(raw.total):packages.length};
 };
 const read=async url=>{
  const timeout=AbortSignal.timeout(10000);
  const response=await fetch(url,{cache:'no-store',signal:signal?AbortSignal.any([signal,timeout]):timeout});
  if(!response.ok)throw new Error('项目请求失败');
  return response.json();
 };
 return {...validate(await read(endpoint)),cached:false};
}
function showAssetRental(panel) {
 disposeAssetRental();
 const methods=['在线公开竞价','一次性报价','综合评分'];
 panel.innerHTML=`<div class="competition asset-rental-overview" id="asset-rental">
  <div class="competition-hero service-banner asset-rental-hero"><div>
   <h3>资产租售</h3>
   <p>面向企业、行政事业单位及社会团体，提供房屋门面、空置场地、车辆设备及废旧物资等实物资产的出租、出售与处置服务。以公开公告、资格审核、在线竞价与结果发布串联租售流程，让闲置资产走向公开市场。</p>
   <div class="service-banner-methods">${methods.map(method=>`<span>${method}</span>`).join('')}</div>
   <div class="actions service-banner-actions"><a class="button" href="https://xa.gec123.com/xa/auction?projectPurchaseWay=6666" target="_blank" rel="noopener noreferrer">前往项目大厅</a><a class="button secondary" href="asset-rental/" target="_blank" rel="noopener">了解资产租售</a><a class="button secondary" href="asset-rental/#guide" target="_blank" rel="noopener">服务指引</a></div>
  </div><img class="asset-rental-art" src="asset-rental/assets/hero.svg" width="520" height="440" alt="资产租售示意：公开公告、在线竞价，助力闲置资产盘活"></div>
  <section class="competition-section asset-rental-projects"><div class="mall-subhead"><div class="competition-project-tabs" aria-label="资产项目状态"><button type="button" data-asset-state="bid_running" aria-pressed="true">正在进行</button><button type="button" data-asset-state="bid_waiting" aria-pressed="false">即将开始</button></div><div class="asset-rental-projects-heading"><span class="asset-rental-project-status" role="status">正在加载…</span><a class="asset-rental-all-projects" href="https://xa.gec123.com/xa/auction?projectPurchaseWay=6666&state=bid_running" target="_blank" rel="noopener noreferrer">查看全部项目</a></div></div><div class="competition-grid asset-rental-project-grid" aria-label="正在进行的资产项目" aria-busy="true"></div></section>
 </div>`;
 const view=panel.querySelector('#asset-rental');
 const grid=view.querySelector('.asset-rental-project-grid');
 const status=view.querySelector('.asset-rental-project-status');
 const tabs=[...view.querySelectorAll('[data-asset-state]')];
 let timeline='bid_running',request=0,controller;
 async function refresh() {
  const currentRequest=++request;
  const selected=timeline;
  controller?.abort();controller=new AbortController();
  grid.setAttribute('aria-busy','true');
  if(!grid.children.length)status.textContent='正在加载…';
  try {
   const result=await loadAssetRentalProjects(selected,controller.signal);
   if(!view.isConnected||request!==currentRequest)return;
   status.classList.toggle('is-cached',result.cached);
   status.textContent=result.cached?'数据快照 · '+competitionTime(Date.parse(result.capturedAt)):`共 ${result.total} 个项目`;
   grid.innerHTML=result.packages.length?result.packages.slice(0,6).map(item=>assetRentalProjectCard(item,selected)).join(''):`<div class="asset-rental-empty">暂无${selected==='bid_waiting'?'即将开始':'正在进行'}的项目</div>`;
  } catch(error) {
   if(!view.isConnected||request!==currentRequest||controller.signal.aborted)return;
   status.textContent=grid.children.length?'更新失败 · 保留上次记录':'暂时无法获取项目';
   if(!grid.children.length)grid.innerHTML='<div class="asset-rental-empty">项目暂时无法加载，请稍后重试或前往项目大厅查看。</div>';
  } finally {
   if(view.isConnected&&request===currentRequest)grid.setAttribute('aria-busy','false');
  }
 }
 tabs.forEach(button=>button.addEventListener('click',()=>{
  if(timeline===button.dataset.assetState)return;
  timeline=button.dataset.assetState;
  tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
  grid.replaceChildren();
  grid.setAttribute('aria-label',(timeline==='bid_waiting'?'即将开始':'正在进行')+'的资产项目');
  view.querySelector('.asset-rental-all-projects').href='https://xa.gec123.com/xa/auction?projectPurchaseWay=6666&state='+timeline;
  refresh();
 }));
 const refreshTimer=setInterval(()=>{if(view.isConnected&&!document.hidden)refresh();},60000);
 const countdownTimer=setInterval(()=>{
  if(!view.isConnected){disposeAssetRental();return;}
  grid.querySelectorAll('[data-asset-deadline]').forEach(element=>{
   const deadline=assetRentalTimestamp(element.dataset.assetDeadline);
   element.textContent=remainingBidTime(deadline,timeline==='bid_waiting');
  });
  grid.querySelectorAll('[data-asset-published]').forEach(element=>{element.textContent=projectPublishLabel(assetRentalTimestamp(element.dataset.assetPublished));});
 },1000);
 disposeAssetRental=()=>{request++;controller?.abort();clearInterval(refreshTimer);clearInterval(countdownTimer);};
 refresh();
}
