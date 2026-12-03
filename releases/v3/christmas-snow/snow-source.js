(() => {
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const num=(el,key,fallback,min,max)=>clamp(Number(el.getAttribute(key))||fallback,min,max);
  const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  class ChristmasSnow extends HTMLElement {
    static observedAttributes=['density','speed','wind','size','paused'];
    constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>:host{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;background:transparent;contain:layout paint}.field{position:absolute;inset:0;background:transparent}.flake{position:absolute;top:0;left:0;border-radius:50%;background:#fff;pointer-events:none}.warm{background:radial-gradient(circle,#fff0cfe6 0 10%,#ffe3a6aa 20%,#ffcc7d30 40%,#ffbe6410 58%,#ffb44c00 76%);filter:blur(.35px) drop-shadow(0 0 2px #ffd48a33)}.near{background:radial-gradient(circle,#fff 0 15%,#ffffffe0 30%,#ffffff66 52%,#ffffff00 76%);filter:blur(.7px)}.crystal{background:transparent;border-radius:0}.flake svg{display:block;width:100%;height:100%}</style><div class="field" aria-hidden="true"></div>`;this.field=this.shadowRoot.querySelector('.field');this.animations=[];this.media=matchMedia('(prefers-reduced-motion: reduce)');this.sync=()=>{this.field.style.visibility=this.media.matches?'hidden':'visible';for(const a of this.animations){if(this.hasAttribute('paused')||document.hidden||this.media.matches)a.pause();else a.play()}};this.refresh=()=>this.build();}
    connectedCallback(){this.observer=new ResizeObserver(()=>{const {width,height}=this.getBoundingClientRect();if(Math.abs(width-this.w)>1||Math.abs(height-this.h)>1)this.build()});this.observer.observe(this);this.media.addEventListener('change',this.sync);document.addEventListener('visibilitychange',this.sync);this.build()}
    disconnectedCallback(){this.observer?.disconnect();this.media.removeEventListener('change',this.sync);document.removeEventListener('visibilitychange',this.sync);for(const a of this.animations)a.cancel();this.animations=[];this.field.replaceChildren()}
    attributeChangedCallback(name){if(!this.isConnected)return;if(name==='paused')this.sync();else if(name==='speed'){for(const a of this.animations)a.updatePlaybackRate(num(this,'speed',1,.2,3))}else this.build()}
    pause(){this.setAttribute('paused','')}
    resume(){this.removeAttribute('paused')}
    build(){
      const {width:W,height:H}=this.getBoundingClientRect();if(W<2||H<2)return;this.w=W;this.h=H;
      for(const a of this.animations)a.cancel();this.animations=[];this.field.replaceChildren();
      const random=seeded(251225),density=num(this,'density',1,.15,2.5),size=num(this,'size',1,.5,2);
      const wind=this.hasAttribute('wind')?clamp(Number(this.getAttribute('wind'))||0,-1,1):-.2;
      const count=clamp(Math.round(Math.max(34,W*H/10200)*density),12,240);const fragment=document.createDocumentFragment();
      const warmCount=clamp(Math.round(count*.12),4,18),nearCount=clamp(Math.round(count*.055),2,12);
      for(let i=0;i<count+warmCount+nearCount;i++){
        const depth=random(),near=i>=count+warmCount,warm=i>=count&&!near,crystal=!warm&&!near&&i%12===0;
        const diameter=(near?8+depth*9:warm?16+depth*14:crystal?11+random()*7:1.2+depth*3.5)*size;
        const x0=random()*(W+160)-80,sway=10+random()*28,phase=random()*Math.PI*2,cycles=1.2+random()*1.5;
        const travel=H+48,drift=wind*(75+depth*160),duration=travel/(11+depth*22+random()*6)*1000;
        const flake=document.createElement('i');flake.className='flake'+(near?' near':warm?' warm':crystal?' crystal':'');flake.style.width=flake.style.height=diameter+'px';
        if(crystal)flake.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"><path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4.5l3 3 3-3M9 19.5l3-3 3 3M4 10.8l4.1-1.1-1.1-4.1M17 18.4l-1.1-4.1 4.1-1.1M4 13.2l4.1 1.1-1.1 4.1M17 5.6l-1.1 4.1 4.1 1.1"/></svg>';
        else if(!warm&&!near&&depth>.82)flake.style.background='radial-gradient(circle,#fff 12%,#ffffffb8 40%,#ffffff00 75%)';
        const alpha=near?.14+depth*.16:warm?.46+depth*.16:crystal?.58:.22+depth*.55,rotation=random()*160,spin=(random()-.5)*130,keys=[];
        for(let k=0;k<=48;k++){const p=k/48,x=x0+drift*p+(Math.sin(phase+p*Math.PI*2*cycles)-Math.sin(phase))*sway;const y=-24+travel*p;const fade=Math.min(1,p/.05,(1-p)/.12);keys.push({offset:p,transform:`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(rotation+spin*p).toFixed(2)}deg)`,opacity:Math.max(0,fade)*alpha*(warm?.92+.08*Math.sin(phase+p*Math.PI*4):1)})}
        fragment.append(flake);const animation=flake.animate(keys,{duration,iterations:Infinity,easing:'linear'});animation.currentTime=duration*((i*.61803398875+.17)%1);animation.updatePlaybackRate(num(this,'speed',1,.2,3));this.animations.push(animation);
      }
      this.field.append(fragment);this.sync();this.dispatchEvent(new CustomEvent('snow-change',{detail:{count:count+warmCount+nearCount,whiteCount:count,warmCount,nearCount},bubbles:true}));
    }
  }
  if(!customElements.get('sipplay-christmas-snow'))customElements.define('sipplay-christmas-snow',ChristmasSnow);


})();
