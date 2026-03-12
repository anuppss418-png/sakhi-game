class TicTacToe {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'heart';
        this.gameActive = true;
        this.cells = document.querySelectorAll('.cell');
        this.resetBtn = document.getElementById('ttt-reset');
        this.init();
    }
    init() {
        this.cells.forEach(cell => cell.addEventListener('click', (e) => this.handleCellClick(e)));
        this.resetBtn?.addEventListener('click', () => this.reset());
    }
    handleCellClick(e) {
        const index = e.target.getAttribute('data-index');
        if (this.board[index] || !this.gameActive) return;
        this.makeMove(index);
        
        if (!isBotMode && window.gameMultiplayer?.conn) {
            window.gameMultiplayer.sendData('ttt-move', { index });
        } else if (this.gameActive && this.currentPlayer === 'rose') {
            setTimeout(() => this.makeAiMove(), 500);
        }
    }
    makeMove(index) {
        this.board[index] = this.currentPlayer;
        this.cells[index].classList.add(this.currentPlayer);
        if (this.checkWin()) return this.endGame(false);
        if (this.checkDraw()) return this.endGame(true);
        this.currentPlayer = this.currentPlayer === 'heart' ? 'rose' : 'heart';
        this.updateUI();
    }
    makeAiMove() {
        const available = this.board.map((v, i) => v === null ? i : null).filter(v => v !== null);
        if (available.length) this.makeMove(available[Math.floor(Math.random() * available.length)]);
    }
    checkWin() {
        const win = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        return win.some(c => c.every(i => this.board[i] === this.currentPlayer));
    }
    checkDraw() { return this.board.every(cell => cell !== null); }
    updateUI() {
        document.querySelector('.player.p1').classList.toggle('active', this.currentPlayer === 'heart');
        document.querySelector('.player.p2').classList.toggle('active', this.currentPlayer === 'rose');
    }
    endGame(draw) {
        this.gameActive = false;
        const msg = draw ? "It's a Draw!" : `${this.currentPlayer === 'heart' ? "You" : "Opponent"} Won!`;
        document.getElementById('modal-title').innerText = msg;
        document.getElementById('modal-message').innerText = draw ? "Romantic standoff." : "A master of strategy.";
        document.getElementById('modal-container').classList.remove('hidden');
    }
    reset() {
        this.board.fill(null); this.currentPlayer = 'heart'; this.gameActive = true;
        this.cells.forEach(c => c.classList.remove('heart', 'rose'));
        this.updateUI();
    }
}
document.addEventListener('DOMContentLoaded', () => { window.tttGame = new TicTacToe(); });
