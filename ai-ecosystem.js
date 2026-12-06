const aiEcosystem = {
  "name": "大家智采AI生态智脑体",
  "intro": "以采购知识与数据为底座，为政企采购提供文件生成、合规审查、投标比对和供应商关联核查，帮助采购人员提高编制效率、及早发现风险。",
  "products": [
    {
      "id": "tender-generation",
      "name": "招标文件智能生成",
      "summary": "根据采购需求和项目信息生成招标文件初稿，支持多轮修改。",
      "category": "文件生成"
    },
    {
      "id": "document-review",
      "name": "招标文件风险审查",
      "summary": "识别招标文件中的潜在合规风险，定位原文并标注政策依据。",
      "category": "文件审查"
    },
    {
      "id": "bid-risk",
      "name": "围串标风险检测",
      "summary": "交叉比对同一项目的多份投标文件，提示雷同内容和异常线索。",
      "category": "投标比对"
    },
    {
      "id": "supplier-relations",
      "name": "供应商关联关系检测",
      "summary": "归集并交叉比对供应商信息，辅助识别潜在关联关系。",
      "category": "主体核查"
    }
  ],
  "useUrl": "https://www.djzcai.com/service-marketplace"
};

function renderAiEcosystem() {
  const nodes = aiEcosystem.products.map(product => `<span class="ai-art-node">${product.name}</span>`).join('');
  const cards = aiEcosystem.products.map(product => `
    <a class="ai-feature-card" href="ai-ecosystem/${product.id}.html" data-ai-product="${product.id}" aria-label="查看${product.name}详情">
      <img src="assets/ai-ecosystem/${product.id}-preview.svg" alt="${product.name}功能界面示意" width="640" height="400" loading="lazy">
      <div class="ai-feature-copy">
        <h4>${product.name}</h4>
        <p>${product.summary}</p>
        <span class="ai-feature-link">查看详情</span>
      </div>
    </a>`).join('');
  return `
    <section class="ai-showcase">
      <div class="ai-hero">
        <div class="ai-hero-copy">
          <h3>${aiEcosystem.name}</h3>
          <p>${aiEcosystem.intro}</p>
          <div class="ai-hero-actions">
            <a class="ai-action ai-action-primary" href="${aiEcosystem.useUrl}" target="_blank" rel="noopener noreferrer">立即使用</a>
            <a class="ai-action ai-action-secondary" href="ai-ecosystem/" target="_blank" rel="noopener noreferrer">查看详情</a>
          </div>
        </div>
        <div class="ai-hero-art" role="img" aria-label="智能大脑位于采购知识与数据底座上方，周围连接四大核心产品">
          <img class="ai-brain-image" src="assets/ai-ecosystem/hero.webp" alt="" width="900" height="600">
          <div class="ai-art-nodes" aria-hidden="true">${nodes}</div>
          <span class="ai-art-base" aria-hidden="true">采购知识与数据底座</span>
        </div>
      </div>
      <div class="ai-core-products">
        <div class="mall-subhead"><h3 class="service-section-title">四大核心产品</h3></div>
        <div class="ai-feature-grid">${cards}</div>
      </div>
    </section>`;
}

function mountAiProductNavigation(root, productBase) {
  const nav = root.querySelector('[data-ai-navigation]');
  const overview = root.querySelector('[data-ai-overview]');
  const detail = root.querySelector('[data-ai-detail]');
  const products = new Map(aiEcosystem.products.map(product => [product.id, product]));
  const options = [{ id: 'overview', name: '生态总览' }, ...products.values()];

  nav.className = 'ai-product-navigation';
  nav.setAttribute('role', 'tablist');
  nav.setAttribute('aria-label', '大家智采AI生态智脑体产品导航');
  nav.innerHTML = options.map(({ id, name }, index) =>
    `<button type="button" role="tab" id="ai-tab-${id}" data-ai-tab="${id}" aria-selected="${index===0}" aria-controls="ai-view-${index===0?'overview':'product'}" tabindex="${index===0?0:-1}">${name}</button>`
  ).join('');
  overview.id = 'ai-view-overview';
  overview.setAttribute('role', 'tabpanel');
  overview.setAttribute('aria-labelledby', 'ai-tab-overview');
  detail.id = 'ai-view-product';
  detail.setAttribute('role', 'tabpanel');

  const tabs = [...nav.querySelectorAll('[data-ai-tab]')];
  let active = 'overview';
  let frameObserver;

  function addProductFrame(product) {
    const frame = document.createElement('iframe');
    frame.className = 'ai-product-frame';
    frame.title = product.name;
    frame.height = '620';
    frame.addEventListener('load', () => {
      if (!frame.isConnected) return;
      const page = frame.contentDocument;
      if (!page?.body) return;
      const duplicateNav = page.querySelector('.ai-detail-nav');
      if (duplicateNav) duplicateNav.style.display = 'none';
      const observer = new ResizeObserver(fitContent);
      function fitContent() {
        if (!frame.isConnected) {
          observer.disconnect();
          return;
        }
        const height = Math.ceil(Math.max(page.body.scrollHeight, page.body.getBoundingClientRect().bottom));
        if (height > 0 && Number(frame.height) !== height) frame.height = String(height);
      }
      frameObserver?.disconnect();
      frameObserver = observer;
      observer.observe(page.body);
      fitContent();
    });
    frame.src = productBase + product.id + '.html';
    detail.replaceChildren(frame);
  }

  function select(id, { scroll = false, focus = false } = {}) {
    const tab = tabs.find(candidate => candidate.dataset.aiTab === id);
    if (!tab) return;
    if (active !== id) {
      active = id;
      tabs.forEach(candidate => {
        const selected = candidate === tab;
        candidate.setAttribute('aria-selected', String(selected));
        candidate.tabIndex = selected ? 0 : -1;
      });
      const isOverview = id === 'overview';
      overview.hidden = !isOverview;
      detail.hidden = isOverview;
      frameObserver?.disconnect();
      if (isOverview) {
        detail.replaceChildren();
      } else {
        detail.setAttribute('aria-labelledby', tab.id);
        addProductFrame(products.get(id));
      }
    }
    if (focus) tab.focus({ preventScroll: true });
    if (scroll) {
      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      root.scrollIntoView({ block: 'start', behavior });
    }
  }

  root.ownerDocument.querySelector('.ai-utility-links a[href="#service-support"]')?.addEventListener('click', () => select('overview'));
  nav.addEventListener('click', event => {
    const tab = event.target.closest('[data-ai-tab]');
    if (tab) select(tab.dataset.aiTab, { scroll: true });
  });
  nav.addEventListener('keydown', event => {
    const current = tabs.indexOf(event.target);
    if (current === -1) return;
    let next;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    select(tabs[next].dataset.aiTab, { scroll: true, focus: true });
  });
  overview.addEventListener('click', event => {
    const card = event.target.closest('[data-ai-product]');
    if (!card || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(card.dataset.aiProduct, { scroll: true, focus: true });
  });
}
