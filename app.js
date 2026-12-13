'use strict';
const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog'), main = document.querySelector('main');
const biblia = [
  'Números 6:24-26','Jeremías 29:11','Isaías 41:10','Josué 1:9','Salmos 91:11',
  'Filipenses 1:6','Isaías 60:1','Sofonías 3:17','3 Juan 1:2','Efesios 3:20',
  'Salmos 37:4','Isaías 43:2','Deuteronomio 28:6','Proverbios 3:5-6','Romanos 8:28',
  '2 Timoteo 1:7','Salmos 23:1','Isaías 40:31','Juan 15:16','Hechos 1:8',
  'Romanos 15:13','Salmos 121:7-8','Filipenses 4:7','Efesios 3:16','Salmos 20:4'
];
const key = 'rango3.edifican.v1';
const nuevo = () => ({lista:[],ronda:[],turno:0,visto:false,cita:'',anterior:'',fin:false});
let datos=nuevo(), pagina='home', ocupado=false, bloqueo, offline=false;
let mensaje, regreso, visto=false;
const timers = new Set();
const despues = (ms,fn)=>{
  const id=setTimeout(()=>{timers.delete(id);fn()},ms);
  timers.add(id);
};
function detener(){
  for(const id of timers)clearTimeout(id);
  timers.clear();
}
function aviso(text){
  clearTimeout(mensaje); $('toast').textContent=text;
  mensaje=setTimeout(()=>$('toast').textContent='',3700);
}
function guardar(){
  try {
    if(datos.lista.length)localStorage.setItem(key,JSON.stringify(datos));
    else localStorage.removeItem(key);
  } catch {aviso('No se pudo guardar el avance. Mantén abierta esta ventana.')}
}
function nodo(tag,text,clase){
  const el=document.createElement(tag);
  el.textContent=text;
  if(clase)el.className=clase;
  return el;
}
function boton(text,fn,clase){
  const el=nodo('button',text,clase);el.onclick=fn;return el;
}
function mostrar(id){
  detener();
  if(dialog.open)dialog.close();
  $(pagina).hidden=true;pagina=id;
  document.body.dataset.view=id;
  document.body.classList.remove('lit','suspense');
  $(id).hidden=false;
  main.scrollTop=0;
  if(id==='home')arte.resize();
  arte.refresh();
  despues(560,arte.refresh);
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function destello(){
  arte.burst();sonido.estallar();
  if(!arte.reducido.matches)$('flash').animate([{opacity:.86},{opacity:0}],{duration:740,easing:'ease-out'});
}
function palabras(el,text,delay,step){
  el.replaceChildren();
  text.split(' ').forEach((w,i)=>{
    const span=nodo('span',w,'word');
    span.style.setProperty('--delay',(delay+step*i)+'ms');
    el.append(i?' ':'',span);
  });
}
for(const verse of document.querySelectorAll('.verse')){
  palabras(verse,'“Por lo cual, animaos unos a otros, y edificaos unos a otros, así como lo hacéis.”',verse.closest('#home')?960:320,105);
  verse.append(nodo('cite','1 Tesalonicenses 5:11 · RVR1960'));
}
// Ventanas modales nativas con foco confinado y confirmaciones para acciones sensibles.
function modal(titulo,...items){
  $('dialogTitle').textContent=titulo;
  $('content').replaceChildren(...items);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$('close').onclick=()=>dialog.close();
function confirmar(titulo,texto,accion,etiqueta='Continuar'){
  modal(titulo,nodo('p',texto),boton(etiqueta,()=>{dialog.close();accion()},'primary'),boton('Cancelar',()=>dialog.close()));
}
function entrada(multiple,valor,fn){
  const form=document.createElement('form'),input=document.createElement(multiple?'textarea':'input');
  const error=nodo('div','','error');
  error.setAttribute('role','status');
  input.placeholder=multiple?'Ana, José, Sara…':'Nombre';
  input.setAttribute('aria-label',multiple?'Lista de nombres':'Editar nombre');
  input.value=valor;input.autocomplete='off';
  form.append(input,error,nodo('button',multiple?'Agregar nombres':'Guardar','primary'));
  form.onsubmit=e=>{
    e.preventDefault();const msg=fn(input.value);
    if(msg){error.textContent=msg;input.focus()}else dialog.close();
  };
  modal(multiple?'Pegar lista':'Editar participante',nodo('p',multiple?'Escribe un nombre por línea o sepáralos con comas.':'Cada participante debe tener un nombre distinto.'),form);
  input.focus();input.select();
}
// La inspiración no altera el turno, incluso al reproducirla desde el menú.
function inspirar(volver){
  regreso=volver;visto=true;
  try{sessionStorage.setItem('rango3.inspiracion','1')}catch{}
  const el=$('inspire'), metals=$('metals');
  el.className='';metals.className='';
  metals.innerHTML='<span></span> <span class="gold">de oro…</span><br><span></span> <span class="silver">de plata.</span>';
  const [a,oro,,b,plata]=metals.children;
  palabras(a,'Dios no pide vasos',650,390);
  palabras(b,'…ni',3230,0);
  oro.style.opacity=plata.style.opacity=0;
  mostrar('inspire');
  if(arte.reducido.matches){
    oro.style.opacity=plata.style.opacity=1;el.className='peak credit done';document.body.classList.add('lit');return;
  }
  for(const [metal,ms,hz] of [[oro,2230,523],[plata,3690,784]]){
    despues(ms,()=>{
      metal.style.opacity=1;
      metal.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],650);
      sonido.metal(hz);
    });
  }
  despues(5100,()=>{
    metals.className='crack';
    for(const s of [oro,plata]){
      const r=s.getBoundingClientRect();
      for(let i=0;i<10;i++)arte.burst(r.x+r.width*i/10,r.y+r.height*.6,15,true);
    }
  });
  despues(6350,()=>{
    metals.classList.add('faded');el.classList.add('peak');document.body.classList.add('lit');
    destello();arte.refresh();
  });
  despues(7500,()=>{el.classList.add('credit');arte.refresh()});
  despues(9800,()=>el.classList.add('done'));
}
$('inspire').onclick=e=>{
  if(e.target.closest('#continue')||!$('inspire').classList.contains('done'))regreso();
};
$('start').onclick=()=>visto?registro():inspirar(registro);
function registro(){
  $('find').value='';$('name').value='';
  mostrar('register');chips();
}
function limpiar(s){return s.replace(/[\u200B-\u200D\uFEFF]/g,'').trim().replace(/\s+/g,' ')}
function agregar(texto,lote=false){
  const lista=datos.lista, set=new Set(lista.map(clave));
  let repetidos=0,agregados=0;
  for(const nombre of (lote?texto.split(/[,\n\r]+/):[texto]).map(limpiar)){
    if(!clave(nombre))continue;
    if(set.has(clave(nombre))){repetidos++;continue}
    lista.push(nombre);set.add(clave(nombre));agregados++;
  }
  if(!agregados&&!repetidos)return 'Escribe al menos un nombre.';
  if(repetidos&&!lote)return 'Ese nombre ya está en la lista.';
  if(repetidos)aviso(repetidos===1?'Se omitió 1 nombre repetido.':'Se omitieron '+repetidos+' nombres repetidos.');
  $('find').value='';chips();guardar();$('chips').scrollTop=$('chips').scrollHeight;
}
$('addForm').onsubmit=e=>{
  e.preventDefault();const error=agregar($('name').value);
  if(error)aviso(error);else $('name').value='';
  $('name').focus();$('name').select();
};
$('paste').onclick=()=>entrada(true,'',t=>agregar(t,true));
$('find').oninput=chips;
function chips(){
  const n=datos.lista.length, q=clave($('find').value), fragment=document.createDocumentFragment();
  $('count').textContent=n+(n===1?' participante':' participantes');
  datos.lista.forEach((nombre,i)=>{
    if(!clave(nombre).includes(q))return;
    const chip=nodo('div','','chip');
    const editar=boton(nombre,()=>entrada(false,nombre,t=>{
      t=limpiar(t);
      if(!clave(t))return 'Escribe un nombre.';
      if(datos.lista.some((s,k)=>i!==k&&clave(s)===clave(t)))return 'Ese nombre ya está en la lista.';
      datos.lista[i]=t;guardar();chips();
    }));
    editar.setAttribute('aria-label','Editar '+nombre);
    const quitar=boton('×',()=>{datos.lista.splice(i,1);chips();guardar()});
    quitar.setAttribute('aria-label','Quitar '+nombre);
    chip.append(editar,quitar);fragment.append(chip);
  });
  if(!fragment.childNodes.length)fragment.append(nodo('p',n?'No hay coincidencias.':'Agrega al menos 3 personas para formar la cadena.','empty'));
  $('chips').replaceChildren(fragment);
}
function sorteo(){
  if(datos.lista.length<3){aviso('Agrega al menos 3 participantes para comenzar.');return}
  datos={...nuevo(),lista:datos.lista,ronda:sortear(datos.lista)};
  guardar();turno();
}
$('draw').onclick=sorteo;
function turno(){
  ocupado=false;
  const {ronda,turno:i,visto}=datos;
  $('step').textContent='Bendición '+(i+1)+' de '+ronda.length;
  $('fuse').style.width=100*(i+1)/ronda.length+'%';
  $('turn').replaceChildren('Turno de: ',nodo('strong',ronda[i]));
  $('reveal').hidden=!visto;$('waiting').hidden=visto;
  mostrar('round');
  if(visto)resultado(true);
}
function encender(){
  if(ocupado||datos.visto||pagina!=='round'||dialog.open)return;
  ocupado=true;$('settings').disabled=true;
  document.body.classList.add('suspense');
  if(!arte.reducido.matches)sonido.subir();
  despues(arte.reducido.matches?150:1500,()=>{
    datos.visto=true;guardar();
    document.body.classList.remove('suspense');
    if(!arte.reducido.matches){try{navigator.vibrate?.([55,45,100])}catch{}}
    destello();resultado(false);
  });
}
$('ignite').onclick=encender;
document.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.repeat||dialog.open||pagina!=='round'||datos.visto||e.target.closest('nav'))return;
  e.preventDefault();encender();
});
function ajustar(){
  const el=$('recipient');
  if(pagina!=='round'||!datos.visto||!el.firstChild)return;
  const width=el.clientWidth, pen=document.createElement('canvas').getContext('2d');
  pen.font='800 100px Cinzel';
  const medida=pen.measureText(el.textContent.toUpperCase()).width+el.childNodes.length*3;
  el.style.fontSize=Math.max(23,Math.min(140,innerHeight*.132,95*width/Math.max(1,medida)))+'px';
}
window.addEventListener('resize',ajustar);
document.fonts.ready.then(ajustar);
function resultado(restaurado){
  const nombre=destino(datos.ronda,datos.turno);
  $('waiting').hidden=true;$('reveal').hidden=false;
  const el=$('recipient');el.replaceChildren();
  main.scrollTop=0;
  const partes=typeof Intl.Segmenter==='function'?
    Array.from(new Intl.Segmenter('es',{granularity:'grapheme'}).segment(nombre),s=>s.segment):[...nombre];
  for(const [i,letra] of partes.entries()){
    const span=nodo('span',letra,'burn');
    span.style.setProperty('--delay',(restaurado?0:i*Math.min(85,850/partes.length))+'ms');
    el.append(span);
  }
  el.setAttribute('aria-label',nombre);
  ajustar();
  $('blessing').textContent='🔥 Te tocó bendecir a '+nombre;
  $('ref').textContent=datos.cita;
  $('next').firstChild.textContent=datos.turno===datos.ronda.length-1?'Finalizar ':'Siguiente turno ';
  $('next').disabled=!restaurado;
  if(!restaurado) {
    const r=el.getBoundingClientRect();
    for(let i=0;i<8;i++)arte.burst(r.x+r.width*(.24+.52*i/7),r.bottom-4,5);
  }
  $('settings').disabled=false;
  ocupado=false;arte.refresh();
  despues(arte.reducido.matches?30:850,()=>{$('next').disabled=false;arte.refresh()});
}
$('idea').onclick=()=>{
  const opciones=biblia.filter(s=>s!==datos.anterior);
  datos.cita=datos.anterior=opciones[aleatorio(opciones.length)];
  $('ref').textContent=datos.cita;guardar();arte.refresh();
};
$('next').onclick=()=>{
  if(!datos.visto||ocupado||pagina!=='round')return;
  if(datos.turno===datos.ronda.length-1){
    datos.fin=true;guardar();finalizar();return;
  }
  datos.turno++;datos.visto=false;datos.cita='';guardar();turno();
};
function finalizar(){
  mostrar('finish');destello();
  despues(600,()=>arte.burst(innerWidth/2,innerHeight*.25));
  despues(3900,arte.refresh);
}
function resumen(){
  const frag=document.createDocumentFragment();
  datos.ronda.forEach((nombre,i)=>{
    const fila=nodo('div','','row');
    fila.append(nodo('span',nombre),' → ',nodo('span',destino(datos.ronda,i)));
    frag.append(fila);
  });
  modal('Resumen de bendiciones',frag);
}
function reiniciar(){
  confirmar('¿Nuevo sorteo?','Se conservarán los nombres y se reemplazará la cadena actual.',sorteo,'Realizar sorteo');
}
function borrar(){
  confirmar('¿Empezar de cero?','Se borrarán los nombres y el avance guardado en este dispositivo.',()=>{
    datos=nuevo();guardar();mostrar('home');
  },'Empezar de cero');
}
$('summary').onclick=resumen;$('again').onclick=reiniciar;$('clear').onclick=borrar;
function volver(){
  if(datos.fin)finalizar();else if(datos.ronda.length)turno();else registro();
}
$('settings').onclick=()=>{
  const anterior=pagina, items=[];
  if(pagina==='inspire')items.push(boton('Saltar inspiración',regreso));
  if(pagina!=='inspire')items.push(boton('Ver «Vasos rendidos»',()=>inspirar(anterior==='home'?()=>mostrar('home'):volver)));
  items.push(boton('Editar participantes',()=>{
    if(!datos.ronda.length){registro();return}
    confirmar('¿Editar participantes?','Para cambiar los nombres se descartará la cadena actual.',()=>{
      datos={...nuevo(),lista:datos.lista};guardar();registro();
    },'Editar lista');
  }));
  if(datos.ronda.length)items.push(boton('Reiniciar el sorteo',reiniciar),boton('Ver resumen',()=>{
    if(datos.fin)resumen();else confirmar('¿Revelar toda la cadena?','Se verán también las bendiciones de los próximos turnos.',resumen,'Ver resumen');
  }));
  if(datos.lista.length)items.push(boton('Empezar de cero',borrar));
  items.push(nodo('small',offline?'Lista para usar sin conexión':'Sin conexión aún no confirmada'));
  modal('Menú',...items);
};
// Pantalla completa y bloqueo de suspensión opcionales en algunos dispositivos.
$('full').onclick=async()=>{
  const root=document.documentElement;
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{aviso('Para usar toda la pantalla, abre la aplicación desde el inicio del dispositivo.')}
};
async function mantener(){
  if(!navigator.wakeLock||document.hidden||bloqueo&&!bloqueo.released)return;
  try{bloqueo=await navigator.wakeLock.request('screen')}catch{}
}
document.addEventListener('click',mantener);
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('paused',document.hidden);
  if(!document.hidden)mantener();
});
mantener();
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
    offline=true;
    if(dialog.open&&$('content').querySelector('small'))$('content').querySelector('small').textContent='Lista para usar sin conexión';
  }).catch(()=>aviso('No se completó la descarga sin conexión. Vuelve a abrir con internet.'));
}
try{
  visto=sessionStorage.getItem('rango3.inspiracion')==='1';
  const guardado=JSON.parse(localStorage.getItem(key));
  if(guardado?.lista?.length){
    datos=guardado;
    const retomar=()=>{
      modal('¿Continuar la dinámica donde quedó?',
        nodo('p',datos.lista.length+' participantes · '+(datos.fin?'Dinámica terminada':datos.ronda.length?'Bendición '+(datos.turno+1)+' de '+datos.ronda.length:'Registro en curso')),
        boton('Continuar',volver,'primary'),boton('Empezar de cero',()=>{
          modal('¿Empezar de cero?',nodo('p','Se perderán la lista y el avance anteriores.'),
            boton('Borrar y comenzar',()=>{datos=nuevo();guardar();dialog.close()},'primary'),boton('Cancelar',retomar));
        }));
    };
    retomar();
    dialog.addEventListener('close',function pendiente(){
      if(pagina==='home'&&datos.lista.length)retomar();
      else dialog.removeEventListener('close',pendiente);
    });
  }
}catch{aviso('No se pudo recuperar la sesión anterior.')}

