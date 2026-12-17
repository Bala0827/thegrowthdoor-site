/* Local, deterministic workflow simulations. No network calls or customer data. */
(function(){
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.workflow-lab').forEach(setup);
 function setup(lab){
  const canvas=lab.querySelector('canvas'), ctx=canvas&&canvas.getContext('2d'), stage=lab.querySelector('.lab-canvas'),
   nodes=[...lab.querySelectorAll('.lab-node')], run=lab.querySelector('.lab-run'), reset=lab.querySelector('.lab-reset'),
   simulateError=lab.querySelector('.lab-retry input'), status=lab.querySelector('.lab-status'), out=lab.querySelector('.lab-output');
  if(!run||!reset||nodes.length!==6)return;
  let current=-1, state='ready', timer=0, raf=0, visible=false, retryUsed=false, started=false;
  const labels={ready:'Ready',running:'Running',approval:'Approval needed',error:'Retry available',complete:'Completed'};
  const cancel=()=>{clearTimeout(timer);timer=0;cancelAnimationFrame(raf);raf=0};
  function mark(i,s){const n=nodes[i];if(!n)return;n.dataset.nodeState=s;n.querySelector('.lab-node-state').textContent={idle:'Waiting',active:'Processing',done:'Complete',approval:'Review required',error:'Needs retry'}[s];}
  function text(message){out.textContent=message}
  function setState(s){state=s;lab.dataset.state=s;status.textContent=labels[s];run.disabled=s==='running';run.textContent={ready:'Run demo',running:'Running…',approval:'Approve sample',error:'Retry step',complete:'Run again'}[s];simulateError.disabled=s==='running'||s==='approval'||s==='error';draw(performance.now());}
  function clear(){cancel();current=-1;retryUsed=false;nodes.forEach((_,i)=>mark(i,'idle'));text('Ready. Run this illustrative workflow to see an input become a controlled business action.');setState('ready')}
  function advance(i){
   current=i;
   if(i>=nodes.length){current=nodes.length;setState('complete');text(lab.dataset.complete);return;}
   mark(i,'active');setState('running');text(nodes[i].dataset.processing);
   timer=setTimeout(()=>{
    if(i===1&&simulateError.checked&&!retryUsed){retryUsed=true;mark(i,'error');setState('error');text('Sample validation failed. No action performed. Retry to simulate a successful validation.');return;}
    if(i===2){mark(i,'approval');setState('approval');text(nodes[i].dataset.approval||'Human approval required before continuing. No action has been performed.');return;}
    finish(i);
   },reduced.matches?80:760);
   startDrawing();
  }
  function finish(i){mark(i,'done');text(nodes[i].dataset.done);draw(performance.now());timer=setTimeout(()=>advance(i+1),reduced.matches?50:240)}
  run.addEventListener('click',()=>{
   started=true;
   if(state==='approval'){setState('running');finish(current);startDrawing()}
   else if(state==='error'){advance(current)}
   else if(state==='ready'||state==='complete'){clear();advance(0)}
  });
  reset.addEventListener('click',()=>{started=true;clear()});
  function resize(){
   if(!ctx)return;
   const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(devicePixelRatio||1,2);
   if(!w||!h)return;
   const W=Math.round(w*d),H=Math.round(h*d);
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   ctx.setTransform(d,0,0,d,0,0);draw(performance.now());
  }
  function geometry(a,b){
   const r=stage.getBoundingClientRect(),p=a.getBoundingClientRect(),q=b.getBoundingClientRect();
   const cx=p.left+p.width/2-r.left,cy=p.top+p.height/2-r.top,dx=q.left+q.width/2-r.left,dy=q.top+q.height/2-r.top;
   const horizontal=Math.abs(dx-cx)>Math.abs(dy-cy);
   if(horizontal){const dir=dx>cx?1:-1;return [cx+dir*p.width/2,cy,dx-dir*q.width/2,dy,dir,0]}
   const dir=dy>cy?1:-1;return [cx,cy+dir*p.height/2,dx,dy-dir*q.height/2,0,dir];
  }
  function draw(time){
   if(!ctx)return;
   const w=stage.clientWidth,h=stage.clientHeight;
   ctx.clearRect(0,0,w,h);ctx.lineWidth=1.5;ctx.lineCap='round';
   for(let i=0;i<nodes.length-1;i++){
    const [x,y,X,Y,ux,uy]=geometry(nodes[i],nodes[i+1]),distance=Math.hypot(X-x,Y-y),reach=distance*.55;
    const x1=x+ux*reach,y1=y+uy*reach,x2=X-ux*reach,y2=Y-uy*reach;
    const completed=nodes[i].dataset.nodeState==='done'&&nodes[i+1].dataset.nodeState==='done';
    const active=state==='running'&&current===i+1;
    ctx.strokeStyle=completed?'#70d5ab':active?'#ff9b65':'#65749b';ctx.globalAlpha=(completed||active)?0.95:0.55;
    ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x1,y1,x2,y2,X,Y);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=completed?'#83e2bb':'#8795b6';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(X,Y,2.5,0,Math.PI*2);ctx.fill();
    if(active&&!reduced.matches){for(let k=0;k<2;k++){let t=((time/750+k*.5)%1),s=1-t;let px=s*s*s*x+3*s*s*t*x1+3*s*t*t*x2+t*t*t*X,py=s*s*s*y+3*s*s*t*y1+3*s*t*t*y2+t*t*t*Y;ctx.shadowColor='#ff9b65';ctx.shadowBlur=10;ctx.fillStyle='#ffe2c8';ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}}
   }
  }
  function startDrawing(){if(raf||!visible||state!=='running'||reduced.matches)return;function tick(t){raf=0;draw(t);if(visible&&state==='running')raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)}
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);else window.addEventListener('resize',resize);
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){resize();startDrawing();if(lab.hasAttribute('data-autoplay')&&!started&&!reduced.matches){started=true;timer=setTimeout(()=>{if(state==='ready')advance(0)},500)}}else{cancelAnimationFrame(raf);raf=0}},{threshold:.2}).observe(lab);else{visible=true;resize()}
  run.disabled=false;reset.disabled=false;clear();resize();
 }
})();
