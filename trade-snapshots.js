(() => {
  const script = document.currentScript;
  const fetchNetwork = window.fetch.bind(window);
  const snapshotUrl = new URL('trade-snapshots.json?v=20261207', script.src);
  const apiPaths = /^(?:\/(?:xcj-gateway|djc-datagateway)\/|\/djc-gateway\/stddata\/districts(?:\/|$))/;
  const snapshotTime = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'short'
  });
  let loaded;

  function requestKey(value) {
    const url = new URL(value, location.href);
    url.searchParams.sort();
    return url.pathname + url.search;
  }

  function loadSnapshots() {
    loaded ??= fetchNetwork(snapshotUrl).then(response => {
      if (!response.ok) throw new Error('展厅快照暂时无法读取');
      return response.json();
    });
    return loaded;
  }

  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    const method = options?.method ?? (input instanceof Request ? input.method : 'GET');
    if (method.toUpperCase() !== 'GET' ||
        !['www.gec123.com', 'gec123.com'].includes(url.hostname) ||
        !apiPaths.test(url.pathname)) return fetchNetwork(input, options);

    const signal = options?.signal ?? (input instanceof Request ? input.signal : undefined);
    const records = await loadSnapshots();
    signal?.throwIfAborted();
    const entry = records.find(record => requestKey(record.url) === requestKey(url));
    if (!entry) {
      return new Response(JSON.stringify({message: '此筛选条件未采集，请前往官方平台查询'}), {status: 404});
    }
    const headers = {'Content-Type': 'application/json'};
    if (entry.total !== null) headers['X-Total-Count'] = entry.total;
    return new Response(JSON.stringify(entry.data), {headers});
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const notice = document.createElement('p');
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'padding:10px 16px;margin:8px auto;max-width:1200px;color:#753327;background:#fff2ec;font-size:14px;line-height:1.6';
    const anchor = document.querySelector('#service-tabs');
    if (anchor) anchor.before(notice);
    else if (document.querySelector('main')) document.querySelector('main').prepend(notice);
    else document.body.insertBefore(notice, document.body.firstChild);
    try {
      const records = await loadSnapshots();
      notice.textContent = '交易数据为历史快照 · 采集时间 ' + snapshotTime.format(new Date(records[0].capturedAt)) +
        '（北京时间） · 当前公告及未采集的分页、筛选结果请以官方平台为准。';
    } catch {
      notice.textContent = '交易快照暂时无法加载，请前往官方平台查询。';
    }
  });
})();
