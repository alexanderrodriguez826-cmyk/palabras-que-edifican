// Paisaje procedural. Se conserva en un lienzo estático entre rotaciones.
const arte = (() => {
  const $ = id => document.getElementById(id);
  const sky = $('sky'), canvas = $('embers'), ctx = canvas.getContext('2d');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const {min,max,sin,cos,abs,pow,exp,floor,random} = Math;
  const sat = v => min(1,max(0,v));
  const blend = (a,b,t) => a+(b-a)*t;
  const smooth = v => v*v*(3-2*v);
  let seed = 19387;
  const rand = () => (seed = (seed*16807)%2147483647)/2147483647;
  const field = Float32Array.from({length:65536},rand);
  function noise(x,y) {
    const i=floor(x), j=floor(y), a=smooth(x-i), b=smooth(y-j), k=i+256*j;
    return blend(blend(field[k&65535],field[(k+1)&65535],a),
      blend(field[(k+256)&65535],field[(k+257)&65535],a),b);
  }
  function cloud(x,y,n=7) {
    let v=0, a=.49;
    for(let i=0;i<n;i++) {
      v+=noise(x,y)*a;
      const p=x*1.68+y*1.22;
      y=y*1.68-x*1.22+18; x=p+11; a*=.52;
    }
    return v;
  }
  function ramp(stops,n=768) {
    return Array.from({length:n},(_,i)=>{
      const t=i/(n-1)*(stops.length-1), k=min(stops.length-2,floor(t));
      return stops[k].map((v,j)=>blend(v,stops[k+1][j],t-k));
    });
  }
  const palette=ramp([[7,4,4],[18,7,5],[39,11,6],[75,17,5],[131,28,4],[193,49,4],[244,83,8],[255,141,29],[255,201,86],[255,240,174]]);
  let w,h,portrait,base,center,size;
  function landscape() {
    const scale=min(1.4,1660/w,1460/h,Math.sqrt(1510000/(w*h)));
    const W=sky.width=Math.round(w*scale), H=sky.height=Math.round(h*scale);
    const c=sky.getContext('2d'), img=c.createImageData(W,H), d=img.data;
    center=portrait?.5:.765;
    base=portrait?(h-$('home').querySelector('.hero').offsetHeight-h*.05)/h-.04:.666;
    if(portrait) base=max(.18,min(base,.38));
    size=portrait?min(base*h*.81,w*.53):min(h*.463,w*.339);
    const cx=W*center, cy=H*base, unit=size*scale;
    // Nubes fractales, halo de amanecer y haces de luz entre la bruma.
    for(let j=0;j<H;j++) {
      const y=(j-cy)/unit;
      for(let i=0;i<W;i++) {
        let x=(i-cx)/unit;
        const offset=4*(j*W+i);
        const mask=portrait?sat((.49-y)*1.9):sat((x+1.9)*.85);
        let v=0;
        if(mask>0){
          const r=Math.sqrt(x*x*.76+(y+.21)**2);
          const f=cloud(x*1.45+43,y*2.3+9,4);
          const m=cloud(x*2.4+f*2+36,y*3.9+f*1.8+21);
          const puff=(.52-m)*1.17+(.51-f)*.61;
          const a=Math.atan2(x,-y-.13);
          const beams=noise(27*a,4)*.075 + noise(11*a,7)*.095;
          v=(1.03-r*.69+beams+puff*sat(r*2.6)+.07*exp(-r*7));
          v*=mask;
          v+=.075*(rand()-.5)*sat(v+.12);
        }
        const rgb=palette[floor(sat(v)*767)];
        d[offset]=rgb[0]+3; d[offset+1]=rgb[1]+1; d[offset+2]=rgb[2]; d[offset+3]=255;
      }
    }
    c.putImageData(img,0,0);
    // Crestas lejanas y riscos a contraluz. Las caras iluminadas miran a la cruz.
    for(let layer=0;layer<6;layer++) {
      const ridge=[];
      for(let i=0;i<W;i++){
        let x=(i-cx)/unit;
        const rock=cloud(x*2.45,82+layer*10,9)-.5;
        const jagged=.024*(noise(x*96,layer*3)-.5)+.013*(rand()-.5);
        const rise=layer===3?min(.58,abs(x)*.62)*(.9+rock)-.038*exp(-x*x*25):
          .16+layer*.1-abs(x)*(.32+layer*.035)+.105*sin(x*4+layer*2);
        ridge.push(floor(cy+unit*(rise+rock*(layer===3?.32:.55)+jagged)));
      }
      for(let i=0;i<W;i++){
        const x=(i-cx)/unit, start=ridge[i], sign=x<0?1:-1;
        const light=sat(1.08-abs(x)*.6);
        for(let j=max(0,start);j<H;j++){
          const depth=(j-start)/unit;
          const slope=(ridge[min(W-1,max(0,i+sign*5))]-start)/6;
          let v=0;
          if (depth<.68 && light>0){
            const stone=cloud(x*21+layer,(j-cy)*35/unit+sign*x*14,5);
            const vein=pow(sat((stone-.4)*2.8),3);
            v=light*((.63-layer*.145)*exp(-depth*4)+
             (vein*.53+.09*rand())*sat(.45+slope)*exp(-depth*6));
            if(j===start) v+=light*rand()*.4;
            if(layer===3) v*=.74;
          }
          const color=palette[floor(sat(v)*767)];
          c.fillStyle='rgb('+floor(color[0])+','+floor(color[1])+','+floor(color[2])+')';
          if(v<=0){c.fillStyle='#090504';c.fillRect(i,j,1,H-j);break}
          c.fillRect(i,j,1,1);
        }
      }
    }
    // Madera irregular con vetas, cantos encendidos y cuerdas en la unión.
    c.save(); c.translate(cx,cy); c.scale(unit,unit); c.rotate(-.047);
    function wood(x,y,b,l,angle) {
      c.save(); c.translate(x,y); c.rotate(angle);
      c.beginPath(); c.moveTo(-b/2,0);
      for(let k=0;k<=48;k++) c.lineTo(-b/2+rand()*.005,-l*k/48);
      for(let k=0;k<=12;k++) c.lineTo(-b/2+b*k/12,-l+rand()*.008);
      for(let k=48;k>=0;k--) c.lineTo(b/2-rand()*.005,-l*k/48);
      c.closePath(); c.fillStyle='#100502';c.fill();c.clip();
      for(let i=0;i<490;i++){
        const a=(rand()-.5)*b,q=-rand()*l;
        c.strokeStyle=rand()>.85?'#b94e132e':'#02000099';c.lineWidth=.0005+.003*rand();
        c.beginPath();c.moveTo(a,q);c.lineTo(a+.003*(rand()-.5),q+rand()*.24);c.stroke();
      }
      for(let k=0;k<90;k++){
        c.fillStyle='rgba(255,130,23,'+rand()*.76+')'; c.fillRect(-b/2,-l*k/90,.003+rand()*.007,l/85);
        c.fillStyle='#ff6e004f';c.fillRect(b/2-.006,-l*k/90,.006,l/80);
      }
      c.restore();
    }
    wood(0,.07,.086,1.07,0);
    wood(-.32,-.695,.076,.635,Math.PI/2);
    for(let k=-3;k<=3;k++){
      c.lineWidth=.005;c.strokeStyle=k%2?'#491c0a':'#190702';
      c.beginPath();c.moveTo(-.052,-.646+k*.006);c.lineTo(.052,-.741+k*.006);c.stroke();
    }
    c.restore();
    const shade=c.createLinearGradient(0,0,portrait?0:W,portrait?H:0);
    if(portrait){
      shade.addColorStop(0,'#09040277');shade.addColorStop(base*.45,'#0000');shade.addColorStop(base,'#0000');
      shade.addColorStop(base+.13,'#0e0503cc');shade.addColorStop(1,'#10050399');
    } else {
      shade.addColorStop(0,'#090403e6');shade.addColorStop(.28,'#0e0404a8');shade.addColorStop(.46,'#14050291');
      shade.addColorStop(.73,'#0000');shade.addColorStop(1,'#0c040370');
    }
    c.fillStyle=shade;c.fillRect(0,0,W,H);
  }
  // Textura térmica de baja resolución y partículas aditivas para la llama.
  const flame=ramp([[105,0,0,0],[198,12,0,44],[255,43,0,185],[255,105,0,246],[255,183,8,255],[255,237,104,255],[255,255,230,255]]);
  let lean=0, target=0;
  const tongues=[];
  function fire(el,t,boost,final){
    const c=el.getContext('2d');
    if(el.width!==164){el.width=164;el.height=192}
    const frame=c.createImageData(164,192), p=frame.data;
    lean+=(target-lean)*.13;
    const pulse=1+.045*sin(t*3);
    for(let j=0;j<190;j++){
      const y=(177-j)/155;
      for(let i=0;i<164;i++){
        const x=(i-82)/73-lean*y*y;
        const n=noise(x*3+9,y*3-t*2)-.5;
        const s=x+.44*n*y+.1*sin(y*8-t*3)*y;
        const m=cloud(6*s+17,3*y-t*2.5,4);
        const curve=abs(s)*1.52+pow(abs(y-.21),1.4)*1.28;
        let heat=(.73+.46*n+1.04*(m-.48)-curve/pulse+boost*.085+(final?.15:0))*1.24;
        heat*=sat((y+.076-abs(s)*.18)*9)*sat((1.12-y)*4)*sat((1-abs(x))*6);
        const rgb=flame[floor(sat(heat)*767)],k=(j*164+i)*4;
        p[k]=rgb[0];p[k+1]=rgb[1];p[k+2]=rgb[2];p[k+3]=rgb[3];
      }
    }
    c.putImageData(frame,0,0); c.globalCompositeOperation='lighter';
    for(let i=0;i<5+boost*6;i++) tongues.push({life:0,x:(random()-.5)*52,s:random()*2+1.6,r:random()*11+5});
    for(let i=tongues.length-1;i>=0;i--){
      const a=tongues[i],v=a.life/140;
      const x=82+a.x*(1-v)+sin(a.life*.08+t*3)*v*20+lean*v*v*65,y=171-a.life;
      const g=c.createRadialGradient(x,y,0,x,y,a.r);
      g.addColorStop(0,'rgba(255,115,11,'+(1-v)*.6+')');g.addColorStop(1,'rgba(255,46,0,0)');
      c.fillStyle=g;c.fillRect(x-a.r,y-a.r,a.r*2,a.r*2);
      a.life+=a.s;if(a.life>=140) tongues.splice(i,1);
    }
    c.globalCompositeOperation='source-over';
  }
  const dots=[], sparks=[], textEdges=[];
  function particle(fall=false){
    return {x:random()*w,y:random()*h,s:.45+random()**3*2.7,v:12+random()*74,phase:random()*8,fall};
  }
  function burst(x=w/2,y=h*.55,n=170,ash=false){
    if(reducido.matches) return;
    for(let i=0;i<n;i++){
      const a=random()*Math.PI*2,s=random()*(ash?80:520);
      sparks.push({x,y,u:cos(a)*s,v:sin(a)*s-(ash?5:125),ttl:.55+random()*1.65,s:random()*2.6+.6,ash});
    }
  }
  // Localizar el contorno de las letras una sola vez, no en cada fotograma.
  function edges(){
    textEdges.length=0;
    const root=document.querySelector('section:not([hidden])');
    if(!root || reducido.matches)return;
    const mask=document.createElement('canvas'), pen=mask.getContext('2d',{willReadFrequently:true});
    for(const el of root.querySelectorAll('.burn')){
      const r=el.getBoundingClientRect(),css=getComputedStyle(el),fs=parseFloat(css.fontSize);
      if(!r.width||r.height>fs*1.6||fs<24||css.visibility==='hidden')continue;
      mask.width=Math.ceil(r.width);mask.height=Math.ceil(r.height);
      pen.font=css.fontWeight+' '+fs+'px Cinzel';
      pen.letterSpacing=css.letterSpacing;pen.textAlign='center';pen.textBaseline='alphabetic';
      pen.fillText(el.textContent.toUpperCase(),r.width/2,r.height*.82,r.width);
      const data=pen.getImageData(0,0,mask.width,mask.height).data;
      for(let x=1;x<mask.width;x+=2){
        for(let y=0;y<mask.height;y++){
          if(data[(y*mask.width+x)*4+3]>125){
            textEdges.push([r.left+x,r.top+y+$('home').parentElement.scrollTop,fs]);
            break;
          }
        }
      }
    }
  }
  const glow=document.createElement('canvas');glow.width=glow.height=48;
  const gc=glow.getContext('2d'),gradient=gc.createRadialGradient(24,24,0,24,24,24);
  gradient.addColorStop(0,'#ffcf5f');gradient.addColorStop(.16,'#ff7100');gradient.addColorStop(.45,'#ff37005c');gradient.addColorStop(1,'#ff260000');
  gc.fillStyle=gradient;gc.fillRect(0,0,48,48);
  let last=0,quality=1,slow=0,raf;
  function draw(time){
    if(document.hidden)return;
    const reduced=reducido.matches, t=reduced?1:time/1000, dt=min(.05,(time-last)/1000);
    last=time;const view=document.body.dataset.view;
    const end=view==='finish', active=view==='round'&&!$('waiting').hidden;
    const boost=Number(document.body.classList.contains('suspense'))+Number(abs(target)>.1);
    if(dt>.024)slow++;else slow=max(0,slow-1);
    if(slow>20){quality=max(.38,quality-.15);slow=0}
    ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
    const amount=dots.length*quality*(reduced?.19:view==='inspire'&&!document.body.classList.contains('lit')?.08:1);
    for(let k=0;k<amount;k++){
      const p=dots[k];
      if(!reduced){
        p.y+=(end?1.8:-1)*p.v*dt;p.x+=(sin(t+p.phase)*17+14)*dt;
        if(p.y<-12||p.y>h+12||p.x>w+10){dots[k]=particle();dots[k].y=end?-8:h+8}
      }
      const b=p.s*(.75+.29*sin(p.phase+t*2.8)), size=b*8;
      ctx.globalAlpha=(.38+.54*abs(sin(p.phase+t*1.7)))*(view==='home'?.33+.67*p.y/h:.66);
      ctx.drawImage(glow,p.x-size/2,p.y-size/2,size,size);
      ctx.fillStyle=k%3?'#ff6320':'#ffba39';
      ctx.beginPath();ctx.ellipse(p.x,p.y,b*.46,b*1.36,.45+p.phase*.09,0,7);ctx.fill();
    }
    if(!reduced){
      const sy=document.querySelector('main').scrollTop;
      for(let k=0;k<textEdges.length;k+=quality<.65?2:1){
        const [x,y,f]=textEdges[k],q=noise(x*.12,t*5+y)*noise(x*.03-t*2,y)*1.65;
        if(q<.22)continue;
        const l=q*q*f*.27;
        ctx.globalAlpha=min(.82,q*.74);
        ctx.drawImage(glow,x-4+sin(t*7+x*.25)*l*.18,y-sy-l*.89,8,l*1.65+6);
        if(random()<.0008)sparks.push({x,y:y-sy,v:-30-random()*60,u:random()*35-17,ttl:.68,s:1.4,ash:false});
      }
    }
    if(active||end){
      const el=active?$('fire'):$('column'),r=el.getBoundingClientRect();
      fire(el,t,boost,end);
      if(!reduced && random()<.32+boost)burst(r.left+r.width*.5,r.top+r.height*.69,1+boost*2);
    }
    for(let k=sparks.length-1;k>=0;k--){
      const p=sparks[k];p.ttl-=dt;
      p.x+=p.u*dt;p.y+=p.v*dt;p.v+=dt*(p.ash?235:105);p.u*=.975;
      ctx.globalAlpha=sat(p.ttl);
      if(p.ash){ctx.fillStyle='#a59074';ctx.fillRect(p.x,p.y,p.s,p.s)}
      else ctx.drawImage(glow,p.x-p.s*3,p.y-p.s*3,p.s*6,p.s*6);
      if(p.ttl<=0)sparks.splice(k,1);
    }
    ctx.globalAlpha=1;
    if(!reduced)raf=requestAnimationFrame(draw);
  }
  function refresh(){
    edges();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
  }
  function resize(){
    w=innerWidth;h=innerHeight;portrait=w<=h;
    const ratio=min(devicePixelRatio,1.6,Math.sqrt(2300000/(w*h)));
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    dots.length=0;
    const cap=navigator.hardwareConcurrency<=4?135:270;
    for(let i=0;i<min(cap,65+w*h/6200);i++)dots.push(particle());
    if(document.body.dataset.view==='home'||sky.width===300)landscape();
    refresh();
  }
  $('ignite').addEventListener('pointermove',e=>{
    const r=$('fire').getBoundingClientRect();
    target=(e.clientX-r.left)/r.width-.5;
  });
  for(const evt of ['pointerleave','pointerup','pointercancel'])$('ignite').addEventListener(evt,()=>target=0);
  let timer;
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,125)});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();else cancelAnimationFrame(raf)});
  reducido.addEventListener('change',refresh);
  document.fonts.ready.then(resize);
  return {resize,refresh,burst,reducido};
})();
