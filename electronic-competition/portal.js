(() => {
 'use strict';
 const $=selector=>document.querySelector(selector);
 const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const validNumber=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value));
 const timestamp=value=>validNumber(value)?Number(value):NaN;
 const empty=(title,desc)=>`<div class="empty-state">${competitionIcon('search')}<h3>${escapeText(title)}</h3><p>${escapeText(desc)}</p></div>`;
 function money(value,unit='元'){return validNumber(value)?`${Number(value).toLocaleString('zh-CN',{maximumFractionDigits:2})}<small>${escapeText(unit||'元')}</small>`:'未公布';}
 function projectCard(row,kind){
  const end=timestamp(kind===2?row.enqStartTime:row.bidEndTime),published=timestamp(row.publishTime);
  const href='https://www.gec123.com/xe/notice/view-notice?noticeId='+encodeURIComponent(row.noticeId);
  const limitLabel=String(row.priceLimitType)==='1'?'最低限价':String(row.priceLimitType)==='0'?'最高限价':'限价';
  return `<a class="project-card" href="${href}" target="_blank" rel="noopener"><h3 title="${escapeText(row.noticeName)}">${escapeText(row.noticeName||'未命名项目')}</h3><p class="project-org" title="${escapeText(row.buyers||row.stockOrgName)}">${escapeText(row.buyers||row.stockOrgName||'采购单位未公布')}</p><dl class="project-key"><div><dt>${limitLabel}</dt><dd class="budget">${money(row.totalLimit,row.chargeUnit)}</dd></div><div><dt>${kind===2?'距报价开始':'距报价截止'}</dt><dd><span data-countdown="${Number.isFinite(end)?end:''}" data-upcoming="${kind===2}">${remainingBidTime(end,kind===2)}</span></dd></div></dl><div class="project-card-foot"><span class="area">${escapeText((row.belongAreaName||'地区未公布').split('/').pop())}</span><span class="method">${escapeText(row.purchaseWayName||'方式未公布')}</span><time>${projectPublishLabel(published)}</time></div></a>`;
 }
 let previewRequest,previewKind=0,previewLoaded=false,routeHall=false,lastRoute='';
 async function loadPreview(){
  previewRequest?.abort();previewRequest=new AbortController();const signal=previewRequest.signal;previewLoaded=false;
  document.querySelectorAll('[data-preview-kind]').forEach(tab=>tab.setAttribute('aria-pressed',String(Number(tab.dataset.previewKind)===previewKind)));
  $('#preview-list').innerHTML='<div class="skeleton" aria-hidden="true"></div>'.repeat(3);$('#preview-list').setAttribute('aria-busy','true');$('#preview-status').textContent='正在加载项目…';
  try{const data=await readCompetition(previewKind,{pageSize:6,signal});if(signal.aborted)return;
   $('#preview-list').innerHTML=data.items.slice(0,6).map(row=>projectCard(row,previewKind)).join('')||empty('暂无项目','可前往项目大厅查看其他状态的采购项目');
   $('#preview-status').textContent=data.cached?'当前展示保存数据 · 状态以官方详情为准':'';previewLoaded=true;
  }catch{if(!signal.aborted){$('#preview-list').innerHTML=empty('项目暂时无法加载','请前往项目大厅刷新查看');$('#preview-status').textContent='';}}
  finally{if(!signal.aborted)$('#preview-list').setAttribute('aria-busy','false');}
 }
 document.querySelectorAll('[data-preview-kind]').forEach(tab=>tab.addEventListener('click',()=>{if(Number(tab.dataset.previewKind)!==previewKind){previewKind=Number(tab.dataset.previewKind);loadPreview();}}));
 $('#header-search').addEventListener('submit',event=>{event.preventDefault();const keyword=String(new FormData(event.currentTarget).get('keyword')||'');window.CompetitionHall.search(keyword);if(!routeHall)location.hash='#/projects';});
 $('#copy-contact').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('hcj19972017');$('#copy-status').textContent='账号已复制';}catch{$('#copy-status').textContent='请长按或选中账号 hcj19972017 复制';}});
 function route(){
  const hall=location.hash.startsWith('#/projects'),wasHall=routeHall;routeHall=hall;
  $('#portal-home').hidden=hall;$('#portal-hall').hidden=!hall;
  document.querySelectorAll('[data-route]').forEach(a=>{if(a.dataset.route===(hall?'projects':'home'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=(hall?'项目大厅':'电子竞采')+' · 行采家';
  if(hall){previewRequest?.abort();if(!wasHall)window.CompetitionHall.activate();}else{window.CompetitionHall.deactivate();if(!previewLoaded)loadPreview();}
  const anchor=!hall&&!location.hash.startsWith('#/')?document.getElementById(location.hash.slice(1)||'portal-home'):null;
  if(anchor)requestAnimationFrame(()=>anchor.scrollIntoView({block:'start'}));else if(lastRoute!==location.hash)window.scrollTo(0,0);
  lastRoute=location.hash;
 }
 window.addEventListener('hashchange',route);route();
 setInterval(()=>{if(document.hidden||routeHall)return;document.querySelectorAll('[data-countdown]').forEach(el=>{const value=timestamp(el.dataset.countdown);el.textContent=remainingBidTime(value,el.dataset.upcoming==='true');el.classList.toggle('is-urgent',el.dataset.upcoming!=='true'&&value>Date.now()&&value-Date.now()<86400000);});},1000);
 window.addEventListener('pagehide',()=>previewRequest?.abort());
 window.addEventListener('pageshow',event=>{if(event.persisted&&!routeHall&&!previewLoaded)loadPreview();});
})();
