class TigersGame {
    constructor() {
        this.container = document.getElementById('tigers-board-container'); if (!this.container) return;
        this.reset(); this.render();
    }
    reset() {
        this.board = Array(25).fill(null);
        [0, 4, 20, 24].forEach(i => this.board[i] = 'tiger');
        this.turn = 'fawn'; this.fawnsPlaced = 0; this.captured = 0; this.selected = null; this.active = true;
    }
    render() {
        this.container.innerHTML = ''; this.container.style.display = 'grid';
        this.container.style.gridTemplateColumns = 'repeat(5, 50px)'; this.container.style.gap = '10px';
        for (let i = 0; i < 25; i++) {
            const btn = document.createElement('div'); btn.style.width = '50px'; btn.style.height = '50px';
            btn.style.background = 'var(--glass)'; btn.style.borderRadius = '50%'; btn.style.display = 'flex';
            btn.style.justifyContent = 'center'; btn.style.alignItems = 'center'; btn.innerText = this.board[i] === 'tiger' ? '🐯' : (this.board[i] === 'fawn' ? '🦌' : '');
            btn.addEventListener('click', () => this.handleNodeClick(i));
            this.container.appendChild(btn);
        }
    }
    handleNodeClick(i) {
        if (!this.active) return;
        if (this.turn === 'fawn') {
            if (this.fawnsPlaced < 20) { if (!this.board[i]) { this.board[i] = 'fawn'; this.fawnsPlaced++; this.endTurn(); } }
        } else {
            if (this.board[i] === 'tiger') this.selected = i;
            else if (this.selected !== null && !this.board[i]) {
                const diff = i - this.selected;
                if ([1, -1, 5, -5].includes(diff)) { this.board[this.selected] = null; this.board[i] = 'tiger'; this.endTurn(); }
            }
        }
        this.render();

        if (this.active && this.turn === 'tiger' && isBotMode) {
            setTimeout(() => this.makeBotMove(), 700);
        }
    }
    makeBotMove() {
        const tigerIndices = this.board.map((v, i) => v === 'tiger' ? i : null).filter(v => v !== null);
        for (const tidx of tigerIndices) {
            const neighbors = [tidx-1, tidx+1, tidx-5, tidx+5].filter(n => n >= 0 && n < 25 && !this.board[n]);
            if (neighbors.length) {
                this.selected = tidx;
                this.handleNodeClick(neighbors[0]);
                break;
            }
        }
    }
    endTurn() { this.turn = this.turn === 'fawn' ? 'tiger' : 'fawn'; }
}
document.addEventListener('DOMContentLoaded', () => { window.tigersGame = new TigersGame(); });
