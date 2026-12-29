const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const restartButton = document.getElementById('restart');
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = true;
const status = document.createElement('p');
status.id = 'game-status'; status.setAttribute('role','status');
boardElement.before(status);
status.textContent = 'X’s turn';

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const handleResultValidation = () => {
    let roundWon = false;
    for (let i = 0; i < 8; i++) {
        const winCondition = winningConditions[i];
        const a = board[winCondition[0]];
        const b = board[winCondition[1]];
        const c = board[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            winCondition.forEach(index => cells[index].classList.add('winning'));
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        setStatusMessage(currentPlayer + ' wins!');
        isGameActive = false;
        return;
    }

    if (!board.includes('')) {
        setStatusMessage('Draw!');
        isGameActive = false;
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    setStatusMessage(currentPlayer + '’s turn');
};

const setStatusMessage = (message) => {
    status.textContent = message;
};

const handleCellClick = (event) => {
    const clickedCell = event.currentTarget;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !isGameActive) {
        return;
    }

    board[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.setAttribute('aria-label','Cell '+(clickedCellIndex+1)+': '+currentPlayer);
    handleResultValidation();
};

const handleRestartGame = () => {
    board = ['', '', '', '', '', '', '', '', ''];
    isGameActive = true;
    currentPlayer = 'X';

    setStatusMessage('X’s turn');
    cells.forEach((cell,index) => {
        cell.classList.remove('winning'); cell.setAttribute('aria-label','Cell '+(index+1)+': empty');
        cell.textContent = '';
    });
};

cells.forEach((cell,index) => { cell.tabIndex=0; cell.setAttribute('role','button'); cell.setAttribute('aria-label','Cell '+(index+1)+': empty'); cell.addEventListener('click',handleCellClick); cell.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();cell.click();}}); });
restartButton.addEventListener('click', handleRestartGame);


