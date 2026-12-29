const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
const W=960,H=540, TILE=30;
canvas.width=W;canvas.height=H;

const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);

const screens=[
  {name:'THE LOWLAND',sky:'#17284a',plat:[[-10,470,980,80],[110,390,170,24],[330,320,150,24],[560,390,180,24],[820,300,140,24]],spikes:[[460,470,70],[730,470,60]],berries:[[185,356],[400,286],[880,266]]},
  {name:'THE SHAFT',sky:'#15213e',plat:[[-10,470,130,80],[210,470,130,80],[420,470,130,80],[650,470,130,80],[830,470,150,80],[170,350,120,24],[400,280,140,24],[650,210,120,24],[820,120,150,24]],spikes:[[340,470,80],[550,470,100],[780,470,50]],berries:[[230,316],[460,246],[690,176],[870,86]]},
  {name:'THE GAP',sky:'#18264a',plat:[[-10,470,220,80],[740,470,230,80],[300,390,140,24],[500,310,140,24],[690,230,120,24],[850,155,120,24]],spikes:[[220,470,180],[520,470,220],[810,470,150],[350,390,90]],berries:[[370,356],[570,276],[740,196],[910,121]]},
  {name:'THE WALLS',sky:'#13213d',plat:[[-10,470,980,80],[100,360,190,24],[100,250,190,24],[670,360,190,24],[670,250,190,24],[390,150,180,24]],spikes:[[290,470,380],[180,360,110],[750,360,110]],berries:[[150,326],[750,326],[480,116]]},
  {name:'THE SUMMIT',sky:'#1b3151',plat:[[-10,470,980,80],[120,390,150,24],[340,320,140,24],[570,250,130,24],[760,170,200,24]],spikes:[[270,470,90],[480,470,90],[700,470,60]],berries:[[180,356],[410,286],[630,216],[840,136]]}
];
let screen=0, checkpoint=0, deaths=0, particles=[], time=0, won=false;
const p={x:55,y:420,w:22,h:30,vx:0,vy:0,face:1,ground:false,wall:0,dash:false,dashTime:0,dashDir:0,canDash:true,coyote:0,flash:0};

function rects(s){return s.plat.map(r=>({x:r[0],y:r[1],w:r[2],h:r[3]}));}
function reset(atCheckpoint=false){
  p.x=atCheckpoint?checkpoint.x:55;p.y=atCheckpoint?checkpoint.y:420;p.vx=p.vy=0;p.dash=false;p.canDash=true;p.flash=0;
}
function switchScreen(n,side='start'){screen=n;if(side==='start'){p.x=55;p.y=420}else if(side==='right'){p.x=910;p.y=420}else if(side==='left'){p.x=55;p.y=420}else{p.x=55;p.y=420}p.vx=p.vy=0;p.canDash=true;checkpoint={x:p.x,y:p.y};}

function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function collides(){
  const rs=rects(screens[screen]);
  p.ground=false;p.wall=0;
  p.x+=p.vx;
  for(const r of rs){if(overlap(p,r)){if(p.vx>0)p.x=r.x-p.w;else if(p.vx<0)p.x=r.x+r.w;p.vx=0;p.wall=p.vx===0?(p.x+r.w===r.x+r.w?0:0):0;if(p.x+r.w>r.x&&p.x<r.x+r.w)p.wall=(p.x+r.w/2<r.x+r.w/2?-1:1);}}
  p.y+=p.vy;
  for(const r of rs){if(overlap(p,r)){if(p.vy>0){p.y=r.y-p.h;p.ground=true;p.canDash=true}else if(p.vy<0)p.y=r.y+r.h;p.vy=0;}}
}

function spawn(x,y,n=5){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random-.5)*5,vy:(Math.random-.5)*5,life:30,color:Math.random()>.5?'#79d8eb':'#fff'})}
function die(){deaths++;spawn(p.x+p.w/2,p.y+p.h/2,18);reset(true);}

function update(){
  time++;
  if(won)return;
  const left=keys.ArrowLeft||keys.KeyA||touch.left,right=keys.ArrowRight||keys.KeyD||touch.right;
  const jumpPressed=keys.ArrowUp||keys.KeyW||keys.Space||touch.jump;
  const dashPressed=keys.KeyX||keys.ShiftLeft||touch.dash;
  let ax=(right?1:0)-(left?1:0);if(ax)p.face=ax;

  if(!p.ground)p.coyote=Math.max(0,p.coyote-1);else p.coyote=7;
  if(jumpPressed&&!p.jumpHeld){
    if(p.ground||p.coyote>0){p.vy=-10.8;p.ground=false;spawn(p.x+11,p.y+p.h,4)}
    else if(p.wall){p.vy=-10;p.vx=-p.wall*8.5;p.face=-p.wall;spawn(p.x+p.w/2,p.y+p.h/2,5)}
  }p.jumpHeld=jumpPressed;
  if(dashPressed&&!p.dashHeld&&p.canDash&&!p.dash){p.dash=true;p.dashTime=10;p.dashDir=ax||p.face;p.canDash=false;p.vy=0;spawn(p.x+p.w/2,p.y+p.h/2,8)}p.dashHeld=dashPressed;

  if(p.dash){p.vx=p.dashDir*13;p.dashTime--;if(p.dashTime<=0)p.dash=false}
  else{p.vx+=ax*1.0;if(!ax)p.vx*=p.ground?.72:.94;p.vx=Math.max(-6,Math.min(6,p.vx));p.vy=Math.min(14,p.vy+.55)}
  collides();

  if(p.y>H+40||p.y<-50)die();
  if(p.x<-5&&screen>0)switchScreen(screen-1,'right');
  if(p.x>W&&screen<4)switchScreen(screen+1,'left');

  const s=screens[screen];
  for(const sp of s.spikes||[]){if(p.x+p.w>sp[0]&&p.x<sp[0]+sp[2]&&p.y+p.h>H-70&&p.y+p.h<H+20)die()}
  // berry collection
  s.berries=s.berries||[];
  for(let i=s.berries.length-1;i>=0;i--){const b=s.berries[i];if(Math.hypot(p.x+11-b[0],p.y+15-b[1])<25){s.berries.splice(i,1);spawn(b[0],b[1],12)}}
  // checkpoint at screen starts and summit
  if(screen===4&&p.y<160&&p.x>760)p.won=true;
  particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.12;q.life--});particles=particles.filter(q=>q.life>0);
}

function spike(x,y,w){ctx.fillStyle='#f1c4c4';ctx.beginPath();for(let i=0;i<=w;i+=15){ctx.moveTo(x+i,y);ctx.lineTo(x+i+7.5,y-18);ctx.lineTo(x+i+15,y)}ctx.fill()}
function draw(){
  const s=screens[screen];let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,s.sky);grad.addColorStop(1,'#31466a');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  // distant mountain silhouettes
  ctx.fillStyle='#203b5e';ctx.beginPath();ctx.moveTo(0,430);for(let x=0;x<=W;x+=120)ctx.lineTo(x,300-Math.sin((x+screen*90)/170)*70);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  ctx.fillStyle='#294b70';ctx.beginPath();ctx.moveTo(0,470);for(let x=0;x<=W;x+=150)ctx.lineTo(x,380-Math.sin((x+screen*50)/120)*45);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  // platforms
  for(const r of s.plat){ctx.fillStyle='#243247';ctx.fillRect(r[0],r[1],r[2],r[3]);ctx.fillStyle='#6fc5c1';ctx.fillRect(r[0],r[1],r[2],5);ctx.fillStyle='#91d4c8';for(let x=r[0]+8;x<r[0]+r[2];x+=22)ctx.fillRect(x,r[1]+7,10,3)}
  // spikes
  for(const sp of s.spikes||[])spike(sp[0],470,sp[2]);
  // berries
  for(const b of s.berries||[]){ctx.fillStyle='#e75d78';ctx.beginPath();ctx.arc(b[0]-4,b[1],7,0,7);ctx.arc(b[0]+4,b[1]-3,7,0,7);ctx.fill();ctx.strokeStyle='#75a86b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b[0],b[1]-8);ctx.lineTo(b[0]+5,b[1]-14);ctx.stroke()}
  // player
  ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);ctx.scale(p.face,1);ctx.fillStyle=p.dash?'#d9fbff':'#48aeda';ctx.fillRect(-11,-15,22,30);ctx.fillStyle='#1d3152';ctx.fillRect(-11,-12,7,8);ctx.fillStyle='#f1d5bc';ctx.fillRect(-7,-12,14,8);ctx.fillStyle='#0d1b31';ctx.fillRect(-4,-10,3,3);ctx.fillRect(5,-10,3,3);ctx.fillStyle='#ee6f84';ctx.fillRect(-11,10,22,5);ctx.restore();
  for(const q of particles){ctx.globalAlpha=q.life/30;ctx.fillStyle=q.color;ctx.fillRect(q.x,q.y,4,4)}ctx.globalAlpha=1;
  // hud
  ctx.fillStyle='#eff8f1';ctx.font='bold 15px Arial';ctx.fillText(s.name,24,34);ctx.fillStyle='#9db8c9';ctx.fillText(`SCREEN ${screen+1}/5`,24,55);ctx.fillText(`DEATHS ${deaths}`,W-105,34);
  ctx.fillStyle='#5c758c';ctx.fillRect(W-115,48,90,7);ctx.fillStyle=p.canDash?'#88e4df':'#40576c';ctx.fillRect(W-115,48,90*(p.canDash?1:0),7);
  if(won){ctx.fillStyle='#08101fcc';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 52px Arial';ctx.fillText('SUMMIT REACHED',W/2,H/2-20);ctx.font='18px Arial';ctx.fillText(`${deaths} deaths  •  5 screens climbed`,W/2,H/2+25);ctx.fillText('Press R to climb again',W/2,H/2+65);ctx.textAlign='left'}
}

const touch={left:false,right:false,jump:false,dash:false};
function addTouch(id,key){const el=document.getElementById(id);if(!el)return;for(const ev of ['pointerdown','pointermove','pointerup','pointercancel','pointerleave'])el.addEventListener(ev,e=>{if(ev==='pointerdown'||ev==='pointermove'){e.preventCapture;touch[key]=true}else touch[key]=false});}
function loop(){update();draw();requestAnimationFrame(loop)}
addEventListener('keydown',e=>{if(e.code==='KeyR'&&won){won=false;screen=0;deaths=0;switchScreen(0,'start')}});

// build touch controls after DOM is ready
const ui=document.createElement('div');ui.innerHTML=`<button id="left">◀</button><button id="right">▶</button><button id="dash">DASH</button><button id="jump">JUMP</button>`;
Object.assign(ui.style,{position:'fixed',left:'0',right:'0',bottom:'env(safe-area-inset-bottom,10px)',height:'72px',pointerEvents:'none',zIndex:'5'});
for(const b of ui.children)Object.assign(b.style,{position:'absolute',bottom:'8px',width:'58px',height:'58px',border:'2px solid #a4d8d566',borderRadius:'50%',background:'#10233d99',color:'#dffaff',fontWeight:'bold',fontSize:'16px',pointerEvents:'auto',touchAction:'none',userSelect:'none'});ui.children[0].style.left='12px';ui.children[1].style.left='82px';ui.children[2].style.right='82px';ui.children[3].style.right='12px';
document.body.appendChild(ui);
addTouch('left','left');addTouch('right','right');addTouch('jump','jump');addTouch('dash','dash');
checkpoint={x:55,y:420};loop();
