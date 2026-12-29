(() => {
  'use strict';
  const measurement='__PD_STREAM__';
  const site='https://powerdigital.pe';
  if(location.origin!==site)return;
  const routes=['/','/recursos/','/consultoria-ti/','/servicios/','/servicios/catalogo/','/servicios/marca/','/servicios/estrategia/',
    '/servicios/video/','/servicios/web/','/servicios/contenido/'];
  const path=routes.find(value=>value===location.pathname);
  if(!path)return;
  const key='pd.choices.v1', days=90*86400000;
  const item=id=>document.getElementById('pd-'+id);
  const panel=item('choices'), options=item('options'), open=item('open'), status=item('choice-status');
  if(!panel||!open)return;
  const preferencesLink=location.hash==='#preferencias';
  let timer, notice, manual=preferencesLink, blocked=false;
  // gtag se ejecuta en otro documento del mismo origen, sin formularios ni enlaces.
  let frame, ready=false, pending=[];
  function clearLegacy(){
    if(!measurement)return;
    // El arranque anterior del flujo pudo crear las cookies predeterminadas en la raíz.
    try{
      const suffix=measurement.slice(2);
      if(!document.cookie.split('; ').some(entry=>entry.startsWith('_ga_'+suffix+'=')))return;
      for(const name of ['_ga','_ga_'+suffix]){
        document.cookie=name+'=; Max-Age=0; Domain=powerdigital.pe; Path=/; Secure; SameSite=Lax';
      }
    }catch{}
  }
  clearLegacy();
  function stopAnalytics(){
    clearLegacy();
    frame?.remove();
    frame=null; ready=false; pending=[];
    if(!measurement)return;
    // Mismo prefijo, dominio (host) y ruta que la configuración del flujo.
    for(const name of ['pd_ga','pd_ga_'+measurement.slice(2)]){
      try{document.cookie=name+'=; Max-Age=0; Path=/medicion/; Secure; SameSite=Lax'}catch{}
    }
  }
  function send(event,item){
    if(!frame||!current()?.analytics||blocked)return;
    if(!ready){if(pending.length<24)pending.push([event,item]);return}
    frame.contentWindow.postMessage({event,item,path},site);
  }
  function startAnalytics(){
    if(!measurement||frame)return;
    const child=document.createElement('iframe');
    child.hidden=true;
    child.title='Medición de visitas';
    child.referrerPolicy='no-referrer';
    child.src='/medicion/';
    frame=child;
    child.addEventListener('load',()=>{
      if(frame!==child||!current()?.analytics)return;
      ready=true;
      send('page_view');
      for(const [event,item] of pending)send(event,item);
      pending=[];
    },{once:true});
    document.body.append(child);
  }
  document.addEventListener('power:journey',e=>{
    if(!frame||blocked||manual||preferencesLink||document.prerendering)return;
    const {event,item}=e.detail||{};
    if(['whatsapp_click','booking_start','diagnostic_start','diagnostic_complete'].includes(event))send(event);
    if(event==='plan_view'&&['PMVIS','PMMKTIT','PMSTART','PMFLEXE','PMFLEX','PMELITE','PMGROW'].includes(item))send(event,item);
  });
  // Se construye la URL desde la lista cerrada, nunca desde el formulario ni la URL completa.
  const sent=new Map();
  function pixel(category,endpoint,params){
    if(sent.has(category))return;
    const image=new Image(1,1);
    sent.set(category,image);
    image.referrerPolicy='no-referrer';
    image.src=endpoint+'?'+new URLSearchParams(params);
  }
  function measure(choice){
    if(!choice||blocked||preferencesLink||manual||document.prerendering||document.hidden)return;
    if(choice.analytics)startAnalytics();
    if(choice.analytics)pixel('analytics','https://tracker.metricool.com/c3po.jpg',{
      hash:'97f8fdb4fb3663fc9cadc3122a14de7e',u:site+path,bw:innerWidth,bh:innerHeight
    });
    if(choice.ads)pixel('ads','https://www.facebook.com/tr',{
      id:'1462180722314485',ev:'PageView',dl:site+path
    });
  }
  if(path==='/recursos/')document.addEventListener('power:journey',e=>{
    const {event,item}=e.detail||{};
    if(blocked||manual||preferencesLink||event!=='resource_download')return;
    const file=({ 'contenido-que-conecta':'Contenido-que-conecta-Gratis.pdf',
      'kit-de-marca-personal':'Kit-de-marca-personal.pdf' })[item];
    if(typeof file!=='string')return;
    const choice=current(),url=site+path+file;
    // Una conversión por guía y carga de página. Nunca se observa el formulario.
    if(choice?.analytics&&!sent.has('analytics/'+file))send('resource_download',item);
    if(choice?.analytics)pixel('analytics/'+file,'https://tracker.metricool.com/c3po.jpg',{
      hash:'97f8fdb4fb3663fc9cadc3122a14de7e',u:url,bw:innerWidth,bh:innerHeight
    });
    if(choice?.ads)pixel('ads/'+file,'https://www.facebook.com/tr',{
      id:'1462180722314485',ev:'DescargaRecurso',dl:site+path,'cd[content_name]':item
    });
  });
  function current(){
    try {
      const p=JSON.parse(localStorage.getItem(key));
      if(p?.version===3 && typeof p.analytics==='boolean' && typeof p.ads==='boolean' &&
        Number.isSafeInteger(p.time) && p.time<=Date.now() && Date.now()-p.time<days)return p;
      if(p!==null)localStorage.removeItem(key);
    } catch { /* Un navegador sin almacenamiento no concede permisos. */ }
    return null;
  }
  function edit(active){
    options.hidden=!active;
    item('save').hidden=!active;
    item('edit').hidden=active;
    item('edit').setAttribute('aria-expanded',String(active));
  }
  function sync(){
    const choice=blocked?null:current();
    if(!choice?.analytics)stopAnalytics();
    clearTimeout(timer);
    if(choice)timer=setTimeout(sync,Math.min(86400000,Math.max(1,choice.time+days-Date.now())));
    item('analytics').checked=choice?.analytics===true;
    item('ads').checked=choice?.ads===true;
    panel.hidden=!!choice&&!manual;
    edit(manual);
    measure(choice);
  }
  function save(analytics,ads){
    const data={version:3,analytics,ads,time:Date.now()};
    let ok=false;
    try{
      localStorage.removeItem(key);
      localStorage.setItem(key,JSON.stringify(data));
      ok=JSON.stringify(current())===JSON.stringify(data);
    }catch{ /* Se informa del fallo y se conserva el bloqueo. */ }
    blocked=!ok;
    const returnFocus=manual;
    manual=false;
    sync();
    panel.hidden=true;
    if(returnFocus)open.focus({preventScroll:true});
    status.textContent=ok?'Preferencias guardadas.':'No pudimos guardar tu elección. La medición sigue desactivada.';
    status.hidden=false;
    clearTimeout(notice);
    notice=setTimeout(()=>{status.hidden=true},4200);
  }
  item('yes').onclick=()=>save(true,true);
  item('no').onclick=()=>save(false,false);
  item('save').onclick=()=>save(item('analytics').checked,item('ads').checked);
  item('edit').onclick=()=>{edit(true);item('analytics').focus()};
  open.onclick=()=>{manual=true;status.hidden=true;sync();item('analytics').focus()};
  panel.onkeydown=e=>{
    if(e.key==='Escape'){
      if(manual){manual=false;sync();panel.hidden=true;open.focus()}
      else if(!options.hidden){edit(false);item('edit').focus()}
      else panel.hidden=true;
    }
  };
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){manual=false;sync()}});
  window.addEventListener('pageshow',sync);
  window.addEventListener('hashchange',()=>{if(location.hash==='#preferencias')open.click()});
  document.addEventListener('prerenderingchange',sync);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  open.hidden=false;
  sync();
})();
