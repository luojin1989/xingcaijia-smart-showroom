/* Public business domains stay independent of the showroom preview host. */
function serviceChoiceApiUrl(path) {
 const origin='https://www.gec123.com';
 const request=new URL(path,origin);
 if(request.origin!==origin||!/^\/(?:notices|districts(?:\/[0-9]+\/children)?)$/.test(request.pathname))throw new Error('不支持的服务智选接口');
 request.searchParams.set('__platDomain__','www.gec123.com');
 const upstream=request.pathname==='/notices'
  ?'/xcj-gateway/api/v2/xcjorgselect/v1/public/text/page'
  :'/djc-gateway/stddata'+request.pathname;
 // The public API does not allow arbitrary browser origins. Only local previews
 // use their current origin as a transport proxy; no preview port is hardcoded.
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 return new URL((local?'/api/service-choice'+request.pathname:upstream)+'?'+request.searchParams,local?location.href:origin).href;
}
