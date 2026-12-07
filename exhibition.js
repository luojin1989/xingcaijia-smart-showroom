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
  function openLinkedTab() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('#service-tabs [role="tab"], #product-tabs [role="tab"], .sr-tabs [role="tab"]')) return;
    if (target.getAttribute('aria-selected') !== 'true') target.click();
    target.focus({preventScroll: true});
    target.closest('main > section').scrollIntoView({behavior: 'instant'});
  }
  window.addEventListener('hashchange', openLinkedTab);
  if (location.hash) requestAnimationFrame(openLinkedTab);

  const themeOptions = document.querySelector('.theme-options');
  const themeButtons = Array.from(themeOptions.querySelectorAll('button'));

  function selectTheme(active) {
    themeButtons.forEach(button => {
      const selected = button === active;
      button.setAttribute('aria-expanded', String(selected));
      if (selected) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
      for (const id of button.getAttribute('aria-controls').split(' ')) {
        document.getElementById(id).hidden = !selected;
      }
    });
  }
  themeButtons.forEach(button => button.addEventListener('click', () => selectTheme(button)));
  themeOptions.addEventListener('keydown', event => {
    const index = themeButtons.indexOf(event.target);
    if (index < 0) return;
    let next = index;
    if (event.key === 'ArrowUp') next = (index + themeButtons.length - 1) % themeButtons.length;
    else if (event.key === 'ArrowDown') next = (index + 1) % themeButtons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = themeButtons.length - 1;
    else return;
    event.preventDefault();
    selectTheme(themeButtons[next]);
    themeButtons[next].focus();
  });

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
