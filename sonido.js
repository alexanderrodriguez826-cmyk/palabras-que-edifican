// Síntesis en el dispositivo. Un solo contexto, creado en el primer gesto.
const sonido = (() => {
  let ctx, salida, ruido, ambiente, mudo=false;
  try {mudo=localStorage.getItem('rango3.mudo')==='1'} catch {}
  const boton=document.getElementById('sound');
  function estado(){
    boton.setAttribute('aria-label',mudo?'Activar sonido':'Silenciar');
    boton.querySelector('use').setAttribute('href',mudo?'#mute':'#audio');
    if(salida) salida.gain.setTargetAtTime(mudo?0:.55,ctx.currentTime,.02);
  }
  function nota(hz,hasta,dur,vol,ataque=.025,tipo='sine'){
    if(!ctx||mudo||document.hidden)return;
    const ahora=ctx.currentTime, g=ctx.createGain();
    const fuente=tipo==='ruido'?ctx.createBufferSource():ctx.createOscillator();
    let filtro;
    if(tipo==='ruido'){
      fuente.buffer=ruido;fuente.loop=true;
      filtro=ctx.createBiquadFilter();filtro.type='lowpass';
      fuente.connect(filtro);filtro.connect(g);
    } else {fuente.type=tipo;fuente.connect(g)}
    const f=(filtro||fuente).frequency;
    f.setValueAtTime(hz,ahora);f.exponentialRampToValueAtTime(hasta,ahora+dur);
    g.gain.setValueAtTime(.0001,ahora);
    g.gain.linearRampToValueAtTime(vol,ahora+ataque);
    g.gain.exponentialRampToValueAtTime(.0001,ahora+dur);
    g.connect(salida);fuente.start();fuente.stop(ahora+dur);
  }
  function activar(){
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio();salida=ctx.createGain();salida.gain.value=mudo?0:.55;salida.connect(ctx.destination);
        ruido=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
        const datos=ruido.getChannelData(0);
        for(let i=0;i<datos.length;i++)datos[i]=Math.random()*2-1;
        ambiente=ctx.createBufferSource();ambiente.buffer=ruido;ambiente.loop=true;
        const bajo=ctx.createBiquadFilter(), g=ctx.createGain();
        bajo.frequency.value=330;g.gain.value=.105;
        ambiente.connect(bajo);bajo.connect(g);g.connect(salida);ambiente.start();
        setInterval(()=>{
          if(Math.random()<.35)nota(1700+Math.random()*4000,290,.055,.045+Math.random()*.06,.002,'ruido');
        },95);
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{}
  }
  estado();
  boton.onclick=()=>{
    mudo=!mudo;estado();
    try{localStorage.setItem('rango3.mudo',mudo?'1':'0')}catch{}
  };
  document.addEventListener('click',activar,true);
  document.addEventListener('keydown',activar,true);
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});else activar();
  });
  return {
    metal(f){for(const k of [1,2.02,3.17])nota(f*k,f*k*.998,2.4,.165/k)},
    subir(){nota(160,3400,1.75,.48,1.5,'ruido');nota(47,114,1.63,.12,1.45)},
    estallar(){nota(2300,98,2.25,.58,.053,'ruido');nota(124,33,1.45,.53,.019)}
  };
})();
