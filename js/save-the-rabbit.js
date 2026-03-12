class RabbitGame {
    constructor() {
        this.canvas = document.getElementById('rabbit-canvas'); if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d'); this.gridSize = 7;
        this.reset(); this.setup(); this.draw();
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }
    reset() { this.rabbit = {x:0, y:6}; this.fox = {x:6, y:6}; this.goal = {x:0, y:0}; this.turn = 'rabbit'; this.active = true; }
    setup() { this.canvas.width = 400; this.canvas.height = 400; }
    draw() {
        const w = 400/7, h = 400/7; this.ctx.clearRect(0,0,400,400);
        this.ctx.fillStyle = '#0f0208'; this.ctx.fillRect(0,0,400,400);
        for(let i=0; i<7; i++) for(let j=0; j<7; j++) {
            this.ctx.fillStyle = '#f48c06'; this.ctx.beginPath(); this.ctx.arc(i*w+w/2, j*h+h/2, 5, 0, Math.PI*2); this.ctx.fill();
        }
        this.ctx.font = "30px Arial";
        this.ctx.fillText("🏠", this.goal.x*w+w/4, this.goal.y*h+h*0.8);
        this.ctx.fillText("🐰", this.rabbit.x*w+w/4, this.rabbit.y*h+h*0.8);
        this.ctx.fillText("🦊", this.fox.x*w+w/4, this.fox.y*h+h*0.8);
    }
    handleClick(e) {
        if (!this.active) return;
        const r = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX-r.left)/(400/7)), y = Math.floor((e.clientY-r.top)/(400/7));
        this.attemptMove(x, y);
    }
    attemptMove(x, y) {
        const p = this.turn === 'rabbit' ? this.rabbit : this.fox;
        if (Math.abs(p.x-x) + Math.abs(p.y-y) === 1) {
            p.x = x; p.y = y;
            if (this.rabbit.x === this.goal.x && this.rabbit.y === this.goal.y) this.end("Rabbit Wins!");
            if (this.rabbit.x === this.fox.x && this.rabbit.y === this.fox.y) this.end("Fox Wins!");
            this.turn = this.turn === 'rabbit' ? 'fox' : 'rabbit'; this.draw();
            
            if (!isBotMode && window.gameMultiplayer?.conn) {
                window.gameMultiplayer.sendData('rabbit-move', {x, y});
            } else if (this.active && this.turn === 'fox') {
                setTimeout(() => this.makeBotMove(), 600);
            }
        }
    }
    makeBotMove() {
        const dx = Math.sign(this.rabbit.x - this.fox.x);
        const dy = Math.sign(this.rabbit.y - this.fox.y);
        // Preference to axis with more distance
        if (Math.abs(this.rabbit.x - this.fox.x) > Math.abs(this.rabbit.y - this.fox.y)) {
            this.attemptMove(this.fox.x + dx, this.fox.y);
        } else {
            this.attemptMove(this.fox.x, this.fox.y + dy);
        }
    }
    end(m) { this.active = false; alert(m); this.reset(); this.draw(); }
}
document.addEventListener('DOMContentLoaded', () => { window.rabbitGame = new RabbitGame(); });
