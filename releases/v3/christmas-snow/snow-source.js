(() => {
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const num=(el,key,fallback,min,max)=>clamp(Number(el.getAttribute(key))||fallback,min,max);
  const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  class ChristmasSnow extends HTMLElement {
    static observedAttributes=['density','speed','wind','size','motion-blur','paused'];
    constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>:host{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;background:transparent;contain:layout paint}.field{position:absolute;inset:0;background:transparent}.flake{position:absolute;top:0;left:0;border-radius:50%;background:#fff;pointer-events:none}.crystal{background:transparent;border-radius:0;perspective:90px;perspective-origin:50% 50%}.crystal-plane{display:block;width:100%;height:100%;transform-origin:50% 50%;backface-visibility:visible}.flake svg{display:block;width:100%;height:100%}</style><div class="field" aria-hidden="true"></div>`;this.field=this.shadowRoot.querySelector('.field');this.animations=[];this.optics=[];this.media=matchMedia('(prefers-reduced-motion: reduce)');this.sync=()=>{this.field.style.visibility=this.media.matches?'hidden':'visible';for(const a of this.animations){if(this.hasAttribute('paused')||document.hidden||this.media.matches)a.pause();else a.play()}};this.refresh=()=>this.build();}
    connectedCallback(){this.observer=new ResizeObserver(()=>{const {width,height}=this.getBoundingClientRect();if(Math.abs(width-this.w)>1||Math.abs(height-this.h)>1)this.build()});this.observer.observe(this);this.media.addEventListener('change',this.sync);document.addEventListener('visibilitychange',this.sync);this.build()}
    disconnectedCallback(){this.observer?.disconnect();this.media.removeEventListener('change',this.sync);document.removeEventListener('visibilitychange',this.sync);for(const a of this.animations)a.cancel();this.animations=[];this.optics=[];this.field.replaceChildren()}
    attributeChangedCallback(name){if(!this.isConnected)return;if(name==='paused')this.sync();else if(name==='motion-blur')this.paintOptics();else if(name==='speed'){for(const a of this.animations)a.updatePlaybackRate(num(this,'speed',1,.2,3));this.paintOptics()}else this.build()}
    pause(){this.setAttribute('paused','')}
    resume(){this.removeAttribute('paused')}
    paintOptics(){
      const raw=Number(this.getAttribute('motion-blur'));
      const strength=this.hasAttribute('motion-blur')&&Number.isFinite(raw)?clamp(raw,0,1):.58;
      const rate=num(this,'speed',1,.2,3);
      for(const o of this.optics){
        const near=clamp((o.depth-.58)/.42,0,1),n2=near*near;
        const diameter=o.diameter*(1+strength*(.65*near**2+1.9*near**8));
        o.el.style.width=o.el.style.height=diameter+'px';
        if(strength===0){o.el.style.filter='';o.el.style.boxShadow='';continue}
        // Sample the particle's previous positions during a short exposure.
        // Only close particles soften; the field and distant fine snow stay sharp.
        const velocity=Math.hypot(o.vx,o.fall)*rate;
        const exposure=Math.min(.145*strength*n2,diameter*.7/Math.max(velocity,.01));
        const focus=strength*(.15+1.3*n2+(o.depth>.95?1.1:0));
        const shadows=[];
        for(const [lag,weight] of [[.34,.19],[.67,.12],[1,.06]]){
          const x=-o.vx*rate*exposure*lag,y=-o.fall*rate*exposure*lag;
          shadows.push(`${x.toFixed(3)}px ${y.toFixed(3)}px ${(strength*.25).toFixed(3)}px 0 rgba(255,255,255,${(weight*strength).toFixed(3)})`);
        }
        o.el.style.boxShadow=shadows.join(',');
        o.el.style.filter=`blur(${focus.toFixed(3)}px) opacity(${(1-.3*strength*near).toFixed(3)})`;
      }
    }
    build(){
      const {width:W,height:H}=this.getBoundingClientRect();if(W<2||H<2)return;this.w=W;this.h=H;
      for(const a of this.animations)a.cancel();this.animations=[];this.optics=[];this.field.replaceChildren();
      const random=seeded(251225),density=num(this,'density',1,.15,2.5),size=num(this,'size',1,.5,2);
      const wind=this.hasAttribute('wind')?clamp(Number(this.getAttribute('wind'))||0,-1,1):-.72;
      const count=clamp(Math.round(Math.max(34,W*H/10200)*density),12,240);const fragment=document.createDocumentFragment();
      for(let i=0;i<count;i++){
        const depth=random(),crystal=i%12===0;
        const diameter=(crystal?7+random()*5:1.2+depth*3.5)*size;
        // Seed a visible point, then trace its whole flight back to the top/right
        // and forward to the bottom/left. This fills portrait and landscape evenly.
        const pad=32,anchorX=random()*W,anchorY=random()*H;
        const fall=28+depth*38+random()*10,slope=wind*(.72+depth*.25),vx=fall*slope;
        const backY=(anchorY+pad)/fall,forwardY=(H+pad-anchorY)/fall;
        const backX=vx<-.001?(W+pad-anchorX)/-vx:vx>.001?(anchorX+pad)/vx:Infinity;
        const forwardX=vx<-.001?(anchorX+pad)/-vx:vx>.001?(W+pad-anchorX)/vx:Infinity;
        const before=Math.min(backY,backX),after=Math.min(forwardY,forwardX),seconds=before+after;
        const x0=anchorX-vx*before,y0=anchorY-fall*before;
        const travel=fall*seconds,drift=vx*seconds,duration=seconds*1000;
        const phase=random()*Math.PI*2,cycles=.65+random()*.45;
        const sway=Math.min(3+depth*6,Math.abs(drift)*.025);
        const flake=document.createElement('i');flake.className='flake'+(crystal?' crystal':'');flake.style.width=flake.style.height=diameter+'px';
        if(crystal)flake.innerHTML='<span class="crystal-plane"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"><path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4.5l3 3 3-3M9 19.5l3-3 3 3M4 10.8l4.1-1.1-1.1-4.1M17 18.4l-1.1-4.1 4.1-1.1M4 13.2l4.1 1.1-1.1 4.1M17 5.6l-1.1 4.1 4.1 1.1"/></svg></span>';
        else if(depth>.82)flake.style.background='radial-gradient(circle,#fff 12%,#ffffffb8 40%,#ffffff00 75%)';
        if(!crystal&&depth>.58){flake.classList.add('soft-near');this.optics.push({el:flake,depth,diameter,vx,fall})}
        const alpha=crystal?.58:.28+depth*.62,rotation=random()*160,spin=(random()-.5)*130,keys=[];
        for(let k=0;k<=48;k++){const p=k/48,x=x0+drift*p+(Math.sin(phase+p*Math.PI*2*cycles)-Math.sin(phase))*sway;const y=y0+travel*p;const fade=Math.min(1,p/.035,(1-p)/.035);keys.push({offset:p,transform:`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(crystal?rotation+spin*p:0).toFixed(2)}deg)`,opacity:Math.max(0,fade)*alpha})}
        fragment.append(flake);const animation=flake.animate(keys,{duration,iterations:Infinity,easing:'linear'});animation.currentTime=before*1000;animation.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(animation);
        if(crystal){
          const side=(i/12)%2===0?-1:1,yawBase=side*(30+depth*16),pitchBase=((i/12)%3-1)*8;
          const tiltDuration=10500+depth*5000,tiltKeys=[];
          for(let k=0;k<=96;k++){
            const p=k/96,t=p*Math.PI*2+phase;
            const yaw=yawBase+14*Math.sin(t),pitch=pitchBase+16*Math.sin(t+1.2),z=.5*Math.sin(t-.4);
            tiltKeys.push({offset:p,transform:`translateZ(${z.toFixed(3)}px) rotateY(${yaw.toFixed(3)}deg) rotateX(${pitch.toFixed(3)}deg)`});
          }
          const tilt=flake.querySelector('.crystal-plane').animate(tiltKeys,{duration:tiltDuration,iterations:Infinity,easing:'linear'});
          tilt.currentTime=tiltDuration*((i*.38196601125+.29)%1);tilt.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(tilt);
        }
      }
      this.field.append(fragment);this.paintOptics();this.sync();this.dispatchEvent(new CustomEvent('snow-change',{detail:{count},bubbles:true}));
    }
  }
  if(!customElements.get('sipplay-christmas-snow'))customElements.define('sipplay-christmas-snow',ChristmasSnow);


})();
