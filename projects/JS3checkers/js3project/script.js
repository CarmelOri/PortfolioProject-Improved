const checkersElement=document.getElementById('checkers');
const restartButton=document.getElementById('restart');
const currentPlayerElement=document.getElementById('currentPlayer');
currentPlayerElement.setAttribute('role','status');
let board=[], currentPlayer='red', selectedPiece=null, validMoves=[], active=true, continuing=false;
const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const other=player=>player==='red'?'black':'red';
const directions=piece=>piece.king?[[1,1],[1,-1],[-1,1],[-1,-1]]:piece.piece==='red'?[[1,1],[1,-1]]:[[-1,1],[-1,-1]];
function movesFor(row,col) {
    const piece=board[row][col]; if(!piece)return [];
    const moves=[];
    for(const [dr,dc] of directions(piece)){
        let r=row+dr,c=col+dc,capture=null;
        while(inside(r,c)){
            const target=board[r][c];
            if(target){
                if(capture||target.piece===piece.piece)break;
                capture={row:r,col:c};
            } else {
                if(piece.king||!capture||Math.abs(r-row)===2) moves.push({row:r,col:c,capture});
                if(!piece.king)break;
            }
            r+=dr;c+=dc;
        }
    }
    return moves;
}
function allMoves(player){
    const list=[];
    board.forEach((line,row)=>line.forEach((piece,col)=>{if(piece?.piece===player)movesFor(row,col).forEach(move=>list.push({...move,fromRow:row,fromCol:col}));}));
    return list.some(m=>m.capture)?list.filter(m=>m.capture):list;
}
function render(){
    checkersElement.innerHTML='';
    for(let row=0;row<8;row++)for(let col=0;col<8;col++){
        const cell=document.createElement('button');cell.type='button';cell.className='cell '+((row+col)%2?'black':'white');
        cell.dataset.row=row;cell.dataset.col=col;const piece=board[row][col];
        cell.setAttribute('aria-label','Row '+(row+1)+', column '+(col+1)+': '+(piece?(piece.piece+(piece.king?' king':'')):'empty'));
        if(piece){const el=document.createElement('div');el.className='piece '+piece.piece;if(piece.king)el.textContent='K';cell.appendChild(el);}
        if(selectedPiece?.row===row&&selectedPiece?.col===col)cell.classList.add('selected');
        if(validMoves.some(m=>m.row===row&&m.col===col))cell.classList.add('highlight');
        cell.addEventListener('click',()=>clickCell(row,col));checkersElement.appendChild(cell);
    }
}
function display(message){currentPlayerElement.textContent=message||('Player: '+currentPlayer[0].toUpperCase()+currentPlayer.slice(1));currentPlayerElement.style.backgroundColor=currentPlayer==='red'?'#a22e26':'#263541';}
function clickCell(row,col){
    if(!active)return;
    const move=validMoves.find(m=>m.row===row&&m.col===col);
    if(selectedPiece&&move){movePiece(move);render();return;}
    if(continuing)return;
    if(board[row][col]?.piece===currentPlayer){
        selectedPiece={row,col};validMoves=allMoves(currentPlayer).filter(m=>m.fromRow===row&&m.fromCol===col);
    }else{selectedPiece=null;validMoves=[];}
    render();
}
function movePiece(move){
    const piece=board[selectedPiece.row][selectedPiece.col];
    board[selectedPiece.row][selectedPiece.col]=null;board[move.row][move.col]=piece;
    if(move.capture)board[move.capture.row][move.capture.col]=null;
    const promoted=!piece.king&&((currentPlayer==='red'&&move.row===7)||(currentPlayer==='black'&&move.row===0));
    if(promoted)piece.king=true;
    if(move.capture&&!promoted){
        const jumps=movesFor(move.row,move.col).filter(m=>m.capture);
        if(jumps.length){selectedPiece={row:move.row,col:move.col};validMoves=jumps;continuing=true;display('Continue capturing');return;}
    }
    selectedPiece=null;validMoves=[];continuing=false;
    const next=other(currentPlayer);
    if(!allMoves(next).length){active=false;display(currentPlayer[0].toUpperCase()+currentPlayer.slice(1)+' wins!');return;}
    currentPlayer=next;display();
}
function initializeBoard(){
    board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>((r+c)%2===1&&r<3)?{piece:'red',king:false}:((r+c)%2===1&&r>4)?{piece:'black',king:false}:null));
    currentPlayer='red';selectedPiece=null;validMoves=[];active=true;continuing=false;display();render();
}
restartButton.addEventListener('click',initializeBoard);
const help=document.createElement('p');help.className='game-hint';help.textContent='Captures are mandatory. Keep jumping when possible. Kings move along diagonals.';checkersElement.after(help);
initializeBoard();
