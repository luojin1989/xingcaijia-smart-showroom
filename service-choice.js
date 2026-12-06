function showServiceChoice(panel) {
 const methods=['择优选定','随机抽取','择优 + 随机','报名 + 择优','随机 + 审查','择优 + 区间竞价','区间竞价'];
 panel.innerHTML=`<div class="competition" id="service-choice">
 <div class="competition-hero service-banner choice-hero"><div><h3>服务智选</h3>
 <p>面向政企单位，提供服务机构选取全流程电子化服务。</p>
 <div class="service-banner-methods">${methods.map(method=>`<span>${method}</span>`).join('')}</div>
 <div class="actions service-banner-actions">
 <a class="button" href="service-choice/" target="_blank" rel="noopener">前往服务智选专区</a>
 <a class="button secondary" href="https://www.gec123.com/xcj-integrity-resource/front/resource-solicit/notice/view/2110650120740040706" target="_blank" rel="noopener">机构入驻</a>
 </div></div><img src="assets/service-choice.svg" alt="" width="560" height="470"></div>
 <section class="competition-section"><div class="mall-subhead"><h3 class="service-section-title">最新发布的项目</h3></div><div class="competition-grid" data-choice="0" aria-busy="true">正在加载…</div></section>
 <section class="competition-section"><div class="mall-subhead"><h3 class="service-section-title">最新成交结果</h3></div><div class="competition-feed-window"><ul class="competition-feed" data-choice="2" aria-busy="true"><li>正在加载…</li></ul></div></section></div>`;
 const view=panel.querySelector('#service-choice');
 const modeNames={2:methods[3],3:methods[4],4:methods[6],5:methods[2],6:methods[5]};
 const noticeLink=id=>'https://www.gec123.com/xcj-org-draw/front/notice-detail?noticeId='+encodeURIComponent(id);
 const time=item=>competitionTime(item.publishTime==null?NaN:Number(item.publishTime));
 const current=()=>view.isConnected&&panel.querySelector('#service-choice')===view;
 const feed=view.querySelector('[data-choice="2"]');
 feed.addEventListener('animationend',event=>{
  if(event.animationName!=='competition-feed-up'||!feed.classList.contains('is-scrolling'))return;
  feed.append(feed.firstElementChild);
  feed.classList.remove('is-scrolling');
 });
 const rotationTimer=setInterval(()=>{
  if(!current()){clearInterval(rotationTimer);return;}
  if(!document.hidden&&!reducedMotion.matches&&!feed.parentElement.matches(':hover, :focus-within')&&feed.children.length>3)feed.classList.add('is-scrolling');
 },3400);
 const loading=new Set();
 async function load(type) {
  if(!current()||loading.has(type))return;
  loading.add(type);
  const target=view.querySelector('[data-choice="'+type+'"]');
  target.innerHTML=type==='2'?'<li>正在加载…</li>':'正在加载…';
  target.setAttribute('aria-busy','true');
  try {
   const limit=type==='2'?12:6;
   const params=new URLSearchParams({noticeType:type,pageNum:'1',pageSize:String(limit),viewPlatCodes:'XCJ',__platDomain__:'www.gec123.com',sortField:'publishTime',order:'-'});
   let items;
   for(let attempt=0;attempt<2;attempt++){
    if(!current())return;
    try{
     const response=await fetch(serviceChoiceApiUrl('/notices?'+params),{signal:AbortSignal.timeout(10000),cache:'no-store'});
     if(!response.ok){
      const error=new Error('公告请求失败');
      error.retryable=response.status===408||response.status===429||response.status>=500;
      throw error;
     }
     items=await response.json();
     if(!Array.isArray(items))throw new Error('公告格式异常');
     break;
    }catch(error){
     const transient=error.retryable||['TypeError','TimeoutError','NetworkError'].includes(error.name);
     if(attempt===1||!transient||!current())throw error;
     await new Promise(resolve=>setTimeout(resolve,400));
    }
   }
   if(!current())return;
   if(type==='2')feed.classList.remove('is-scrolling');
   target.innerHTML=items.slice().sort((a,b)=>Number(b.publishTime)-Number(a.publishTime)).slice(0,limit).map(item=>{
    const url=noticeLink(item.id);
    const title=escapeGoods(item.title);
    const org=escapeGoods(item.reqOrgName||'采购单位未公布');
    if(type==='2')return `<li><strong title="${title}"><a href="${url}" target="_blank" rel="noopener">${title}</a></strong><span title="${org}">${org}</span><time>${time(item)}</time></li>`;
    const mode=escapeGoods(modeNames[item.selectMode]||'');
    const category=escapeGoods(item.categoryName||'品目未公布');
    return `<a class="competition-card" href="${url}" target="_blank" rel="noopener"><h4 title="${title}">${title}</h4><p class="choice-org" title="${org}">${org}</p><div class="choice-card-meta"><span class="competition-directory" title="${category}">${category}</span>${mode?`<span class="competition-method">${mode}</span>`:''}</div><footer class="competition-meta"><time>${time(item)}</time></footer></a>`;
   }).join('')||(type==='2'?'<li>暂无成交结果</li>':'暂无最新项目');
  }catch{
   if(current()){
    const retry=`<button type="button" class="button secondary" data-choice-retry="${type}">重新加载</button>`;
    target.innerHTML=type==='2'?`<li class="choice-load-error" role="status">成交结果暂时无法加载 ${retry}</li>`:`<div class="choice-load-error" role="status">项目暂时无法加载 ${retry}</div>`;
   }
  }
  finally{loading.delete(type);if(current())target.setAttribute('aria-busy','false');}
 }
 view.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-choice-retry]');
  if(button&&['0','2'].includes(button.dataset.choiceRetry))return load(button.dataset.choiceRetry);
 });
 return Promise.all([load('0'),load('2')]);
}
