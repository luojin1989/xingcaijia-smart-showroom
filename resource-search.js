const resourceSearchUrl='https://www.gec123.com/resource-serve-front/resource-helper';
// These type values and the keyword/type parameters follow the official resource search page.
const resourceSearchTypes=[
 {type:'PROJECT',label:'采购案例',placeholder:'输入项目名称、采购内容等关键词',description:'查找同类采购项目，参考采购内容与成交信息。',icon:'case'},
 {type:'PURCHASER',label:'采购人',placeholder:'输入采购人名称或相关关键词',description:'查询采购单位，了解相关采购活动与项目记录。',icon:'buyer'},
 {type:'SUPPLIER',label:'供应商',placeholder:'输入供应商名称、产品或服务关键词',description:'查找供应商，了解经营范围、产品服务与业绩。',icon:'supplier'},
 {type:'AGENCY',label:'代理机构',placeholder:'输入代理机构名称或相关关键词',description:'查询采购代理机构，了解服务信息与相关案例。',icon:'agency'},
 {type:'GOODS_PRODUCT',label:'商品',placeholder:'输入商品名称、品牌或型号关键词',description:'检索商品信息，了解产品与供给资源。',icon:'goods'},
 {type:'EXPERT',label:'咨询培训',placeholder:'输入咨询培训师姓名或相关关键词',description:'查找咨询培训师，了解专业领域与服务方向。',icon:'training'}
];
const resourceSearchIcons={
 case:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
 buyer:'<path d="M4 21V7l8-4 8 4v14M2 21h20M8 9h1m6 0h1m-8 4h1m6 0h1m-5 8v-4h2v4"/>',
 supplier:'<path d="M4 10v11h16V10M2 10l3-7h14l3 7M2 10a3 3 0 0 0 5 2 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 5-2M9 21v-6h6v6"/>',
 agency:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12l9 4 9-4m-9 2v4"/>',
 goods:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7 5l9 4"/>',
 training:'<path d="M4 3h16v11H4zM1 3h22M12 14v7m-5 0 5-7 5 7M8 10l3-3 2 2 3-3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'
};
function resourceSearchIcon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${resourceSearchIcons[name]}</svg>`;}
function showResourceSearch(panel){
 panel.innerHTML=`<div class="competition resource-search-overview" id="resource-search">
  <div class="competition-hero service-banner resource-search-hero">
   <div class="resource-search-copy"><h3>资源查询服务</h3><p>汇聚采购案例、采购人、供应商、代理机构、商品及咨询培训等资源，为采购前的市场调研、供给寻源与信息分析提供参考。</p>
    <form class="resource-search-form" action="${resourceSearchUrl}" method="get" target="_blank" rel="noopener noreferrer" role="search" aria-label="采购资源查询">
     <fieldset class="resource-search-types"><legend class="resource-search-sr-only">选择资源类型</legend>${resourceSearchTypes.map((item,i)=>`<label class="resource-search-type"><input type="radio" name="type" value="${item.type}"${i===0?' checked':''}><span>${item.label}</span></label>`).join('')}</fieldset>
     <div class="resource-search-field"><label class="resource-search-sr-only" for="resource-search-keyword">资源搜索关键词</label><span class="resource-search-field-icon">${resourceSearchIcon('search')}</span><input id="resource-search-keyword" type="search" name="keyword" required placeholder="${resourceSearchTypes[0].placeholder}" autocomplete="off" aria-describedby="resource-search-hint"><button type="submit">搜索资源</button></div>
     <div class="resource-search-meta"><span id="resource-search-hint">选择资源类型，输入关键词，即可查询</span><a href="${resourceSearchUrl}" target="_blank" rel="noopener noreferrer">进入资源查询 <span aria-hidden="true">↗</span></a></div>
    </form>
   </div>
   <div class="resource-search-art" aria-hidden="true"><svg viewBox="0 0 310 250" fill="none"><circle cx="157" cy="119" r="100" fill="#e8edf3"/><path d="M62 129h185M153 40v169" stroke="#c7d0dc" stroke-dasharray="4 6"/><rect x="70" y="48" width="132" height="152" rx="12" fill="#f9fbfd" stroke="#61748a" stroke-width="2"/><path d="M92 76h55m-55 16h85M92 159h47m-47 15h30" stroke="#9cabbc" stroke-width="3" stroke-linecap="round"/><circle cx="166" cy="130" r="40" fill="#fff" stroke="#61748a" stroke-width="3"/><path d="m195 159 37 37" stroke="#61748a" stroke-width="11" stroke-linecap="round"/><path d="M150 136v-12m13 12v-23m13 23v-18m-30 25h36" stroke="#b8907d" stroke-width="4" stroke-linecap="round"/><rect x="216" y="62" width="47" height="47" rx="12" fill="#f5eee8" stroke="#dfcfc1"/><path d="m229 86 8 7 13-15" stroke="#b48f7b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="36" y="159" width="46" height="46" rx="11" fill="#fff" stroke="#d2dbe5"/><path d="M48 174h22m-22 8h17m-17 8h12" stroke="#8d9eb1" stroke-width="2.5" stroke-linecap="round"/></svg></div>
  </div>
  <section class="resource-search-content" aria-labelledby="resource-search-capabilities"><div class="resource-search-section-head"><h3 id="resource-search-capabilities">一站查询，多维参考</h3><p>从查案例到找资源，让采购准备更有依据</p></div><div class="resource-search-grid">${resourceSearchTypes.map(item=>`<article class="resource-search-card"><span class="resource-search-card-icon">${resourceSearchIcon(item.icon)}</span><div><h4>${item.label}</h4><p>${item.description}</p></div></article>`).join('')}</div></section>
 </div>`;
 const form=panel.querySelector('.resource-search-form');
 const keyword=form.elements.keyword;
 form.addEventListener('change',()=>{
  const selected=resourceSearchTypes.find(item=>item.type===form.elements.type.value);
  keyword.placeholder=selected.placeholder;
 });
 keyword.addEventListener('input',()=>keyword.setCustomValidity(''));
 form.addEventListener('submit',event=>{
  const value=keyword.value.trim();
  if(!value){event.preventDefault();keyword.setCustomValidity('请输入要查询的关键词');keyword.reportValidity();return;}
  keyword.value=value;
 });
}
