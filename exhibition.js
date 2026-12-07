(() => {
  const navigation = document.querySelector('.exhibit-nav');
  const header = document.querySelector('.showroom-header');
  const links = Array.from(navigation.querySelectorAll('a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let activeLink = navigation.querySelector('[aria-current]');
  let frame = 0;

  function updateLocation() {
    frame = 0;
    const threshold = header.getBoundingClientRect().bottom + 72;
    const atEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2;
    const current = atEnd ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
    const link = links[Math.max(0, current)];
    if (activeLink === link) return;
    activeLink?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
    activeLink = link;
    if (navigation.scrollWidth > navigation.clientWidth) {
      navigation.scrollLeft += link.getBoundingClientRect().left - navigation.getBoundingClientRect().left
        - (navigation.clientWidth - link.offsetWidth) / 2;
    }
  }

  function scheduleLocation() {
    if (!frame) frame = requestAnimationFrame(updateLocation);
  }
  window.addEventListener('scroll', scheduleLocation, {passive: true});
  window.addEventListener('resize', scheduleLocation);
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(scheduleLocation);
    sections.forEach(section => sizes.observe(section));
  }
  scheduleLocation();

  // Use actual tab anchors so a copied link, a refresh and Back all open the same resource.
  function openLinkedTab(animate) {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('#service-tabs [role="tab"], #product-tabs [role="tab"], .sr-tabs [role="tab"]')) return;
    if (target.matches('[role="tab"]') && target.getAttribute('aria-selected') !== 'true') target.click();
    target.focus({preventScroll: true});
    target.closest('main > section').scrollIntoView({
      behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant'
    });
  }
  document.querySelector('main').addEventListener('click', event => {
    const link = event.target.closest('.service-related a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    openLinkedTab(true);
  });
  window.addEventListener('hashchange', () => openLinkedTab(false));
  if (location.hash) requestAnimationFrame(() => openLinkedTab(false));

  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('exhibit-entered');
        entrance.unobserve(entry.target);
      }
    }, {threshold: 0.15});
    document.querySelectorAll('main .section-head, .exhibit-metrics dl, .cooperation-copy').forEach(el => entrance.observe(el));
  }
})();
