import {readFileSync} from 'node:fs';
const json=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
export const offer={...json('offer.json'),individual:json('services.json')};
export const comparison={
 amount:'Contenidos al mes',formats:'Formatos',schedule:'Publicación',metrics:'Métricas',
 report:'Informes',meetings:'Reuniones',it:'Soporte TI',automation:'Automatización',support:'Acompañamiento'
};
for(const p of offer.plans){
 if(p.metricool)p.schedule=offer.rules.metricool;
 p.scope=[p.amount+'. '+p.formats,
  [p.schedule,p.flex?offer.rules.flex:''].filter(Boolean).join(' '),
  [p.metrics,p.report,p.meetings,p.it,p.automation].filter(Boolean).join(' ')||'Sin informes, reuniones estratégicas ni soporte TI.'];
 if(p.id==='PMFLEXE')p.scope[2]+=' Sin reunión estratégica.';
}
export const byId=id=>[...offer.plans,...offer.packs].find(item=>item.id===id);
