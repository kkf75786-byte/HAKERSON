
(function(){
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  let bird = {x:80,y:H/2,r:16,vel:0};
  const GRAV = 0.45, JUMP = -9;
  let pipes=[], frame=0, score=0, running=true, gameOver=false, raf=0;

  function spawnPipe(){
    const gap = 150;
    const minTop = 60;
    const maxTop = H - gap - 60;
    const top = Math.floor(Math.random()*(maxTop-minTop))+minTop;
    pipes.push({x:W, w:64, top:top, gap:gap, passed:false});
  }

  function reset(){
    pipes=[]; frame=0; score=0; bird.y=H/2; bird.vel=0; running=true; gameOver=false; loop();
  }

  function draw(){
    ctx.fillStyle='#70c5ce'; ctx.fillRect(0,0,W,H);
    // pipes
    ctx.fillStyle='#2b8f2b';
    pipes.forEach(p=>{
      ctx.fillRect(p.x,0,p.w,p.top);
      ctx.fillRect(p.x,p.top+p.gap,p.w,H-(p.top+p.gap));
    });
    // bird
    ctx.save(); ctx.translate(bird.x,bird.y); const rot = Math.max(-0.8,Math.min(0.8,bird.vel*0.05)); ctx.rotate(rot);
    ctx.fillStyle='#ffd43b'; ctx.beginPath(); ctx.ellipse(0,0,bird.r,bird.r*0.75,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(bird.r*0.25,-bird.r*0.25,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#ff8c00'; ctx.beginPath(); ctx.moveTo(bird.r,0); ctx.lineTo(bird.r+8,-6); ctx.lineTo(bird.r+8,6); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.fillStyle='#fff'; ctx.font='22px Arial'; ctx.fillText('Score: '+score,12,30);
  }

  function update(){
    frame++;
    if(frame%100===0) spawnPipe();
    pipes.forEach(p=>p.x-=3);
    pipes = pipes.filter(p=>p.x>-200);
    bird.vel += GRAV; bird.y += bird.vel;
    for(const p of pipes){
      if(!p.passed && p.x + p.w < bird.x){ score++; p.passed=true; }
      const bx = bird.x, by = bird.y, br = bird.r;
      if(bx + br > p.x && bx - br < p.x + p.w){
        if(by - br < p.top || by + br > p.top + p.gap){ gameOver=true; running=false; }
      }
    }
    if(bird.y + bird.r > H || bird.y - bird.r < 0){ gameOver=true; running=false; }
  }

  function loop(){
    ctx.clearRect(0,0,W,H);
    draw();
    if(running){ update(); raf = requestAnimationFrame(loop); } else {
      ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#fff'; ctx.font='36px Arial'; ctx.fillText('GAME OVER',W/2-120,H/2-10);
      ctx.font='18px Arial'; ctx.fillText('Pulsa ESPACIO para reiniciar',W/2-140,H/2+20);
      // call parent to handle save prompt
      try{ if(typeof handleGameOver === 'function') handleGameOver(score); }catch(e){}
    }
  }

  function onKey(e){
    if(e.code==='Space'){
      if(!running && gameOver){ reset(); }
      bird.vel = JUMP;
    }
    if(e.code==='Escape'){ window.location.href = window.location.pathname; }
  }
  document.addEventListener('keydown', onKey);
  loop();
})();