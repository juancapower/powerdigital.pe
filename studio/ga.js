// Este documento no inicia solicitudes de Google al abrirse directamente.
(() => {
  'use strict';
  const site='https://powerdigital.pe', id='__PD_STREAM__';
  if(!id||window===parent||parent!==top||location.origin!==site||location.pathname!=='/medicion/'||location.search||location.hash)return;
  const titles=new Map([
    ['/','Inicio'],['/recursos/','Recursos'],['/consultoria-ti/','Consultoría TI'],
    ['/servicios/','Servicios'],['/servicios/catalogo/','Catálogo'],['/servicios/marca/','Marca'],
    ['/servicios/estrategia/','Estrategia'],['/servicios/video/','Video'],['/servicios/web/','Web'],
    ['/servicios/contenido/','Contenido']
  ]);
  let active;
  window.dataLayer=[];
  function gtag(){window.dataLayer.push(arguments)}
  window.addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==site||!e.data)return;
    const {path,event,item}=e.data;
    if(!titles.has(path))return;
    try{
      const p=JSON.parse(localStorage.getItem('pd.choices.v1'));
      const age=Date.now()-p.time;
      if(parent.location.origin!==site||parent.location.pathname!==path||p.version!==3||p.analytics!==true||
        !Number.isSafeInteger(p.time)||age<0||age>=90*86400000)return;
    }catch{return}
    if(!active){
      if(event!=='page_view')return;
      active=path;
      gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      // El flujo corporativo inicializa su destino durante el arranque de la etiqueta.
      // Aplicar las opciones antes de 'js' también cubre esa inicialización automática.
      const options={send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
        page_location:site+path,page_referrer:'',page_title:titles.get(path)+' | Power Digital',ignore_referrer:true,
        cookie_prefix:'pd',cookie_domain:'none',cookie_path:'/medicion/',cookie_expires:7776000,cookie_update:false,
        cookie_flags:'SameSite=Lax;Secure'};
      gtag('set',options);
      gtag('js',new Date());
      gtag('config',id,options);
      const script=document.createElement('script');
      script.async=true;
      script.referrerPolicy='no-referrer';
      script.src='https://www.googletagmanager.com/gtag/js?id='+id;
      document.head.append(script);
    }else if(active!==path||event==='page_view')return;
    const params={send_to:id};
    if(event==='plan_view'&&['PMVIS','PMMKTIT','PMSTART','PMFLEXE','PMFLEX','PMELITE','PMGROW'].includes(item))params.plan_id=item;
    else if(event==='resource_download'&&path==='/recursos/'&&['contenido-que-conecta','kit-de-marca-personal'].includes(item))params.resource_id=item;
    else if(!['page_view','whatsapp_click','booking_start','diagnostic_start','diagnostic_complete'].includes(event))return;
    gtag('event',event,params);
  });
})();
