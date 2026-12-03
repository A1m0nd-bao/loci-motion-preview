(() => {
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const num=(el,key,fallback,min,max)=>clamp(Number(el.getAttribute(key))||fallback,min,max);
  const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  class ChristmasSnow extends HTMLElement {
    static observedAttributes=['density','speed','wind','size','paused'];
    constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>:host{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;background:transparent;contain:layout paint}.field{position:absolute;inset:0;background:transparent;perspective:800px;perspective-origin:50% 45%}.flake{position:absolute;top:0;left:0;pointer-events:none;border-radius:50%;background:transparent}.dust{background:radial-gradient(circle,#fff9e6 0 12%,#ffe2a9ba 25%,#ffc26645 48%,#ffb95a00 76%);filter:drop-shadow(0 0 1.6px #ffc46e99)}.far{background:radial-gradient(circle,#fff6e5 0 15%,#f5e6d5aa 36%,#ffe0b900 78%)}.warm{background:radial-gradient(circle,#fff8dc 0 5%,#ffedc5e0 10%,#ffd18c87 22%,#ffad4b2e 44%,#ff9b3509 62%,#ff9b3500 78%);filter:blur(.55px)}.warm::before{content:"";position:absolute;inset:-65%;border-radius:50%;background:radial-gradient(circle,#ffc16f40 0%,#ffae532b 22%,#ff982111 47%,#ff8c1f00 74%);filter:blur(3px)}.crystal{border-radius:0;transform-origin:50% 50%;backface-visibility:visible;filter:drop-shadow(0 0 1.7px #fff1cfe6) drop-shadow(0 0 6px #ffb853a6)}.flake svg{display:block;width:100%;height:100%}.glint{border-radius:0;filter:drop-shadow(0 0 3px #ffca70bb)}.haze{background:radial-gradient(ellipse,#ffb15c80 0%,#ff982e36 19%,#f47c1714 38%,#ef782d04 58%,#df652200 78%);filter:blur(6px)} </style><div class="field" aria-hidden="true"></div>`;this.field=this.shadowRoot.querySelector('.field');this.animations=[];this.media=matchMedia('(prefers-reduced-motion: reduce)');this.sync=()=>{this.field.style.visibility=this.media.matches?'hidden':'visible';for(const a of this.animations){if(this.hasAttribute('paused')||document.hidden||this.media.matches)a.pause();else a.play()}};this.refresh=()=>this.build();}
    connectedCallback(){this.observer=new ResizeObserver(()=>{const {width,height}=this.getBoundingClientRect();if(Math.abs(width-this.w)>1||Math.abs(height-this.h)>1)this.build()});this.observer.observe(this);this.media.addEventListener('change',this.sync);document.addEventListener('visibilitychange',this.sync);this.build()}
    disconnectedCallback(){this.observer?.disconnect();this.media.removeEventListener('change',this.sync);document.removeEventListener('visibilitychange',this.sync);for(const a of this.animations)a.cancel();this.animations=[];this.field.replaceChildren()}
    attributeChangedCallback(name){if(!this.isConnected)return;if(name==='paused')this.sync();else if(name==='speed'){for(const a of this.animations)a.updatePlaybackRate(num(this,'speed',1,.2,3))}else this.build()}
    pause(){this.setAttribute('paused','')}
    resume(){this.removeAttribute('paused')}
    build(){
      const {width:W,height:H}=this.getBoundingClientRect();if(W<2||H<2)return;this.w=W;this.h=H;
      for(const a of this.animations)a.cancel();this.animations=[];this.field.replaceChildren();
      const random=seeded(251225),density=num(this,'density',1,.15,2.5),size=num(this,'size',1,.5,2);
      const wind=this.hasAttribute('wind')?clamp(Number(this.getAttribute('wind'))||0,-1,1):-.12;
      const area=W*H,dustCount=clamp(Math.round(Math.max(58,area/7500)*density),18,230);
      const crystalCount=clamp(Math.round(area/150000*density)+2,3,11);
      const warmCount=clamp(Math.round(area/120000*density)+3,5,14);
      const glintCount=clamp(Math.round(area/190000*density)+1,2,6);
      const hazeCount=clamp(Math.round(area/240000),2,5),fragment=document.createDocumentFragment();
      const crystalArt='<svg viewBox="0 0 32 32" fill="none" stroke="#fff0ce" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 16 16)" d="M16 16V3M16 6l-2.8-2.5M16 6l2.8-2.5M16 10l-3-2.8M16 10l3-2.8"/>').join('')+'</svg>';
      const glintArt='<svg viewBox="0 0 24 32"><path d="M12 0C13.1 12 14.2 14 24 16C14.2 18 13.1 20 12 32C10.9 20 9.8 18 0 16C9.8 14 10.9 12 12 0Z" fill="#ffedb7"/></svg>';
      const specs=[['haze',hazeCount],['far',Math.round(dustCount*.35)],['dust',Math.round(dustCount*.65)],['warm',warmCount],['crystal',crystalCount],['glint',glintCount]];
      for(const [kind,count] of specs)for(let i=0;i<count;i++){
        const depth=random(),phase=random()*Math.PI*2;
        const diameter=(kind==='haze'?120+random()*120:kind==='crystal'?22+random()*12:kind==='glint'?5+random()*5:kind==='warm'?25+random()*24:kind==='far'?2+random()*2:3+random()*3.4)*size;
        const alpha=kind==='haze'?.18+depth*.12:kind==='crystal'?.74+depth*.22:kind==='glint'?.5+depth*.3:kind==='warm'?.65+depth*.25:kind==='far'?.28+depth*.3:.4+depth*.4;
        const pad=kind==='haze'?diameter*.6:Math.max(42,diameter),travel=H+2*pad;
        const x0=random()*W-diameter*.5,sway=kind==='haze'?18:8+random()*17;
        const drift=wind*(50+depth*100),cycles=.65+random()*.8;
        const velocity=kind==='haze'?5+depth*4:kind==='crystal'?13+depth*10:kind==='warm'?10+depth*8:10+depth*20;
        const duration=travel/velocity*1000,rotation=kind==='crystal'?random()*60:0,spin=kind==='crystal'?(random()-.5)*55:0;
        const flake=document.createElement('i');flake.className='flake '+kind;flake.style.width=flake.style.height=diameter+'px';
        if(kind==='crystal')flake.innerHTML=crystalArt;if(kind==='glint'){flake.innerHTML=glintArt;flake.style.height=diameter*1.3+'px'}
        const keys=[],steps=kind==='crystal'?192:48;
        for(let k=0;k<=steps;k++){
          const p=k/steps,x=x0+drift*p+(Math.sin(phase+p*Math.PI*2*cycles)-Math.sin(phase))*sway;
          const y=-pad+travel*p,fade=Math.min(1,p/.09,(1-p)/.13);
          const breathe=kind==='glint'?.65+.35*Math.sin(phase+p*Math.PI*6)**2:kind==='haze'||kind==='warm'?.82+.18*Math.sin(phase+p*Math.PI*2)**2:1;
          let transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(rotation+spin*p).toFixed(2)}deg)`,light=1;
          if(kind==='crystal'){
            const t=p*duration/1000,turn=t/(11+depth*5)*Math.PI*2;
            const yaw=phase*180/Math.PI+turn*180/Math.PI+18*Math.sin(phase+t*.6);
            const pitch=36*Math.sin(phase+t*.53)+12*Math.sin(t*.27+phase*.7);
            const roll=rotation+spin*p+12*Math.sin(phase+t*.64);
            const z=-80+depth*160+36*Math.sin(phase+t*.37);
            const flutterX=6*Math.sin(phase+turn),flutterY=3*Math.sin(phase+turn*2);
            const facing=Math.abs(Math.cos(yaw*Math.PI/180)*Math.cos(pitch*Math.PI/180));
            light=.65+.35*facing;
            transform=`translate3d(${(x+flutterX).toFixed(2)}px,${(y+flutterY).toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${roll.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg)`;
          }
          keys.push({offset:p,transform,opacity:Math.max(0,fade)*alpha*breathe*light});
        }
        fragment.append(flake);const animation=flake.animate(keys,{duration,iterations:Infinity,easing:'linear'});animation.currentTime=duration*((i*.61803398875+specs.findIndex(s=>s[0]===kind)*.137+.19)%1);animation.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(animation);
      }
      this.field.append(fragment);this.sync();this.dispatchEvent(new CustomEvent('snow-change',{detail:{count:this.animations.length,dustCount,crystalCount,warmCount,glintCount,hazeCount},bubbles:true}));
    }
  }
  if(!customElements.get('sipplay-christmas-snow'))customElements.define('sipplay-christmas-snow',ChristmasSnow);


})();
