function startAcademyPlayback(row, list, signal) {
  const controls = row.querySelector('.academy-playback');
  const toggle = controls.querySelector('.academy-play-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  let paused = motion.matches;
  let timer;

  function move(step) {
    const distance = list.children[1].getBoundingClientRect().left - list.firstElementChild.getBoundingClientRect().left;
    if (!distance) return;
    const last = list.children.length - 2;
    let index = Math.round(list.scrollLeft / distance);
    // Keep the visible pair in place when wrapping, then slide one card as usual.
    if (index === last && step > 0) {
      list.prepend(list.children[last], list.lastElementChild);
      index = 0;
      list.scrollTo({left: 0, behavior: 'instant'});
    } else if (index === 0 && step < 0) {
      list.append(list.firstElementChild, list.children[1]);
      index = last;
      list.scrollTo({left: last * distance, behavior: 'instant'});
    }
    list.scrollTo({left: (index + step) * distance, behavior: motion.matches ? 'instant' : 'smooth'});
  }

  function schedule() {
    clearTimeout(timer);
    if (paused) return;
    timer = setTimeout(() => {
      const bounds = list.getBoundingClientRect();
      if (!document.hidden && bounds.bottom > 0 && bounds.top < innerHeight &&
          !list.matches(':focus-within, :active') && !(hover.matches && list.matches(':hover'))) {
        move(1);
      }
      schedule();
    }, 5000);
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? '播放轮播' : '暂停轮播';
    schedule();
  }

  controls.hidden = false;
  controls.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => {
      move(Number(button.dataset.step));
      schedule();
    }, {signal});
  });
  toggle.addEventListener('click', () => setPaused(!paused), {signal});
  list.addEventListener('scrollend', schedule, {signal});
  motion.addEventListener('change', () => setPaused(motion.matches), {signal});
  signal.addEventListener('abort', () => clearTimeout(timer), {once: true});
  setPaused(paused);
}

function loadAcademyCourses(overview, signal) {
  const controls = overview.querySelector('.academy-playback-template').content;
  const template = overview.querySelector('.academy-course-template');
  overview.querySelectorAll('.academy-course-row').forEach(row => {
    row.querySelector('.academy-course-heading').append(controls.cloneNode(true));
    loadAcademyRow(row, template, signal);
  });
}

async function loadAcademyRow(row, template, signal) {
  const list = row.querySelector('.academy-courses');
  list.setAttribute('aria-busy', 'true');
  list.textContent = '正在加载课程…';

  try {
    const response = await fetch(row.dataset.courseFeed, {
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(12000)])
    });
    if (!response.ok) throw new Error('课程接口不可用');
    const result = await response.json();
    if (result.code !== 0 || !Array.isArray(result.data?.list)) throw new Error('课程数据格式异常');
    if (signal.aborted || !row.isConnected) return;

    const cards = document.createDocumentFragment();
    const kinds = {FEATURED_COURSE: '精品课程', PUBLIC_WELFARE_COURSE: '公益课程'};
    for (const course of result.data.list) {
      if (typeof course?.id !== 'string' || !/^\d+$/.test(course.id)) continue;
      if (typeof course.courseName !== 'string' || !course.courseName.trim()) continue;
      const card = template.content.firstElementChild.cloneNode(true);
      const detail = new URL('https://edu.cqbim.net/course-detail');
      detail.searchParams.set('courseId', course.id);
      card.href = detail.href;
      card.querySelector('.academy-course-title').textContent = course.courseName;
      card.querySelector('.academy-course-kind').textContent = kinds[course.courseType2] || '';
      const image = card.querySelector('img');
      if (typeof course.coverImage?.url === 'string' && (course.coverImage.url.startsWith('https://') || /^assets\/academy-covers\/\d+\.webp$/.test(course.coverImage.url))) {
        image.addEventListener('error', () => image.remove(), {once: true});
        image.src = course.coverImage.url;
      } else {
        image.remove();
      }
      cards.append(card);
    }
    if (cards.childElementCount) {
      list.setAttribute('aria-live', 'off');
      list.classList.add('is-ready');
      list.replaceChildren(cards);
      if (list.childElementCount > 2) startAcademyPlayback(row, list, signal);
    } else {
      list.textContent = '暂无课程。';
    }
  } catch {
    if (signal.aborted || !row.isConnected) return;
    list.textContent = '课程暂时无法加载。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '重新加载';
    retry.addEventListener('click', () => loadAcademyRow(row, template, signal), {once: true, signal});
    list.append(retry);
  } finally {
    list.setAttribute('aria-busy', 'false');
  }
}
