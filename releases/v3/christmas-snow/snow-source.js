(() => {
// A small bevelled ice mesh, projected into transparent canvases.
const IceCrystal=(()=>{
 const verts=[],faces=[];
 function face(indices){const a=indices[0]*3,b=indices[1]*3,c=indices[2]*3,ux=verts[b]-verts[a],uy=verts[b+1]-verts[a+1],uz=verts[b+2]-verts[a+2],vx=verts[c]-verts[a],vy=verts[c+1]-verts[a+1],vz=verts[c+2]-verts[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);faces.push({indices,nx:nx/l,ny:ny/l,nz:nz/l})}
 function prism(outer,inner,thickness,bevel){const n=outer.length,start=verts.length/3;for(const[ring,z]of [[outer,thickness/2-bevel],[inner,thickness/2],[outer,-thickness/2+bevel],[inner,-thickness/2]])for(const[x,y]of ring)verts.push(x,y,z);face(Array.from({length:n},(_,i)=>start+n+i));face(Array.from({length:n},(_,i)=>start+4*n-1-i));for(let i=0;i<n;i++){const j=(i+1)%n;face([start+i,start+j,start+n+j,start+n+i]);face([start+2*n+i,start+2*n+j,start+j,start+i]);face([start+3*n+i,start+3*n+j,start+2*n+j,start+2*n+i])}}
 function bar(x,y,angle,length,width,thickness){const co=Math.cos(angle),si=Math.sin(angle),b=Math.min(.20,width*.22);const ring=(lo,hi,w)=>[[lo,-w],[hi,-w],[hi,w],[lo,w]].map(([u,v])=>[x+u*co-v*si,y+u*si+v*co]);prism(ring(0,length,width/2),ring(b,length-b,width/2-b),thickness,b)}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;bar(Math.cos(a)*.6,Math.sin(a)*.6,a,9,1.3,1.5);for(const sign of[-1,1])bar(Math.cos(a)*5.1,Math.sin(a)*5.1,a+sign*Math.PI*.27,3.1,.85,1.15)}
 const hex=r=>Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r]);prism(hex(1.55),hex(1.30),1.7,.22);
 const mesh=new Float32Array(verts),palette=Array.from({length:96},(_,i)=>{const s=i/95;return `rgb(${Math.round(147+108*s)},${Math.round(177+78*s)},${Math.round(204+51*s)})`}),sortDepth=(a,b)=>a.z-b.z;
 function create(canvas,diameter,phase,side,depth){const scale=Math.min(2,devicePixelRatio||1),px=Math.ceil(diameter*scale);canvas.width=canvas.height=px;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;return{canvas,ctx,px,phase,side,depth,world:new Float32Array(mesh.length),screen:new Float32Array(mesh.length/3*2),faces:faces.map(f=>({...f,z:0,color:0})),visible:[],matrix:new Float32Array(9),period:7400+depth*1800}}
 function draw(o,time,pose){const t=time/o.period*Math.PI*2+o.phase,rx=pose?.pitch??(32*Math.sin(t+1.2)),ry=pose?.yaw??(o.side*(22+o.depth*9)+64*Math.sin(t)),rz=pose?.roll??(7*Math.sin(t*.7+.4));const x=rx*Math.PI/180,y=ry*Math.PI/180,z=rz*Math.PI/180,cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),m=o.matrix;
  m[0]=cz*cy;m[1]=cz*sy*sx-sz*cx;m[2]=cz*sy*cx+sz*sx;m[3]=sz*cy;m[4]=sz*sy*sx+cz*cx;m[5]=sz*sy*cx-cz*sx;m[6]=-sy;m[7]=cy*sx;m[8]=cy*cx;
  const lift=pose?0:1.1*Math.sin(t-.3),w=o.world,p=o.screen;for(let i=0,j=0;i<mesh.length;i+=3,j+=2){const ax=mesh[i],ay=mesh[i+1],az=mesh[i+2],wx=m[0]*ax+m[1]*ay+m[2]*az,wy=m[3]*ax+m[4]*ay+m[5]*az,wz=m[6]*ax+m[7]*ay+m[8]*az+lift,k=50/(50-wz);w[i]=wx;w[i+1]=wy;w[i+2]=wz;p[j]=wx*k;p[j+1]=-wy*k}
  o.visible.length=0;for(const f of o.faces){const nx=m[0]*f.nx+m[1]*f.ny+m[2]*f.nz,ny=m[3]*f.nx+m[4]*f.ny+m[5]*f.nz,nz=m[6]*f.nx+m[7]*f.ny+m[8]*f.nz;let ax=0,ay=0,az=0;for(const i of f.indices){ax+=w[i*3];ay+=w[i*3+1];az+=w[i*3+2]}const n=f.indices.length;ax/=n;ay/=n;az/=n;if(nx*-ax+ny*-ay+nz*(50-az)<=0)continue;const diffuse=Math.max(0,nx*-.38+ny*.50+nz*.778),spec=Math.pow(Math.max(0,nx*-.20+ny*.26+nz*.945),22),light=clampIce(.31+.65*diffuse+.24*spec,0,1);f.z=az;f.color=Math.round(light*95);o.visible.push(f)}
  o.visible.sort(sortDepth);const c=o.ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.px,o.px);const s=o.px/28;c.setTransform(s,0,0,s,o.px/2,o.px/2);for(const f of o.visible){c.beginPath();const ii=f.indices;c.moveTo(p[ii[0]*2],p[ii[0]*2+1]);for(let k=1;k<ii.length;k++)c.lineTo(p[ii[k]*2],p[ii[k]*2+1]);c.closePath();c.fillStyle=palette[f.color];c.fill()}
 }
 const clampIce=(v,a,b)=>Math.min(b,Math.max(a,v));return{create,draw,geometry:{vertices:mesh.length/3,faces:faces.length}};
})();

  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const num=(el,key,fallback,min,max)=>clamp(Number(el.getAttribute(key))||fallback,min,max);
  const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  class ChristmasSnow extends HTMLElement {
    static observedAttributes=['density','speed','wind','size','motion-blur','paused'];
    constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>:host{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;background:transparent;contain:layout paint}.field{position:absolute;inset:0;background:transparent}.flake{position:absolute;top:0;left:0;border-radius:50%;background:#fff;pointer-events:none}.crystal{background:transparent;border-radius:0;perspective:90px;perspective-origin:50% 50%}.crystal-plane{display:block;width:100%;height:100%;transform-origin:50% 50%;backface-visibility:visible}.flake svg{display:block;width:100%;height:100%}.glow-point{background:transparent}.light-core{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#fffef9 15%,rgba(var(--light-rgb),.95) 38%,rgba(var(--light-rgb),0) 75%);filter:blur(.25px)}.glow-point[data-tone="pale-warm"] .light-halo{width:1000%;height:1000%;background:radial-gradient(circle,rgba(var(--light-rgb),.70) 0%,rgba(var(--light-rgb),.36) 18%,rgba(var(--light-rgb),.10) 42%,rgba(var(--light-rgb),0) 72%)}.glow-point[data-tone="pale-warm"] .light-core{background:radial-gradient(circle,#fff5d6 12%,#ffd184 36%,rgba(var(--light-rgb),.75) 55%,rgba(var(--light-rgb),0) 78%)}.crystal-solid{display:block;width:100%;height:100%}.light-halo{position:absolute;left:50%;top:50%;width:600%;height:600%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(var(--light-rgb),.40) 0%,rgba(var(--light-rgb),.16) 26%,rgba(var(--light-rgb),0) 70%)}</style><div class="field" aria-hidden="true"></div>`;this.field=this.shadowRoot.querySelector('.field');this.animations=[];this.optics=[];this.crystals=[];this.poseTime=0;this.crystalFrame=0;this.lastPoseTick=0;this.lastPoseDraw=0;this.crystalTick=this.crystalTick.bind(this);this.media=matchMedia('(prefers-reduced-motion: reduce)');this.sync=()=>{this.field.style.visibility=this.media.matches?'hidden':'visible';for(const a of this.animations){if(this.hasAttribute('paused')||document.hidden||this.media.matches)a.pause();else a.play()}this.syncCrystals()};this.refresh=()=>this.build();}
    connectedCallback(){this.observer=new ResizeObserver(()=>{const {width,height}=this.getBoundingClientRect();if(Math.abs(width-this.w)>1||Math.abs(height-this.h)>1)this.build()});this.observer.observe(this);this.media.addEventListener('change',this.sync);document.addEventListener('visibilitychange',this.sync);this.build()}
    disconnectedCallback(){cancelAnimationFrame(this.crystalFrame);this.crystalFrame=0;this.crystals=[];this.observer?.disconnect();this.media.removeEventListener('change',this.sync);document.removeEventListener('visibilitychange',this.sync);for(const a of this.animations)a.cancel();this.animations=[];this.optics=[];this.field.replaceChildren()}
    attributeChangedCallback(name){if(!this.isConnected)return;if(name==='paused')this.sync();else if(name==='motion-blur')this.paintOptics();else if(name==='speed'){for(const a of this.animations)a.updatePlaybackRate(num(this,'speed',1,.2,3));this.paintOptics()}else this.build()}
    pause(){this.setAttribute('paused','')}
    resume(){this.removeAttribute('paused')}
    isStopped(){return this.hasAttribute('paused')||document.hidden||this.media.matches||!this.isConnected}
    syncCrystals(){if(this.isStopped()){cancelAnimationFrame(this.crystalFrame);this.crystalFrame=0;this.lastPoseTick=0}else if(this.crystals.length&&!this.crystalFrame){this.lastPoseTick=0;this.crystalFrame=requestAnimationFrame(this.crystalTick)}}
    crystalTick(now){this.crystalFrame=0;if(this.isStopped()){this.lastPoseTick=0;return}const elapsed=this.lastPoseTick?Math.min(100,now-this.lastPoseTick):0;this.lastPoseTick=now;this.poseTime+=elapsed*num(this,'speed',1,.2,3);if(now-this.lastPoseDraw>=1000/30){this.drawCrystals();this.lastPoseDraw=now}this.crystalFrame=requestAnimationFrame(this.crystalTick)}
    drawCrystals(){for(const crystal of this.crystals)IceCrystal.draw(crystal,this.poseTime)}
    paintOptics(){
      const raw=Number(this.getAttribute('motion-blur'));
      const strength=this.hasAttribute('motion-blur')&&Number.isFinite(raw)?clamp(raw,0,1):.58;
      const rate=num(this,'speed',1,.2,3);
      for(const o of this.optics){
        const near=clamp((o.depth-.58)/.42,0,1),n2=near*near;
        const diameter=o.diameter*(1+strength*(o.crystal?.12*near:.65*near**2+1.9*near**8));
        o.el.style.width=o.el.style.height=diameter+'px';
        if(strength===0){o.el.style.filter='';o.el.style.boxShadow='';continue}
        // Sample the particle's previous positions during a short exposure.
        // Only close particles soften; the field and distant fine snow stay sharp.
        const velocity=Math.hypot(o.vx,o.fall)*rate;
        const exposure=Math.min(.145*strength*n2,diameter*.7/Math.max(velocity,.01));
        const focus=strength*(o.crystal?.25+.85*n2:.15+1.3*n2+(o.depth>.95?1.1:0));
        const shadows=[];
        for(const [lag,weight] of [[.34,.19],[.67,.12],[1,.06]]){
          const x=-o.vx*rate*exposure*lag,y=-o.fall*rate*exposure*lag;
          shadows.push(`${x.toFixed(3)}px ${y.toFixed(3)}px ${(strength*.25).toFixed(3)}px 0 rgba(255,255,255,${(weight*strength).toFixed(3)})`);
        }
        o.el.style.boxShadow=o.crystal?'':shadows.join(',');
        o.el.style.filter=`blur(${focus.toFixed(3)}px) opacity(${(1-.3*strength*near).toFixed(3)})`;
      }
    }
    build(){
      const {width:W,height:H}=this.getBoundingClientRect();if(W<2||H<2)return;this.w=W;this.h=H;
      cancelAnimationFrame(this.crystalFrame);this.crystalFrame=0;this.crystals=[];this.lastPoseTick=0;for(const a of this.animations)a.cancel();this.animations=[];this.optics=[];this.field.replaceChildren();
      const random=seeded(251225),density=num(this,'density',1,.15,2.5),size=num(this,'size',1,.5,2);
      const wind=this.hasAttribute('wind')?clamp(Number(this.getAttribute('wind'))||0,-1,1):-.72;
      const count=clamp(Math.round(Math.max(34,W*H/10200)*density),12,240);const lightCount=clamp(Math.round(Math.sqrt(W*H)/220),2,7),fragment=document.createDocumentFragment();
      for(let i=0;i<count+lightCount;i++){
        const light=i>=count,raw=random(),crystal=!light&&i%12===0&&i<120;
        const crystalTier=Math.floor(i/12)%4;
        const layer=light?'light':crystal?(crystalTier===2?'near':'mid'):raw<.60?'far':raw>.84?'near':'mid';
        const local=layer==='far'?raw/.60:layer==='near'?(crystal?raw:(raw-.84)/.16):raw;
        const depth=layer==='far'?.10+local*.25:layer==='near'?.84+local*.16:layer==='light'?.65+raw*.16:.44+raw*.16;
        const diameter=(light?2.3+random()*1.3:crystal?(crystalTier===2?46+random()*16:crystalTier===1?12+random()*5:24+random()*8):layer==='far'?1.05+local*1.15:layer==='near'?3.8+local*1.3:2.2+raw*1.4)*size;
        // Seed a visible point, then trace its whole flight back to the top/right
        // and forward to the bottom/left. This fills portrait and landscape evenly.
        const pad=Math.max(40,diameter*1.8),anchorX=random()*W,anchorY=random()*H;
        const fall=layer==='far'?16+local*12+random()*3:layer==='near'?64+local*29+random()*4:layer==='light'?22+raw*12:33+raw*15+random()*3;
        const slope=wind*(.72+depth*.25),vx=fall*slope;
        const backY=(anchorY+pad)/fall,forwardY=(H+pad-anchorY)/fall;
        const backX=vx<-.001?(W+pad-anchorX)/-vx:vx>.001?(anchorX+pad)/vx:Infinity;
        const forwardX=vx<-.001?(anchorX+pad)/-vx:vx>.001?(W+pad-anchorX)/vx:Infinity;
        const before=Math.min(backY,backX),after=Math.min(forwardY,forwardX),seconds=before+after;
        const x0=anchorX-vx*before,y0=anchorY-fall*before;
        const travel=fall*seconds,drift=vx*seconds,duration=seconds*1000;
        const phase=random()*Math.PI*2,cycles=.65+random()*.45;
        const sway=Math.min(3+depth*6,Math.abs(drift)*.025);
        const flake=document.createElement('i');flake.className='flake'+(crystal?' crystal':'')+(light?' glow-point':'');flake.dataset.layer=layer;flake.style.width=flake.style.height=diameter+'px';
        if(light){const warm=(i-count)%3!==2;flake.dataset.tone=warm?'pale-warm':'soft-white';flake.style.setProperty('--light-rgb',warm?'255,190,92':'248,251,255');if(warm)flake.style.width=flake.style.height=diameter*1.9+'px';flake.innerHTML='<i class="light-halo"></i><i class="light-core"></i>'}
        else if(crystal)flake.innerHTML='<span class="crystal-plane"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"><path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4.5l3 3 3-3M9 19.5l3-3 3 3M4 10.8l4.1-1.1-1.1-4.1M17 18.4l-1.1-4.1 4.1-1.1M4 13.2l4.1 1.1-1.1 4.1M17 5.6l-1.1 4.1 4.1 1.1"/></svg></span>';
        else if(!light&&depth>.82)flake.style.background='radial-gradient(circle,#fff 12%,#ffffffb8 40%,#ffffff00 75%)';
        if(layer==='near'){flake.classList.add('soft-near');this.optics.push({el:flake,depth,diameter,vx,fall,crystal})}
        const alpha=light?(flake.dataset.tone==='pale-warm'?.94:.65+raw*.12):crystal?.75:layer==='far'?.20+local*.28:layer==='near'?.58+local*.16:.42+raw*.16,rotation=random()*160,spin=(random()-.5)*130,keys=[];
        for(let k=0;k<=48;k++){const p=k/48,x=x0+drift*p+(Math.sin(phase+p*Math.PI*2*cycles)-Math.sin(phase))*sway;const y=y0+travel*p;const fade=Math.min(1,p/.035,(1-p)/.035);keys.push({offset:p,transform:`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(crystal?rotation+spin*p:0).toFixed(2)}deg)`,opacity:Math.max(0,fade)*alpha})}
        fragment.append(flake);const animation=flake.animate(keys,{duration,iterations:Infinity,easing:'linear'});animation.currentTime=before*1000;animation.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(animation);
        if(light){
          const halo=flake.querySelector('.light-halo'),period=4300+raw*1900;
          const warm=flake.dataset.tone==='pale-warm';
          const pulse=halo.animate([{opacity:warm?.78:.55},{opacity:warm?1:.85},{opacity:warm?.78:.55}],{duration:period,iterations:Infinity,easing:'ease-in-out'});
          pulse.currentTime=period*((i*.38196601125+.23)%1);pulse.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(pulse);
        }
        if(crystal){
          const canvas=document.createElement('canvas');canvas.className='crystal-solid';canvas.setAttribute('aria-hidden','true');
          const mesh=IceCrystal.create(canvas,diameter,phase,(i/12)%2===0?-1:1,depth);
          if(mesh){flake.replaceChildren(canvas);this.crystals.push(mesh)}
        }

      }
      this.field.append(fragment);this.paintOptics();this.drawCrystals();this.sync();this.dispatchEvent(new CustomEvent('snow-change',{detail:{count:count+lightCount,snowCount:count,lightCount},bubbles:true}));
    }
  }
  if(!customElements.get('sipplay-christmas-snow'))customElements.define('sipplay-christmas-snow',ChristmasSnow);


})();
