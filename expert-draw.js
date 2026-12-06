const expertDrawRegistrationUrl='https://www.gec123.com/xcjexpert-new/front/expert-register-service-select';
const expertDrawIntro='面向行政事业单位和企业，为政府采购、工程招投标等法定官方平台以外的项目，提供评审专家抽取服务。通过语音外呼与小程序协同通知、响应，连接项目需求与专家资源，让专家组织更便捷高效。';
const expertDrawIcons={
 call:'<path d="M6 3h4l2 5-3 2c1 3 2 4 5 5l2-3 5 2v4c0 5-8 2-13-3S1 3 6 3Z"/><path d="M16 3a6 6 0 0 1 5 5m-5-1a2 2 0 0 1 1 1"/>',
 miniapp:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M9 5h6M10 19h4m-6-7 3 3 5-6"/>',
 library:'<path d="M3 21V7l9-4 9 4v14M1 21h22M8 9h1m6 0h1m-8 4h1m6 0h1m-5 8v-4h2v4"/>'
};
function expertDrawIcon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${expertDrawIcons[name]}</svg>`;}
function showExpertDraw(panel){
 panel.innerHTML=`<div class="competition expert-draw-overview" id="expert-draw">
  <div class="competition-hero service-banner expert-draw-hero"><div class="expert-draw-copy"><h3>评审专家抽取</h3><p>${expertDrawIntro}</p><div class="service-banner-methods" aria-label="适用场景"><span>项目评审</span><span>方案论证</span><span>项目验收</span></div><div class="actions service-banner-actions"><a class="button" href="${expertDrawRegistrationUrl}" target="_blank" rel="noopener noreferrer">评审专家注册</a><a class="button secondary" href="#expert-library-service">单位自建专家库</a></div></div><div class="expert-draw-art"><img src="assets/expert-draw-banner.png" width="1448" height="1086" alt="评审专家服务：语音外呼邀请与手机小程序协同，连接专家资源与项目安排"></div></div>
  <div class="expert-draw-content">
   <section class="expert-channel-grid" aria-label="外呼与小程序协同服务"><article class="expert-channel-card"><span class="expert-channel-icon">${expertDrawIcon('call')}</span><div><h4>语音外呼邀请</h4><p>通过语音外呼通知专家，传达项目邀请，减少逐一联络的沟通工作。</p></div></article><article class="expert-channel-card"><span class="expert-channel-icon">${expertDrawIcon('miniapp')}</span><div><h4>小程序便捷响应</h4><p>专家通过小程序查看邀请与项目安排，便捷响应参与意向，让沟通衔接更顺畅。</p></div></article></section>
   <section class="expert-library-service" id="expert-library-service" aria-labelledby="expert-library-title"><div class="expert-library-copy"><span class="expert-library-eyebrow">面向有专属专家资源和管理需求的单位</span><h3 id="expert-library-title">为单位建设自己的专家库</h3><p>提供单位自建专家库服务，协助归集专家资料、梳理专业分类，并结合单位业务需要开展专家管理与抽取，让专业资源持续服务于本单位项目。</p><div class="expert-library-tags"><span>单位专属</span><span>专业分类</span><span>抽取服务</span></div></div><div class="expert-library-contact"><span class="expert-library-icon">${expertDrawIcon('library')}</span><a class="button secondary" href="tel:02360368180">咨询建库服务</a><p><a href="tel:02360368180">023-60368180</a><span>工作日</span></p></div></section>
  </div>
 </div>`;
}
