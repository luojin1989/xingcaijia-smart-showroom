(() => {
 'use strict';
 const $=selector=>document.querySelector(selector);
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const scriptBase=new URL('.',document.currentScript.src);
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const projectEndpoint='https://www.gec123.com/xcj-gateway/api/v2/xcjejc/v1/public/text/packages';
 const methodOptions=[['11','寻源快采（商品竞价）'],['6','应急快采'],['5','电子反拍'],['1','网上询价'],['2','网上询比'],['8','公开招标'],['9','邀请招标'],['3','竞争性谈判'],['4','竞争性磋商'],['7','竞争性比选'],['10','单一来源'],['42','询比采购'],['41','谈判采购'],['40','竞价采购'],['43','直接采购']];
 const priceOptions=[['1','总价'],['2','单价'],['3','折扣'],['4','折扣比率'],['5','折扣系数'],['6','费率'],['7','下浮率']];
 const categoryOptions=[['A','货物类'],['B','工程类'],['C','服务类']];
 const stateOptions=[['2','即将开始'],['1','正在进行'],['3','投标截止'],['4','已结束'],['5','已取消']];
 const states={1:['正在进行','bid-running'],2:['即将开始','bid-waiting'],3:['投标截止','bid-end'],4:['已结束','end'],5:['已取消','cancel']};
 const candidateStates={1:'候选人公示中',2:'候选人公示截止',3:'拟成交信息公示中',4:'拟成交信息公示截止'};
 const conditions={procurementType:'',priceType:'',directoryCode:'',zones:'',bidState:'',buyer:'',budgetFrom:'',budgetTo:'',order:'',bidEndTimeMin:'',bidEndTimeMax:'',publishTimeMin:'',publishTimeMax:'',titleOrEnquiryNo:''};
 const inputBindings={'xe-buyer':'buyer','xe-budget-min':'budgetFrom','xe-budget-max':'budgetTo','xe-bid-min':'bidEndTimeMin','xe-bid-max':'bidEndTimeMax','xe-publish-min':'publishTimeMin','xe-publish-max':'publishTimeMax'};
 const pageSize=12;
 let active=false,page=1,total=0,request,regionRequest,rows=[],loading=false,debounceTimer,configPromise;
 let provinces=[],districtGroups={},province={id:'130117562645086249',name:'重庆市'},selectedGroup='',lastAttemptAt=0;
 const regionCache=new Map();
 function optionButton(key,value,label){return `<button type="button" data-xe-filter="${key}" data-value="${escape(value)}" aria-pressed="${conditions[key]===value}">${escape(label)}</button>`;}
 function filterRow(label,key,options){return `<div class="xe-filter-row"><div class="xe-filter-label">${label}</div><div class="xe-filter-all">${optionButton(key,'','不限')}</div><ul class="xe-filter-options">${options.map(([value,name])=>`<li>${optionButton(key,value,name)}</li>`).join('')}</ul></div>`;}
 function regionsRow(){
  const groups=Object.entries(districtGroups).map(([name,districts])=>{
   const ids=districts.map(row=>row.id).join(',');
   return `<li><details class="xe-district-group"><summary data-xe-group="${escape(name)}" data-zones="${escape(ids)}" data-selected="${selectedGroup===name}">${escape(name)}</summary><div class="xe-district-panel">${optionButton('zones',ids,'不限')}${districts.map(row=>optionButton('zones',row.id,row.name)).join('')}</div></details></li>`;
  }).join('');
  return `<div class="xe-filter-row"><div class="xe-filter-label">地区</div><div class="xe-filter-all">${optionButton('zones','','不限')}</div><ul class="xe-filter-options xe-region-options"><li><details class="xe-district-group"><summary data-xe-province-summary data-selected="${conditions.zones===province.id}">${escape(province.name)}</summary><div class="xe-district-panel xe-province-panel">${provinces.map(row=>`<button type="button" data-xe-province="${escape(row.id)}" aria-pressed="${province.id===row.id}">${escape(row.name)}</button>`).join('')}</div></details></li>${groups}</ul></div>`;
 }
 function renderFilters(){
  $('#xe-filters').innerHTML=filterRow('采购方式','procurementType',methodOptions)+filterRow('价格类型','priceType',priceOptions)+filterRow('品目','directoryCode',categoryOptions)+regionsRow()+filterRow('状态','bidState',stateOptions);
 }
 async function initRegions(){
  if(!configPromise)configPromise=fetch(new URL('hall-regions.json',scriptBase),{signal:AbortSignal.timeout(10000)}).then(response=>{if(!response.ok)throw new Error('地区信息不可用');return response.json();}).then(config=>{provinces=config.provinces;districtGroups=config.chongqingGroups;regionCache.set(province.id,districtGroups);renderFilters();}).catch(()=>{configPromise=null;});
  return configPromise;
 }
 async function loadProvince(next){
  regionRequest?.abort();regionRequest=new AbortController();const signal=regionRequest.signal;
  province=next;selectedGroup='';conditions.zones=next.id;
  districtGroups=regionCache.get(next.id)||{};renderFilters();apply();
  if(regionCache.has(next.id))return;
  const url=new URL(local?'/api/competition/districts':'https://www.gec123.com/djc-gateway/stddata/districts',location.href);
  url.searchParams.set('q',next.id);url.searchParams.set('l','5');
  try{
   const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(10000)])});if(!response.ok)throw new Error('地区信息不可用');
   const data=await response.json();if(signal.aborted||province.id!==next.id)return;
   const groups={};
   if(data.type===2){for(const district of data.children||[])(groups[district.flag||data.name]??=[]).push(district);}
   else{for(const city of data.children||[])if(city.children?.length)groups[city.name]=city.children;}
   regionCache.set(next.id,groups);districtGroups=groups;renderFilters();
  }catch{if(!signal.aborted)$('#xe-load-status').textContent='部分地区信息加载失败，可选择省市继续查询。';}
 }
 function closeMenus(except){document.querySelectorAll('.xe-district-group[open]').forEach(menu=>{if(menu!==except)menu.open=false;});}
 function countdown(row){
  const now=Date.now(),online=Number(row.participationType)===0,direct=[10,43].includes(Number(row.procurementType));
  let title='',end=NaN,action='',showBid=false,extra='';
  if(Number(row.enquiryState)===2){title=online?'距离网上投标（报价）开始':'距离网上报名开始';end=Number(row.enqStartTime);}
  if(Number(row.enquiryState)===1){
   if(now<Number(row.enqEndTime)){
    title=direct?'距离公示结束':online?'距离网上投标（报价）结束':'距离网上报名结束';end=Number(row.enqEndTime);
    action=online?'参与投标（报价）':'参与报名';showBid=!direct;
   }else if(Number(row.openEvaluateType)===2){
    action='参与竞拍';showBid=true;
    if(now<Number(row.biddingStartTime)){title='距离在线竞拍开始';end=Number(row.biddingStartTime);}
    else if(now<Number(row.biddingEndTime)){title='距离在线竞拍结束';end=Number(row.biddingEndTime);}
    else extra='竞拍延时中';
   }else if(Number(row.openEvaluateType)===1){
    if(now<Number(row.offLineDeliverStartTime)){title='距离线下递交文件开始';end=Number(row.offLineDeliverStartTime);}
    else if(now<Number(row.offLineDeliverEndTime)){title='距离线下递交文件结束';end=Number(row.offLineDeliverEndTime);}
   }
  }
  return {title,end,action,showBid,extra};
 }
 function countdownDigits(end){
  if(!Number.isFinite(end)||end<=Date.now())return '';
  let seconds=Math.max(0,Math.floor((end-Date.now())/1000));const days=Math.floor(seconds/86400);seconds%=86400;
  const units=[[days,'天'],[Math.floor(seconds/3600),'时'],[Math.floor(seconds%3600/60),'分'],[seconds%60,'秒']];
  let started=false;
  return units.map(([value,unit],index)=>{if(index===0&&!value)return '';if(value||started)started=true;else if(index!==3)return '';const label=index===0?String(value):String(value).padStart(2,'0');return `<span class="countdown"><i>${label.split('').join('</i><i>')}</i></span>${unit} `;}).join('');
 }
 function amount(value){return Number(value).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});}
 function card(row){
  const state=Number(row.enquiryState),model=countdown(row),direct=[10,43].includes(Number(row.procurementType));
  const [label,className]=states[state]||['',''];const stateLabel=direct&&[3,4].includes(state)?'公示结束':label;
  const href='https://www.gec123.com/xe/notice/view-notice?noticeId='+encodeURIComponent(row.noticeId);
  const method=row.purchaseWayName||methodOptions.find(([id])=>id===String(row.procurementType))?.[1]||'';
  let stateContent='';
  if(state===3)stateContent=`<div class="faild-or-wait">${escape(candidateStates[row.candidatePublicState]||(Number(row.enqState)===2?'未开标':'等待评审完成'))}</div>`;
  if(state===4){
   if(row.result!=null&&Number(row.result)===0)stateContent='<div class="faild-or-wait">废标（终止）</div>';
   else if(Number(row.hiddenResult)===1)stateContent='<div class="faild-or-wait">中标（成交）</div>';
   else if(row.bidWinnerDesc)stateContent=`<div class="result-bingo"><div>中标（成交）供应商:</div><div title="${escape(row.bidWinnerDesc)}">${escape(row.bidWinnerDesc)}</div></div>`;
  }
  if(state===5)stateContent='<div class="faild-or-wait">该项目已取消</div>';
  if(model.extra)stateContent=`<div class="faild-or-wait">${model.extra}</div>`;
  const hasLimit=row.totalLimit!==null&&row.totalLimit!==undefined&&Number.isFinite(Number(row.totalLimit))&&Number(row.totalLimit)!==0;
  return `<article class="enquiry-item"><a class="xe-card-main" href="${href}" target="_blank" rel="noopener" aria-label="查看项目：${escape(row.noticeName)}"><div class="content-wrap"><div class="buyer"><div class="buyerName" title="${escape(row.stockOrgName)}">${escape(row.stockOrgName)}</div></div><p class="title" title="${escape(row.noticeName)}">${escape(row.noticeName)}</p><div class="tags">${row.belongAreaName?`<i class="district" title="${escape(row.belongAreaName)}">${escape(row.belongAreaName)}</i>`:''}${Number(row.packageCount)>1?`<i class="package-no">包${escape(row.packageNo)}</i>`:''}${row.byNoticeId&&state!==5?'<i class="change">有变更</i>':''}</div><div class="enquiryWay">${method?`<i class="purchase" title="${escape(method)}">${escape(method)}</i>`:''}${row.proFieldId?`<i class="profield" title="${escape(row.proFieldName)}">${escape(row.proFieldName)}</i>`:''}</div><div>${row.goodsDirectory?`<i class="directory" title="${escape(row.goodsDirectory)}">${escape(row.goodsDirectory)}</i>`:''}</div>${hasLimit?`<div class="budget"><div class="price"><span class="currency">${amount(row.totalLimit)}</span><span class="unit">${escape(row.chargeUnit)}</span></div><div class="disc">${Number(row.priceLimitType)===0?'最高限价':'最低限价'}</div></div>`:''}</div><div class="state-wrap"><label>${model.title||'&nbsp;'}</label><i class="state-tag ${className}">${stateLabel}</i><div class="countdown-wrap" ${Number.isFinite(model.end)?`data-xe-countdown="${model.end}"`:''}>${countdownDigits(model.end)}</div>${stateContent}</div></a><div class="participation">${row.quoteCount&&state!==2?`<span>参与供应商: <span class="count">${escape(row.quoteCount)}</span> 家</span>`:''}${model.showBid?`<a class="btn-bid" href="${href}" target="_blank" rel="noopener">${model.action}</a>`:state!==1&&row.publishTime?`<span class="datetime">发布于: <span>${escape(projectPublishLabel(Number(row.publishTime)))}</span></span>`:''}</div></article>`;
 }
 function renderPagination(){
  if(total<=pageSize){$('#xe-pagination').replaceChildren();return;}
  const pages=Math.ceil(total/pageSize),first=Math.floor((page-1)/5)*5+1,last=Math.min(pages,first+4);
  const button=(target,label,disabled=false,current=false)=>`<button type="button" data-xe-page="${target}" ${disabled?'disabled':''} ${current?'aria-current="page"':''}>${label}</button>`;
  let buttons=button(1,'首页',page===1)+button(page-1,'上一页',page===1);
  if(first>1)buttons+=button(first-1,'…');
  for(let i=first;i<=last;i++)buttons+=button(i,String(i),false,i===page);
  if(last<pages)buttons+=button(last+1,'…');
  buttons+=button(page+1,'下一页',page===pages)+button(pages,'末页',page===pages);
  $('#xe-pagination').innerHTML=`<div class="xe-page-info">共 <strong>${total}</strong> 条 [每页 <span>12</span> 条]</div>${pages>5?`<form class="xe-page-jump" id="xe-page-jump"><span>共 ${pages} 页 去第</span><input name="page" type="number" min="1" max="${pages}" aria-label="跳转页码" required><span>页</span><button type="submit">跳转</button></form>`:''}<div class="xe-page-buttons">${buttons}</div>`;
 }
 function query(){
  const params=new URLSearchParams({__platDomain__:'www.gec123.com',pageNum:String(page),pageSize:String(pageSize)});
  for(const [key,value] of Object.entries(conditions)){
   if(value==='')continue;
   params.set(key,key.endsWith('TimeMin')||key.endsWith('TimeMax')?String(Date.parse(value+(key.endsWith('Max')?'T23:59:59.999+08:00':'T00:00:00+08:00'))):value);
  }
  return params;
 }
 function validate(){
  let message='';
  for(const key of ['budgetFrom','budgetTo'])if(conditions[key]!==''&&(!Number.isFinite(Number(conditions[key]))||Number(conditions[key])<0||Number(conditions[key])>99999999999))message='限价请输入 0 至 99999999999 之间的数值。';
  if(conditions.budgetFrom!==''&&conditions.budgetTo!==''&&Number(conditions.budgetFrom)>Number(conditions.budgetTo))message='限价最大值不能小于最小值。';
  for(const prefix of ['bidEndTime','publishTime'])if(conditions[prefix+'Min']&&conditions[prefix+'Max']&&conditions[prefix+'Min']>conditions[prefix+'Max'])message='结束日期不能早于开始日期。';
  $('#xe-validation').hidden=!message;$('#xe-validation').textContent=message;return !message;
 }
 async function load(silent=false){
  if(!active||!validate())return;
  request?.abort();request=new AbortController();const signal=request.signal;loading=true;lastAttemptAt=Date.now();
  $('#xe-projects').setAttribute('aria-busy','true');$('#xe-load-status').textContent='正在加载项目';
  if(!silent){$('#xe-projects').innerHTML='<div class="skeleton" aria-hidden="true"></div>'.repeat(12);$('#xe-pagination').replaceChildren();$('#xe-total').textContent='—';}
  const url=(local?'/api/competition/projects':projectEndpoint)+'?'+query();
  try{
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)])});if(!response.ok)throw new Error('项目请求失败');
   const data=await response.json();const items=Array.isArray(data)?data:data.items;const count=Array.isArray(data)?response.headers.get('X-Total-Count'):data.total;
   if(!Array.isArray(items)||count===null||!Number.isFinite(Number(count)))throw new Error('项目数据格式异常');
   if(signal.aborted||!active)return;
   rows=items;total=Number(count);
   const maxPage=Math.max(1,Math.ceil(total/pageSize));if(page>maxPage){page=maxPage;return load();}
   $('#xe-total').textContent=String(total);$('#xe-projects').innerHTML=rows.map(card).join('')||'<div class="xe-empty">暂时还没有您想要查看的竞采公告，过一会再来看看吧！</div>';
   $('#xe-load-status').textContent=`共 ${total} 个项目，当前第 ${page} 页`;renderPagination();
  }catch(error){if(!signal.aborted){$('#xe-projects').innerHTML='<div class="xe-empty">项目暂时无法加载，请稍后重试。<button type="button" data-xe-retry>重新加载</button></div>';$('#xe-pagination').replaceChildren();$('#xe-total').textContent='—';$('#xe-load-status').textContent='项目加载失败';}}
  finally{if(!signal.aborted){loading=false;$('#xe-projects').setAttribute('aria-busy','false');}}
 }
 function apply(){clearTimeout(debounceTimer);page=1;if(active)load();}
 function syncDatePlaceholder(){document.querySelectorAll('.xe-date-input').forEach(label=>label.classList.toggle('has-value',Boolean(label.querySelector('input').value)));}
 renderFilters();initRegions();syncDatePlaceholder();
 $('#xe-filter-toggle').addEventListener('click',event=>{
  const toggle=event.currentTarget;
  const expand=toggle.getAttribute('aria-expanded')!=='true';
  toggle.setAttribute('aria-expanded',String(expand));
  if(!expand)closeMenus();
 });
 $('#xe-filters').addEventListener('click',event=>{
  const provinceButton=event.target.closest('[data-xe-province]');if(provinceButton){const next=provinces.find(row=>row.id===provinceButton.dataset.xeProvince);if(next)loadProvince(next);closeMenus();return;}
  const summary=event.target.closest('summary');if(summary){const menu=summary.closest('details');closeMenus(menu);if(summary.hasAttribute('data-xe-province-summary')){conditions.zones=province.id;selectedGroup='';}else{conditions.zones=summary.dataset.zones;selectedGroup=summary.dataset.xeGroup;}$('#xe-filters').querySelectorAll('[data-xe-filter="zones"]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.value===conditions.zones)));$('#xe-filters').querySelectorAll('summary').forEach(item=>item.setAttribute('data-selected',String(item.hasAttribute('data-xe-province-summary')?conditions.zones===province.id:item.dataset.xeGroup===selectedGroup)));apply();return;}
  const button=event.target.closest('[data-xe-filter]');if(!button)return;
  const {xeFilter:key,value}=button.dataset;if(conditions[key]===value)return;
  conditions[key]=value;
  if(key==='zones'){selectedGroup=Object.entries(districtGroups).find(([,group])=>group.some(row=>row.id===value)||group.map(row=>row.id).join(',')===value)?.[0]||'';}
  if(key==='priceType')$('#xe-limit-unit').textContent=value==='3'?'折':['4','6','7'].includes(value)?'%':value==='5'||!value?'':'元';
  renderFilters();closeMenus();apply();
 });
 document.addEventListener('click',event=>{if(!event.target.closest('.xe-district-group'))closeMenus();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenus();});
 Object.entries(inputBindings).forEach(([id,key])=>$('#'+id).addEventListener('input',event=>{conditions[key]=event.target.value.trim();syncDatePlaceholder();clearTimeout(debounceTimer);if(!validate()){request?.abort();loading=false;$('#xe-projects').setAttribute('aria-busy','false');return;}debounceTimer=setTimeout(apply,500);}));
 document.querySelectorAll('[data-xe-sort]').forEach(button=>button.addEventListener('click',()=>{
  const sort=button.dataset.xeSort;
  conditions.order=!sort?'':conditions.order===sort?'-'+sort:sort;
  document.querySelectorAll('[data-xe-sort]').forEach(item=>{const selected=!item.dataset.xeSort?!conditions.order:conditions.order.replace('-','')===item.dataset.xeSort;item.setAttribute('aria-pressed',String(selected));const arrow=item.querySelector('.xe-sort-arrow');if(arrow)arrow.textContent=selected&&conditions.order.startsWith('-')?'↓':'↑';});
  apply();
 }));
 $('#xe-projects').addEventListener('click',event=>{if(event.target.closest('[data-xe-retry]'))load();});
 $('#xe-pagination').addEventListener('click',event=>{const button=event.target.closest('[data-xe-page]');if(!button||button.disabled)return;page=Number(button.dataset.xePage);load();$('#enquiries').scrollIntoView({block:'start',behavior:'instant'});});
 $('#xe-pagination').addEventListener('submit',event=>{if(event.target.id!=='xe-page-jump')return;event.preventDefault();const target=Number(new FormData(event.target).get('page'));if(!Number.isInteger(target)||target<1||target>Math.ceil(total/pageSize))return;page=target;load();$('#enquiries').scrollIntoView({block:'start',behavior:'instant'});});
 $('#xe-keyword').addEventListener('click',event=>{if(event.target.closest('button')){conditions.titleOrEnquiryNo='';$('#header-search input').value='';$('#xe-keyword').hidden=true;apply();}});
 const timer=setInterval(()=>{
  if(!active||document.hidden)return;
  document.querySelectorAll('[data-xe-countdown]').forEach(element=>{const html=countdownDigits(Number(element.dataset.xeCountdown));if(element.innerHTML!==html)element.innerHTML=html;});
  if(!loading&&Date.now()-lastAttemptAt>=60000)load(true);
 },1000);
 window.CompetitionHall={
  activate(){active=true;initRegions();load();},
  deactivate(){active=false;request?.abort();regionRequest?.abort();loading=false;clearTimeout(debounceTimer);closeMenus();},
  search(keyword){conditions.titleOrEnquiryNo=keyword.trim();$('#xe-keyword').hidden=!keyword.trim();$('#xe-keyword').innerHTML=keyword.trim()?`搜索：${escape(keyword.trim())}<button type="button" aria-label="清除项目关键词">清除 ×</button>`:'';page=1;if(active)load();}
 };
 window.addEventListener('pagehide',()=>{request?.abort();regionRequest?.abort();clearTimeout(debounceTimer);});
 window.addEventListener('pageshow',event=>{if(event.persisted&&active){loading=false;load();}});
})();
