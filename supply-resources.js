/* Quality supply showcase. Scoped to #supply so other showroom modules stay independent. */
(() => {
  'use strict';
  const root = document.querySelector('#supply');
  const data = window.supplyResourcesData;
  if (!root || !data) return;
  const library = 'https://www.gec123.com/resource-serve-front/resource-helper';
  const icons = {
    supplier: '<path d="M4 12h24v16H4zM3 12l4-8h18l4 8M11 28V18h10v10M4 12c0 5 6 5 6 0 0 5 6 5 6 0 0 5 6 5 6 0 0 5 6 5 6 0"/>',
    agency: '<path d="M4 8h24v20H4zM11 8V4h10v4M4 16h24M13 14h6v5h-6z"/>',
    finance: '<path d="m3 10 13-7 13 7H3zM6 13v11m7-11v11m7-11v11m7-11v11M3 28h26M2 24h28"/>',
    trainer: '<path d="M4 3h24v19H16M8 8h15M17 13h6M17 17h6"/><circle cx="8" cy="19" r="4"/><path d="M2 29v-2a6 6 0 0 1 12 0v2M23 22v7"/>',
    search: '<circle cx="14" cy="14" r="9"/><path d="m21 21 7 7"/>',
    arrow: '<path d="M6 16h20m-7-7 7 7-7 7"/>',
  };
  const svg = name => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const types = {
    supplier: {name:'供应商', short:'商品供给 · 场景方案', title:'让优质供给，\n与采购需求相遇', desc:'从日常商品到专业方案，发现适合的供应商，让每一次采购都有可靠的合作选择。', directions:['商品供应','专业解决方案','企业能力展示'], cats:['全部','商品类供应商','方案类供应商'], official:'SUPPLIER'},
    agency: {name:'代理机构', short:'采购组织 · 专业代理', title:'专业的事，\n交给专业伙伴', desc:'了解机构服务方向与项目经验，为采购组织、项目实施找到合适的代理力量。', directions:['集中采购代理','社会采购代理','项目经验参考'], cats:['全部','集采代理机构','社会代理机构'], official:'AGENCY'},
    finance: {name:'金融机构', short:'电子保函 · 融资担保', title:'多一份保障，\n让采购从容开展', desc:'连接担保与保险服务资源，覆盖采购关键环节，为交易履约提供更多保障选择。', directions:['投标保函','履约保函','预付款保函'], cats:['全部','担保机构'], official:null},
    trainer: {name:'咨询培训师', short:'咨询论证 · 课程培训', title:'把专业经验，\n变成采购的底气', desc:'与懂行业、懂实务的老师相遇，找到适合的咨询论证、专业课程和培训服务。', directions:['咨询论证','专业课程','实务培训'], cats:['全部','咨询论证类','课程类','培训类'], official:'EXPERT'},
  };
  const state = {tab:'supplier', category:'全部', keyword:'', field:'', page:1};
  const mobileViewport = window.matchMedia('(max-width: 767px), (max-width: 1023px) and (pointer: coarse)');
  let pageSize = mobileViewport.matches ? 2 : 4;
  let detailOpener = null;
  const officialUrl = (keyword = '') => {
    if (state.tab === 'finance') return 'https://www.gec123.com/financialService/home';
    const query = new URLSearchParams({type:types[state.tab].official});
    if (keyword) query.set('keyword', keyword);
    return library + '?' + query;
  };
  const tags = items => items.map(x => `<span>${escape(x)}</span>`).join('');
  const fields = [...new Set(data.trainer.flatMap(it => it.tags))];
  // The first screen presents different professional fields; all eight profiles remain available.
  const trainerShowcaseNames = ['赵大全','李靓曦','方芙兰','孙肇伦'];
  const trainerShowcase = [
    ...trainerShowcaseNames.map(name => data.trainer.find(it => it.name === name)).filter(Boolean),
    ...data.trainer.filter(it => !trainerShowcaseNames.includes(it.name)),
  ];
  root.innerHTML = `<div class="wrap section">
    <div class="section-head"><div><div class="kicker">QUALITY SUPPLY NETWORK</div><h2>优质供给资源·智能展厅</h2></div><p>汇聚专业力量，为每一次采购找到合适的伙伴</p></div>
    <div class="sr-tabs" role="tablist" aria-label="供给资源类型">${Object.entries(types).map(([key,it]) => `<button type="button" role="tab" id="sr-tab-${key}" aria-controls="sr-panel" data-sr-tab="${key}"><span class="sr-tab-icon">${svg(key)}</span><span><b>${it.name}</b><small>${it.short}</small></span><span class="sr-tab-arrow" aria-hidden="true">${svg('arrow')}</span></button>`).join('')}</div>
    <div class="sr-stage" id="sr-panel" role="tabpanel">
      <aside class="sr-heading"><div class="sr-story-eyebrow"><span>供给生态</span><span id="sr-story-index" aria-hidden="true"></span></div><div class="sr-story-icon" id="sr-story-icon" aria-hidden="true"></div><div class="sr-story-copy"><h3 id="sr-title"></h3><p id="sr-description"></p></div><div class="sr-directions" id="sr-directions"></div><a id="sr-library" class="sr-library-button" target="_blank" rel="noopener noreferrer">前往资源库 ${svg('arrow')}</a><div class="sr-story-art" aria-hidden="true"><span></span><i></i><b></b></div></aside>
    <div class="sr-panel">
      <div class="sr-tools"><div class="sr-categories" role="group" aria-label="服务分类" id="sr-categories"></div><form id="sr-search-form" class="sr-search" role="search"><label class="sr-visually-hidden" for="sr-keyword">资源名称或关键词</label>${svg('search')}<input id="sr-keyword" type="search" autocomplete="off"><button type="submit">查询</button></form></div>
      <div class="sr-field-filter" id="sr-field-filter" hidden><label for="sr-field">专业领域</label><select id="sr-field"><option value="">全部专业领域</option>${fields.map(x=>`<option value="${escape(x)}">${escape(x)}</option>`).join('')}</select><span>支持按姓名、职称和专业领域查找</span></div>
      <div class="sr-result-heading"><p id="sr-results-meta" role="status" aria-live="polite"></p><button type="button" id="sr-reset" hidden>清空筛选</button><span id="sr-data-label"></span></div>
      <div id="sr-results" class="sr-results"></div>
      <div class="sr-bottom"><p id="sr-source-note"></p><nav class="sr-pagination" id="sr-pagination" aria-label="供给资源分页"></nav></div>
    </div>
    </div>
    <div class="sr-connection"><span class="sr-connection-icon">${svg('search')}</span><div><b>从了解资源，到找到伙伴</b><p>查看供给能力与服务经验，按需求寻找合适的合作资源。</p></div><a class="sr-text-link" href="${library}" target="_blank" rel="noopener noreferrer">探索更多采购资源 ${svg('arrow')}</a></div>
  </div>
  <dialog class="sr-dialog" id="sr-detail" aria-labelledby="sr-detail-title"><button class="sr-close" type="button" aria-label="关闭资源详情">×</button><div id="sr-detail-content"></div></dialog>`;
  const $ = selector => root.querySelector(selector);
  const dialog = $('#sr-detail');
  function metricValue(value) {
    const match = String(value).match(/^([\d,.]+)\s+(.+)$/);
    return match ? `<b>${escape(match[1])}</b><small>${escape(match[2])}</small>` : `<span>${escape(value)}</span>`;
  }
  function metrics(it, tab) {
    if (tab === 'agency') return [['累计代理项目',`${it.stats.proj.toLocaleString()} 个`],['服务采购单位',`${it.stats.unit} 家`],['覆盖服务区域',`${it.stats.area} 区县`]];
    if (tab === 'finance') return [['服务类型',it.service],['保函场景',`${it.tags.length} 类`],['服务地区',it.region.split('·')[0]]];
    if (it.stats.goods && !it.showWin) return [['在售商品',`${it.stats.goods.toLocaleString()} 件`],['入驻平台',`${it.stats.platforms} 个`],['联系人',it.contact]];
    const result = [['中标次数',`${it.stats.serve} 次`]];
    if (it.stats.goods) result.push(['在售商品',`${it.stats.goods.toLocaleString()} 件`],['入驻平台',`${it.stats.platforms} 个`]);
    else result.push(['服务方向',it.service],['服务地区',it.region.split('·')[0]]);
    return result;
  }
  function iconTone(name) {
    let hash = 0;
    for (const char of name) hash = (Math.imul(hash,29) + char.codePointAt(0)) >>> 0;
    return hash % 7;
  }
  function institutionCard(it) {
    const displayName = it.name.replace(/^(重庆市|重庆)/,'');
    return `<article class="sr-resource-card"><div class="sr-card-top"><div class="sr-avatar sr-avatar-${state.tab}" data-icon-tone="${iconTone(it.name)}" aria-hidden="true">${escape(displayName.slice(0,2))}</div><div class="sr-company"><h4>${escape(it.name)}</h4><p>${escape(it.region)}<i></i>${escape(it.service)}</p></div></div><div class="sr-card-tags">${tags(it.tags.slice(0,4))}</div><dl class="sr-metrics">${metrics(it,state.tab).map(([k,v])=>`<div><dt>${escape(k)}</dt><dd>${metricValue(v)}</dd></div>`).join('')}</dl><div class="sr-card-footer"><div class="sr-type-tags">${tags(it.cats)}</div><button type="button" class="sr-detail-button" data-sr-detail="${escape(it.id)}">查看智能展厅 ${svg('arrow')}</button></div></article>`;
  }
  function trainerCard(it) {
    return `<article class="sr-trainer-card"><div class="sr-trainer-top"><div class="sr-portrait"><span aria-hidden="true">${escape(it.name.slice(0,1))}</span><img src="${escape(it.photo)}" alt="${escape(it.name)}" loading="lazy"></div><div class="sr-trainer-identity"><span class="sr-trainer-label">咨询培训师</span><h4>${escape(it.name)}</h4><p>${escape(it.title)}</p></div></div><div class="sr-expertise"><span>专业领域</span><p title="${escape(it.tags.join('、'))}">${escape(it.tags.join('、')) || '暂无公开专业领域'}</p></div><div class="sr-trainer-bottom"><div class="sr-card-tags sr-trainer-services">${tags(it.cats)}</div><button type="button" class="sr-trainer-button" data-sr-detail="${escape(it.id)}">查看资料 ${svg('arrow')}</button></div></article>`;
  }
  function matchingItems() {
    const keyword = state.keyword.toLocaleLowerCase();
    const rows = state.tab === 'trainer' ? trainerShowcase : data[state.tab];
    return rows.filter(it => (state.category === '全部' || it.cats.includes(state.category)) && (!state.field || it.tags.includes(state.field)) && (!keyword || [it.name,it.title,it.service,it.region,...it.tags,...it.cats].filter(Boolean).join(' ').toLocaleLowerCase().includes(keyword)));
  }
  function renderResults() {
    const matches = matchingItems();
    const pages = Math.max(1, Math.ceil(matches.length/pageSize));
    state.page = Math.min(state.page, pages);
    const start = (state.page-1)*pageSize;
    const filtered = state.category !== '全部' || state.keyword || state.field;
    $('#sr-results-meta').innerHTML = `${filtered?'匹配资源':'展示资源'} · 共 <b>${matches.length}</b> ${state.tab==='trainer'?'位':'家'}${state.keyword?`<span> · 关键词“${escape(state.keyword)}”</span>`:''}`;
    $('#sr-reset').hidden = !filtered;
    $('#sr-data-label').textContent = state.tab === 'trainer' ? '行采家公开资源' : '供给生态展示';
    $('#sr-results').className = `sr-results${state.tab==='trainer'?' sr-trainer-grid':''}`;
    $('#sr-results').innerHTML = matches.length ? matches.slice(start,start+pageSize).map(state.tab==='trainer'?trainerCard:institutionCard).join('') : `<div class="sr-empty">${svg('search')}<h4>未找到匹配的${types[state.tab].name}</h4><p>试试其他关键词，或清空筛选条件。</p><button type="button" data-sr-clear>清空筛选</button></div>`;
    $('#sr-source-note').textContent = state.tab === 'trainer' ? '资料来源：行采家公开资源库 · 2026.12.06 摘录，更多资料请前往官网' : '';
    $('#sr-source-note').hidden = state.tab !== 'trainer';
    $('#sr-pagination').innerHTML = matches.length ? `<span>${start+1}–${Math.min(start+pageSize,matches.length)} / ${matches.length}</span><button type="button" data-sr-page="${state.page-1}" ${state.page===1?'disabled':''} aria-label="上一页资源">‹</button>${Array.from({length:pages},(_,i)=>`<button type="button" data-sr-page="${i+1}" ${state.page===i+1?'aria-current="page"':''} aria-label="第${i+1}页资源">${i+1}</button>`).join('')}<button type="button" data-sr-page="${state.page+1}" ${state.page===pages?'disabled':''} aria-label="下一页资源">›</button>` : '';
    root.querySelectorAll('.sr-portrait img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true;},{once:true}));
  }
  function renderFilters() {
    $('#sr-categories').innerHTML = types[state.tab].cats.map(cat=>`<button type="button" data-sr-category="${cat}" aria-pressed="${cat===state.category}">${cat}</button>`).join('');
  }
  function reset() {
    Object.assign(state,{category:'全部',keyword:'',field:'',page:1});
    $('#sr-keyword').value = ''; $('#sr-field').value = '';
    renderFilters(); renderResults();
  }
  function switchTab(tab) {
    if (!types[tab]) return;
    state.tab = tab;
    root.dataset.resource = tab;
    root.querySelectorAll('[data-sr-tab]').forEach(button=>{
      const active = button.dataset.srTab===tab;
      button.setAttribute('aria-selected',String(active)); button.tabIndex=active?0:-1;
    });
    $('#sr-panel').setAttribute('aria-labelledby',`sr-tab-${tab}`);
    $('#sr-title').textContent = types[tab].title;
    $('#sr-description').textContent = types[tab].desc;
    $('#sr-story-index').textContent = `0${Object.keys(types).indexOf(tab)+1} / 04`;
    $('#sr-story-icon').innerHTML = svg(tab);
    $('#sr-directions').innerHTML = types[tab].directions.map(text=>`<span><i aria-hidden="true">✓</i>${escape(text)}</span>`).join('');
    $('#sr-keyword').placeholder = tab==='trainer'?'搜索老师姓名 / 专业领域':'搜索机构名称 / 服务关键词';
    $('#sr-field-filter').hidden = tab!=='trainer';
    $('#sr-library').href = officialUrl();
    $('#sr-library').innerHTML = `${tab==='finance'?'前往金融服务中心':'前往'+types[tab].name+'资源库'} ${svg('arrow')}`;
    reset();
  }
  function openDetail(id, opener) {
    const it = data[state.tab].find(it=>it.id===id);
    if (!it) return;
    detailOpener = opener;
    const trainer = state.tab==='trainer';
    const title = trainer?'咨询培训师资料':'供给资源智能展厅';
    const heading = `<div class="sr-detail-heading">${trainer?`<div class="sr-portrait"><img src="${escape(it.photo)}" alt="${escape(it.name)}"></div>`:`<span class="sr-detail-icon" data-icon-tone="${iconTone(it.name)}">${svg(state.tab)}</span>`}<div><small>${title}</small><h3 id="sr-detail-title">${escape(it.name)}</h3><p>${escape(trainer?it.title:it.region+' · '+it.service)}</p></div></div>`;
    const content = trainer ? `<section><h4>专业领域</h4><div class="sr-detail-tags">${tags(it.tags)}</div></section><section><h4>可提供的服务</h4><div class="sr-detail-services">${it.cats.map(cat=>`<div><b>${escape(cat)}</b><p>${{'咨询论证类':'为项目需求与专业问题提供咨询论证服务。','课程类':'提供专业知识与实务经验相关课程。','培训类':'围绕专业领域开展业务能力培训。'}[cat]}</p></div>`).join('')}</div></section><p class="sr-detail-note">姓名、照片、职称及专业领域摘录自行采家公开资源库，具体服务以官网最新信息为准。</p>` : `<dl class="sr-metrics sr-detail-metrics">${metrics(it,state.tab).map(([k,v])=>`<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl><section><h4>机构简介</h4><p>${escape(it.intro)}</p></section><section><h4>服务能力</h4><div class="sr-detail-tags">${tags(it.tags)}</div></section><section><h4>典型合作案例</h4><ol class="sr-case-list">${it.cases.map(([name,amount])=>`<li><span>${escape(name)}</span><b>${escape(amount)}</b></li>`).join('')}</ol></section>`;
    $('#sr-detail-content').innerHTML = heading+content+`<div class="sr-dialog-footer"><button type="button" data-sr-close>关闭</button><a href="${escape(officialUrl(it.name))}" target="_blank" rel="noopener noreferrer">${trainer?'前往官网联系老师':'前往官网了解更多'} ${svg('arrow')}</a></div>`;
    dialog.showModal();
  }
  root.addEventListener('click',event=>{
    const tab=event.target.closest('[data-sr-tab]'); if(tab){switchTab(tab.dataset.srTab);return;}
    const cat=event.target.closest('[data-sr-category]'); if(cat){state.category=cat.dataset.srCategory;state.page=1;renderFilters();renderResults();return;}
    const page=event.target.closest('[data-sr-page]'); if(page&&!page.disabled){state.page=Number(page.dataset.srPage);renderResults();return;}
    const detail=event.target.closest('[data-sr-detail]'); if(detail){openDetail(detail.dataset.srDetail,detail);return;}
    if(event.target.closest('[data-sr-clear],#sr-reset')) reset();
    if(event.target.closest('[data-sr-close],.sr-close')||event.target===dialog) dialog.close();
  });
  $('#sr-search-form').addEventListener('submit',event=>{event.preventDefault();state.keyword=$('#sr-keyword').value.trim();state.page=1;renderResults();});
  $('#sr-keyword').addEventListener('input',event=>{if(!event.target.value){state.keyword='';state.page=1;renderResults();}});
  $('#sr-field').addEventListener('change',event=>{state.field=event.target.value;state.page=1;renderResults();});
  $('.sr-tabs').addEventListener('keydown',event=>{
    const buttons=[...root.querySelectorAll('[data-sr-tab]')]; let index=buttons.indexOf(document.activeElement); if(index<0)return;
    if(event.key==='ArrowRight')index=(index+1)%buttons.length;else if(event.key==='ArrowLeft')index=(index+buttons.length-1)%buttons.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=buttons.length-1;else return;
    event.preventDefault();switchTab(buttons[index].dataset.srTab);buttons[index].focus();
  });
  dialog.addEventListener('close',()=>detailOpener?.focus());
  mobileViewport.addEventListener('change', event => {
    const firstVisibleIndex = (state.page - 1) * pageSize;
    pageSize = event.matches ? 2 : 4;
    state.page = Math.floor(firstVisibleIndex / pageSize) + 1;
    renderResults();
  });
  switchTab('supplier');
})();
