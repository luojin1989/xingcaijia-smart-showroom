
document.addEventListener('DOMContentLoaded',function(){
  const mobileLayout=window.matchMedia('(max-width: 767px), (max-width: 1023px) and (pointer: coarse)');
  const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>Number(n).toLocaleString('zh-CN');
  const MARKET='1528707582670311435';
  const PLAT='zc-mall.gec123.com';
  const MALL='https://zc-mall.gec123.com/';
  const IMG_BASE='https://www.gec123.com/';

  /* 官方域名部署优先使用同源网关，静态展厅直接访问官方业务域名。 */
  const GW='/xcj-gateway/api/v2/';
  const officialHosts=['https://www.gec123.com','https://gec123.com'];
  const BASES=/(^|\.)gec123\.com$/i.test(location.hostname)
    ? [...new Set([location.origin,...officialHosts])]
    : officialHosts;
  function gwPath(p,extra){return p+'?marketId='+MARKET+'&__platDomain__='+PLAT+(extra||'');}
  async function gwFetch(p,extra){
    const path=GW+gwPath(p,extra);
    for(const base of BASES){
      try{
        const r=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(3000),headers:{'Accept':'application/json'}});
        if(!r.ok) continue;
        const txt=await r.text();
        if(!txt||txt.charAt(0)==='<') continue;      // 网关不可达时前端外壳返回 HTML，跳过
        return JSON.parse(txt);
      }catch(e){/* 跨域/网络失败，换下一个域名 */}
    }
    return null;
  }

  /* ===== 数字滚动动画（逐元素进入视口触发） ===== */
  function runNum(el){
    if(el.dataset.done)return;
    el.dataset.done='1';
    const target=parseFloat(el.dataset.target),dur=1400,start=performance.now();
    function frame(now){
      const p=Math.min((now-start)/dur,1),ease=1-Math.pow(1-p,3);
      el.textContent=fmt(Math.round(target*ease));
      if(p<1)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const numObserver=new IntersectionObserver(es=>{
    es.forEach(e=>{
      if(!e.isIntersecting)return;
      runNum(e.target);
      numObserver.unobserve(e.target);
    });
  },{threshold:.5});
  document.querySelectorAll('.num').forEach(el=>numObserver.observe(el));
  setTimeout(()=>document.querySelectorAll('.num').forEach(runNum),1600);  // 整页截图/打印兜底

  /* ===== 实时成交动态（滚动效果与改版前一致：5 行 · 交错淡出 · 3.2s 轮换） ===== */
  const feedEl=document.getElementById('feed');
  const srcBox=document.getElementById('dealSrc'),srcTxt=document.getElementById('dealSrcTxt');
  let deals=[];

  function timeText(ts){
    if(!ts) return '';
    const d=new Date(ts),now=Date.now(),diff=Math.max(0,now-ts);
    if(diff<60e3) return '刚刚';
    if(diff<3600e3) return Math.floor(diff/60e3)+'分钟前';
    if(diff<86400e3) return Math.floor(diff/3600e3)+'小时前';
    const p=n=>String(n).padStart(2,'0');
    return (d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }
  function renderFeed(){
    const rows=deals.slice(0,mobileLayout.matches?3:5);
    feedEl.innerHTML=rows.map((f,i)=>`<div class="feed-item" style="opacity:${1-i*.14}">
      <span class="feed-dot"></span>
      <span class="feed-unit" title="${f.o}">${f.o}</span>
      <span class="op" title="成交供应商：${f.p}">向 ${f.p} 下单成交</span>
      <span class="feed-time">${timeText(f.t)}</span>
    </div>`).join('');
  }
  function setDeals(list,isLive){
    if(!list||!list.length) return false;
    deals=list.slice().sort((a,b)=>b.t-a.t);
    renderFeed();
    srcBox.classList.toggle('live',!!isLive);
    srcTxt.textContent=isLive?'历史快照':'近期成交';
    return true;
  }
  async function loadDeals(){
    const raw=await gwFetch('xcjmalltrade/v1/public/index/deals');
    if(Array.isArray(raw)){
      const list=raw.filter(x=>x&&x.stockOrgName&&x.providerOrgName).map(x=>({o:escapeText(x.stockOrgName),p:escapeText(x.providerOrgName),t:Number(x.dealTime)||0}));
      if(setDeals(list,true)) return;
    }
    srcTxt.textContent=deals.length?'暂时无法更新':'暂时无法读取成交动态';
    srcBox.classList.remove('live');
  }
  srcTxt.textContent='正在读取成交动态';
  loadDeals();
  setInterval(loadDeals,60000);        // 每分钟刷新一次
  setInterval(()=>{ if(deals.length>5){deals.push(deals.shift());renderFeed();} },3200);

  /* ===== 热销目录与商品（按板块展示 · 商品图 + 商品信息 · 点击进商品详情） ===== */
  const tabsEl=document.getElementById('hotTabs');
  const groupsEl=document.getElementById('hotGroups');
  const srcHot=document.createElement('span');
  const srcHotTxt=document.createElement('em');
  srcHotTxt.style.fontStyle='normal';
  srcHot.className='src';
  srcHot.appendChild(document.createElement('i'));
  srcHot.appendChild(srcHotTxt);
  let groups=[],curTab='全部',keyword='';

  function priceText(p){
    const n=Number(p)||0;
    return '¥'+ (n>=1000 ? n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',') : n.toFixed(2));
  }
  function goodCard(it,groupName){
    const href=MALL+'goods-detail?g='+encodeURIComponent(it.id);
    const img=it.img?IMG_BASE+it.img:'';
    return `<a class="gcard" href="${href}" target="_blank" rel="noopener" title="${it.n}">
      <div class="gthumb">
        ${img?`<img src="${img}" alt="${it.n}" loading="lazy" onerror="this.closest('.gthumb').classList.add('noimg')">`:''}
        <svg class="gph" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>
      </div>
      <div class="gbody">
        <div class="gname">${it.n}</div>
        ${it.c?`<span class="gcat" title="${it.c}">${it.c}</span>`:''}
        <div class="gfoot">
          <span class="gprice">${priceText(it.pr)}<small>/${it.u||'件'}</small></span>
          <span class="gsold">近期成交 ${fmt(it.s||0)}</span>
        </div>
      </div>
    </a>`;
  }
  function renderGoods(){
    const list=groups.filter(g=>curTab==='全部'||g.g===curTab).map(g=>({...g,items:g.items.filter(it=>!keyword||(it.n+' '+it.c).toLowerCase().includes(keyword.toLowerCase()))})).filter(g=>g.items.length);
    groupsEl.innerHTML=list.map(g=>`
      <div class="hot-group" data-group="${g.g}">
        <div class="hg-head"><h3>${g.g}</h3><span>${mobileLayout.matches?`展示 ${Math.min(g.items.length,4)} 款`:`热销 ${g.items.length} 款 · 点击卡片查看商品详情`}</span></div>
        <div class="hot-grid">${(mobileLayout.matches?g.items.slice(0,4):g.items).map(it=>goodCard(it,g.g)).join('')}</div>
      </div>`).join('')||'<div class="empty-state"><h3>未找到相关商品</h3><p>请更换关键词，或清空搜索查看全部商品。</p><button type="button" class="reset-search">查看全部商品</button></div>';
    const reset=groupsEl.querySelector('.reset-search');if(reset)reset.onclick=()=>{keyword='';curTab='全部';document.getElementById('product-search').value='';renderTabs();renderGoods();};
  }
  function renderTabs(){
    const names=groups.map(g=>g.g);
    tabsEl.innerHTML=['全部'].concat(names).map(n=>`<button type="button" class="hot-chip${n===curTab?' on':''}" data-tab="${n}" aria-pressed="${n===curTab}">${n}</button>`).join('');
    tabsEl.querySelectorAll('.hot-chip').forEach(c=>{
      c.addEventListener('click',()=>{
        curTab=c.dataset.tab;
        tabsEl.querySelectorAll('.hot-chip').forEach(x=>{x.classList.toggle('on',x===c);x.setAttribute('aria-pressed',String(x===c));});
        renderGoods();
      });
    });
  }
  async function loadGoods(){
    const raw=await gwFetch('xcjmallbase/v1/public/search-goods','&pageSize=8');
    let list=null;
    if(raw&&Array.isArray(raw.groupList)&&raw.groupList.length){
      list=raw.groupList.map(g=>({
        g:escapeText(g.groupName||'精选商品'),
        items:(g.goodsList||[]).map(it=>({
          id:it.productId||it.id,n:escapeText(it.name||''),c:escapeText(it.stock||''),
          pr:it.price||0,u:escapeText(it.units||''),img:String(it.imagePath||'').replace(/[^a-zA-Z0-9/_.-]/g,''),s:it.commerceNum||0
        }))
      })).filter(g=>g.items.length);
    }
    if(!list||!list.length){
      srcHotTxt.textContent=raw?'暂无商品':'暂时无法读取商品'; srcHot.classList.remove('live');
      tabsEl.replaceChildren(); groupsEl.innerHTML='<div class="empty-state"><a href="https://zc-mall.gec123.com/" target="_blank" rel="noopener noreferrer">前往官方商城查看商品 ↗</a></div>'; return;
    }
    else { srcHotTxt.textContent='历史快照'; srcHot.classList.add('live'); }

    groups=list; curTab='全部'; renderTabs(); renderGoods();
  }
  srcHotTxt.textContent='正在读取商品';loadGoods();
  mobileLayout.addEventListener('change',()=>{renderGoods();renderFeed();});

  /* ===== 供应商卡片 ===== */
  const suppliers=[
    {n:"晨光文具",c:"办公文具 · 全品类",s:"4.9",f:"99.6%",y:"5年",g:"优",cl:"#f43f5e",t:"晨"},
    {n:"得力集团",c:"办公设备 · 数码",s:"4.8",f:"99.2%",y:"4年",g:"优",cl:"#2563eb",t:"得"},
    {n:"联想商用",c:"数码设备 · 整机",s:"4.9",f:"99.8%",y:"6年",g:"优",cl:"#7c3aed",t:"联"},
    {n:"震旦家具",c:"办公家具 · 定制",s:"4.7",f:"98.9%",y:"3年",g:"优",cl:"#f59e0b",t:"震"},
    {n:"3M中国",c:"安防劳保 · 防护",s:"4.8",f:"99.5%",y:"5年",g:"优",cl:"#10b981",t:"3M"},
    {n:"本地优选供应链",c:"综合品类 · 直供",s:"4.9",f:"99.7%",y:"2年",g:"优",cl:"#0891b2",t:"本"}
  ];
  document.getElementById('supplierGrid').innerHTML=suppliers.map(v=>`
    <div class="supplier-card">
      <div class="supplier-top">
        <span class="supplier-logo" style="background:${v.cl}">${v.t}</span>
        <span class="supplier-info"><b class="supplier-name">${v.n}</b><span class="supplier-cat">${v.c}</span></span>
        <span class="supplier-score"><b>${v.s}</b><span>综合评分</span></span>
      </div>
      <div class="supplier-metrics">
        <div><b>${v.f}</b><span>履约率</span></div>
        <div><b>${v.y}</b><span>合作年限</span></div>
        <div><b>${v.g}</b><span>考核等级</span></div>
      </div>
    </div>`).join('');

  /* ===== 行业用户 ===== */
  const industries=[
    {n:"教育行业",u:3200,o:28000,svg:'<path d="M22 10L12 5 2 10l10 5 10-5zM6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>'},
    {n:"卫生行业",u:850,o:12000,svg:'<path d="M12 2v20M2 12h20"/>'},
    {n:"公检司法",u:620,o:8500,svg:'<path d="M12 3v18M5 7l7-4 7 4M5 7v6c0 4 3 7 7 8 4-1 7-4 7-8V7"/>'},
    {n:"民政",u:480,o:5200,svg:'<path d="M12 21s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 11c0 5.5-8 10-8 10z"/>'},
    {n:"住建",u:560,o:6800,svg:'<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>'},
    {n:"乡镇街道",u:720,o:9600,svg:'<path d="M4 21V10l8-6 8 6v11M4 21h16M9 21v-5h6v5"/>'},
    {n:"文化行业",u:560,o:6400,svg:'<path d="M4 19.5V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-1.5z"/><path d="M8 7h7M8 11h7M8 15h4"/>'},
    {n:"其它行业",u:3100,o:14320,svg:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 6 0 0 1 12 0v2M17 11a4 4 0 0 0 0-8M19 21v-2a6 6 0 0 0-3-5.2"/>'}
  ];
  document.getElementById('industryGrid').innerHTML=industries.map(b=>`
    <div class="ind-card">
      <div class="ind-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${b.svg}</svg></div>
      <div class="ind-name">${b.n}</div>
      <div class="ind-metrics">
        <div><b><span class="num" data-target="${b.u}">0</span><small> 家</small></b><span>平台用户数</span></div>
        <div><b><span class="num" data-target="${b.o}">0</span><small> 单</small></b><span>累计采购订单</span></div>
      </div>
    </div>`).join('');
  document.querySelectorAll('#industryGrid .num').forEach(el=>numObserver.observe(el));

  /* 热销商品数据源标记（挂在区块标题右侧） */
  const hotH2=document.querySelector('#hot .sec-head h2');
  if(hotH2) hotH2.appendChild(srcHot);


document.querySelector('.portal-search').addEventListener('submit',e=>{e.preventDefault();keyword=document.getElementById('product-search').value.trim();curTab='全部';renderTabs();renderGoods();document.getElementById('hot').scrollIntoView({behavior:'smooth'});});
const dialog=document.getElementById('manual-dialog');
document.querySelectorAll('[data-manual]').forEach(button=>button.addEventListener('click',()=>{document.getElementById('manual-title').textContent=button.dataset.manual+'操作手册';document.getElementById('manual-description').textContent=button.dataset.manual+'版手册暂不可下载。';dialog.showModal();}));
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});

});
