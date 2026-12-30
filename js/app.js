(() => {
  'use strict';
  const initial = window.ELEVA_CONTENT || {};
  const key = 'eleva-contenido-demo-v2';
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(key)); } catch {}
  const data = {...initial, ...(draft && typeof draft === 'object' ? draft : {})};
  const money = (amount) => 'S/ ' + Number(amount).toLocaleString('es-PE',{maximumFractionDigits:2});
  const bindings = {...data, precioPrimera:money(data.primera), precioEstandar:money(data.estandar), precioPaquete:money(data.paquete), precioPorSesion:money(data.paquete/4), ahorro:money(data.estandar*4-data.paquete)};
  document.querySelectorAll('[data-content]').forEach(el => {
    const field=el.dataset.content;
    if (field==='titulo') {
      const match=String(data.titulo).match(/^(.*?\.)\s+(.+)$/);
      el.textContent=match?match[1]+' ':String(data.titulo);
      if(match){el.append(document.createElement('br'));const em=document.createElement('em');em.textContent=match[2];el.append(em);}
      return;
    }
    if (Object.hasOwn(bindings,field)) el.textContent=bindings[field];
  });
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const availableWhatsApp=/^\d{8,15}$/.test(data.whatsapp||'')?data.whatsapp:'';
  const phoneLabel=(digits)=>digits.length===11 && digits.startsWith('51')?'+51 '+digits.slice(2,5)+' '+digits.slice(5,8)+' '+digits.slice(8):'+'+digits;
  document.querySelectorAll('[data-whatsapp-link]').forEach(link=>{
    if(!availableWhatsApp){link.hidden=true;return;}
    link.href='https://wa.me/'+availableWhatsApp+'?text='+encodeURIComponent('Hola, PsicoMística Eleva. Quisiera información sobre sus sesiones.');
    link.querySelectorAll('[data-phone]').forEach(el=>el.textContent=phoneLabel(availableWhatsApp));
  });
  const toggle=document.querySelector('.menu-toggle'), menu=document.querySelector('#menu');
  toggle?.addEventListener('click',()=> {const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
  if (draft && !document.querySelector('#admin-form')) {
    const banner=document.createElement('div');banner.className='draft-banner';
    banner.append('Vista previa local de contenido · ');
    const edit=document.createElement('a');edit.href='admin.html';edit.textContent='Editar';banner.append(edit,' · ');
    const reset=document.createElement('button');reset.type='button';reset.textContent='Volver a versión publicada';reset.addEventListener('click',()=>{try{localStorage.removeItem(key)}catch{}location.reload()});banner.append(reset);
    document.body.prepend(banner);
  }
  const booking=document.getElementById('booking-form');
  if(booking){
    const service=document.getElementById('servicio'),plan=document.getElementById('plan');
    const params=new URLSearchParams(location.search);
    if([...service.options].some(o=>o.value===params.get('servicio'))) service.value=params.get('servicio');
    if([...plan.options].some(o=>o.value===params.get('plan'))) plan.value=params.get('plan');
    const message=document.getElementById('mensaje'), result=document.getElementById('booking-result'), contact=document.getElementById('contact-link'), status=document.getElementById('booking-status');
    const whatsapp=availableWhatsApp;
    const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email||'')?data.email:'';
    const box=document.getElementById('contact-status');
    if(whatsapp||email){box.querySelector('strong').textContent=whatsapp?'Consulta directa por WhatsApp':'Consulta directa por correo';box.querySelector('p').textContent='Prepara tu mensaje o consulta directamente. La cita se confirma por separado.';}
    else{box.querySelector('strong').textContent='Canal de contacto pendiente';box.querySelector('p').textContent='Puedes preparar y copiar el mensaje, pero aún no hay un canal habilitado.';}
    booking.addEventListener('submit',e=>{
      e.preventDefault();message.value='Hola, PsicoMística Eleva. Quisiera consultar disponibilidad para '+service.selectedOptions[0].text+' — '+plan.selectedOptions[0].text+'. ¿Podrían brindarme información sobre los horarios y condiciones? Gracias.';
      result.hidden=false;status.textContent='Mensaje preparado. No se ha enviado.';
      if(whatsapp){contact.href='https://wa.me/'+whatsapp+'?text='+encodeURIComponent(message.value);contact.textContent='Enviar por WhatsApp ↗';contact.hidden=false}
      else if(email){contact.href='mailto:'+email+'?subject='+encodeURIComponent('Consulta de disponibilidad')+'&body='+encodeURIComponent(message.value);contact.textContent='Abrir correo';contact.hidden=false}
    });
    const clearResult=()=>{result.hidden=true;status.textContent='';}; service.addEventListener('change',clearResult);plan.addEventListener('change',clearResult);
    document.getElementById('copy-message').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message.value);status.textContent='Mensaje copiado.';}catch{message.focus();message.select();status.textContent='Selecciona y copia el mensaje manualmente.';}});
  }
  const admin=document.getElementById('admin-form');
  if(admin){
    const status=document.getElementById('admin-status');
    Object.keys(initial).forEach(field=>{if(admin.elements[field]) admin.elements[field].value=data[field]??''});
    function readForm(){if(!admin.reportValidity()) return null;const values=Object.fromEntries(new FormData(admin));for(const field of ['primera','estandar','paquete']) values[field]=Number(values[field]);if(values.paquete>values.estandar*4){status.textContent='El paquete debe costar igual o menos que cuatro sesiones individuales.';return null;}return values;}
    admin.addEventListener('submit',e=>{e.preventDefault();const values=readForm();if(!values)return;try{localStorage.setItem(key,JSON.stringify(values));status.textContent='Vista previa guardada en este navegador. Abre Inicio para revisarla.';}catch{status.textContent='El navegador no permite guardar la vista previa. Descarga el archivo para conservarlo.';}});
    document.getElementById('export-content').addEventListener('click',()=>{const values=readForm();if(!values)return;const blob=new Blob(['window.ELEVA_CONTENT = '+JSON.stringify(values,null,2)+';\n'],{type:'text/javascript'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='contenido.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Archivo preparado para reemplazar js/contenido.js en GitHub. Aún no se publicó.';});
    document.getElementById('reset-content').addEventListener('click',()=>{if(!confirm('¿Descartar la vista previa y restaurar los datos publicados?'))return;try{localStorage.removeItem(key)}catch{}location.reload()});
  }
})();
