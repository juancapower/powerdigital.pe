(() => {
  'use strict';
  // Solo en la revisión local. Esta versión no carga proveedores ni acepta
  // decisiones en nombre de una futura versión de producción.
  if(!['powerdigital.test','localhost','127.0.0.1'].includes(location.hostname))return;
  const key='pd.review.choices.v1', days=90*86400000;
  const item=id=>document.getElementById('pd-'+id);
  const panel=item('choices'), options=item('options'), open=item('open'), status=item('choice-status');
  if(!panel||!open||location.search||location.hash)return;
  let timer, notice, manual=false;
  function current(){
    try {
      const p=JSON.parse(localStorage.getItem(key));
      if(p?.version===1 && typeof p.analytics==='boolean' && typeof p.ads==='boolean' &&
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
    const choice=current();
    clearTimeout(timer);
    if(choice)timer=setTimeout(sync,Math.min(86400000,Math.max(1,choice.time+days-Date.now())));
    item('analytics').checked=choice?.analytics===true;
    item('ads').checked=choice?.ads===true;
    panel.hidden=!!choice&&!manual;
    edit(manual);
  }
  function save(analytics,ads){
    const data={version:1,analytics,ads,time:Date.now()};
    let ok=false;
    try{
      localStorage.removeItem(key);
      localStorage.setItem(key,JSON.stringify(data));
      ok=JSON.stringify(current())===JSON.stringify(data);
    }catch{ /* Se informa del fallo y se conserva el bloqueo. */ }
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
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  open.hidden=false;
  sync();
})();
