document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('#grid-container');
    const scoreDisplay = document.getElementById('score');
    const highScoreDisplay = document.getElementById('high-score');
    const status = document.createElement('p');
    status.id = 'game-status'; status.setAttribute('role','status');
    grid.after(status);
    let values = Array(16).fill(0), score = 0, highScore = 0, ended = false, won = false;
    const key = 'portfolio-improved:2048:best';
    try { highScore = Number(localStorage.getItem(key)) || 0; } catch {}
    const cells = Array.from({length:16},()=>{const el=document.createElement('div');el.className='grid-cell';grid.appendChild(el);return el;});
    function spawn() {
        const available=values.flatMap((v,i)=>v===0?[i]:[]);
        if(available.length) values[available[Math.floor(Math.random()*available.length)]]=Math.random()<0.9?2:4;
    }
    function render() {
        cells.forEach((el,i)=>{el.textContent=values[i]||'';el.dataset.value=values[i]||'';});
        scoreDisplay.textContent=score; highScore=Math.max(highScore,score);highScoreDisplay.textContent=highScore;
        try {localStorage.setItem(key,String(highScore));} catch {}
    }
    function mergeLine(line) {
        const compact=line.filter(Boolean), result=[];
        for(let i=0;i<compact.length;i++){
            if(compact[i]===compact[i+1]){const merged=compact[i]*2;result.push(merged);score+=merged;i++;}
            else result.push(compact[i]);
        }
        return [...result,...Array(4-result.length).fill(0)];
    }
    function canMove() {
        return values.includes(0) || values.some((v,i)=>(i%4<3&&v===values[i+1])||(i<12&&v===values[i+4]));
    }
    function move(direction) {
        if(ended)return;
        const previous=values.slice();
        for(let i=0;i<4;i++){
            let indices=direction==='left'||direction==='right'?[i*4,i*4+1,i*4+2,i*4+3]:[i,i+4,i+8,i+12];
            if(direction==='right'||direction==='down')indices.reverse();
            const next=mergeLine(indices.map(index=>values[index]));
            indices.forEach((index,j)=>values[index]=next[j]);
        }
        if(previous.some((v,i)=>v!==values[i]))spawn();
        render();
        if(!won&&values.some(v=>v>=2048)){won=true;status.textContent='You reached 2048! Keep playing.';}
        if(!canMove()){ended=true;status.textContent='Game over! Restart to try again.';}
    }
    function restart(){values=Array(16).fill(0);score=0;ended=false;won=false;status.textContent='Swipe, use arrow keys or tap the arrows.';spawn();spawn();render();}
    ['up','down','left','right'].forEach(dir=>document.getElementById(dir+'-button').addEventListener('click',()=>move(dir)));
    document.getElementById('restart-button').addEventListener('click',restart);
    document.addEventListener('keydown',e=>{const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(dir){e.preventDefault();move(dir);}});
    let start=null;
    grid.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;start={x:e.clientX,y:e.clientY,id:e.pointerId};try{grid.setPointerCapture(e.pointerId);}catch{}});
    grid.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));});
    grid.addEventListener('pointercancel',()=>{start=null;});
    restart();
});
