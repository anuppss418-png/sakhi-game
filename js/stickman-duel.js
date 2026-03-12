/**
 * Stickman Sword Duel Engine
 * Features: Gesture recognition, 2D Physics, Combat, Banita's Hair Physics
 */

class StickmanDuel {
    constructor() {
        this.canvas = document.getElementById('duel-canvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.players = [];
        this.particles = [];
        this.lastTime = 0;
        this.groundY = 0;
        
        // Gesture Tracking
        this.touchStart = { x: 0, y: 0, t: 0 };
        this.isDragging = false;
        
        this.init();
    }

    init() {
        window.addEventListener('resize', () => this.resize());
        this.resize();
        
        // Input Listeners
        this.canvas.addEventListener('touchstart', (e) => this.handleStart(e.touches[0].clientX, e.touches[0].clientY), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: false });
        this.canvas.addEventListener('mousedown', (e) => this.handleStart(e.clientX, e.clientY));
        this.canvas.addEventListener('mouseup', (e) => this.handleEnd(e.clientX, e.clientY));
        
        // Prevent default gestures
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

        requestAnimationFrame((t) => this.loop(t));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.groundY = this.canvas.height - 100;
    }

    start(char, wpn) {
        this.players = [];
        this.players.push(new Player(this.canvas.width * 0.2, this.groundY, char, wpn, true));
        this.players.push(new Player(this.canvas.width * 0.8, this.groundY, 'banita', 'katana', false)); // Bot for now
        
        document.getElementById('name-p1').innerText = char;
        document.getElementById('name-p2').innerText = 'Bot (Banita)';
        document.getElementById('hp-p1').style.width = '100%';
        document.getElementById('hp-p2').style.width = '100%';
    }

    handleStart(x, y) {
        this.touchStart = { x, y, t: Date.now() };
    }

    handleEnd(x, y) {
        const dx = x - this.touchStart.x;
        const dy = y - this.touchStart.y;
        const dt = Date.now() - this.touchStart.t;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 20 && dt < 250) {
            this.players[0].trigger('attack');
        } else if (dist > 50) {
            if (Math.abs(dy) > Math.abs(dx)) {
                if (dy < -50) this.players[0].trigger('jump');
                else if (dy > 50) this.players[0].trigger('down');
            } else {
                if (dx > 50) this.players[0].trigger('move-right');
                else if (dx < -50) this.players[0].trigger('move-left');
            }
        }
    }

    loop(t) {
        const dt = (t - this.lastTime) / 1000;
        this.lastTime = t;

        this.update(dt);
        this.draw();
        requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        this.players.forEach(p => p.update(dt, this.groundY));
        
        // Simple Collision
        if (Math.abs(this.players[0].x - this.players[1].x) < 50 && Math.abs(this.players[0].y - this.players[1].y) < 20) {
           // Basic logic for sword hit or push
        }
    }

    draw() {
        this.ctx.fillStyle = '#0f0208';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Ground
        this.ctx.strokeStyle = 'var(--glass-border)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY);
        this.ctx.lineTo(this.canvas.width, this.groundY);
        this.ctx.stroke();

        this.players.forEach(p => p.draw(this.ctx));
    }
}

class Player {
    constructor(x, y, char, wpn, isP1) {
        this.x = x; this.y = y;
        this.char = char; this.wpn = wpn;
        this.isP1 = isP1;
        this.hp = 100;
        this.vx = 0; this.vy = 0;
        this.isGrounded = true;
        this.state = 'idle';
        this.dir = isP1 ? 1 : -1;
        this.animFrame = 0;
        
        // Physics Const
        this.gravity = 1500;
        this.jumpForce = -700;
        
        // Banita Hair
        this.hair = [];
        if (char === 'banita') {
            for(let i=0; i<8; i++) this.hair.push({x, y: y-50, ox: x, oy: y-50});
        }
    }

    trigger(action) {
        switch(action) {
            case 'jump': if(this.isGrounded) { this.vy = this.jumpForce; this.isGrounded = false; } break;
            case 'move-right': this.vx = 300; this.dir = 1; break;
            case 'move-left': this.vx = -300; this.dir = -1; break;
            case 'attack': this.state = 'attack'; setTimeout(() => this.state='idle', 300); break;
        }
    }

    update(dt, groundY) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= 0.9; // Friction

        if (!this.isGrounded) {
            this.vy += this.gravity * dt;
            if (this.y >= groundY) {
                this.y = groundY;
                this.vy = 0;
                this.isGrounded = true;
            }
        }

        if (this.char === 'banita') this.updateHair();
    }

    updateHair() {
        // Simple verlet-ish hair physics
        let headX = this.x; let headY = this.y - 45;
        this.hair[0].x = headX - this.dir * 5; this.hair[0].y = headY;
        for(let i=1; i<this.hair.length; i++) {
            let p = this.hair[i];
            let prev = this.hair[i-1];
            let dx = p.x - prev.x;
            let dy = p.y - prev.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist > 5) {
                p.x = prev.x + (dx/dist)*5;
                p.y = prev.y + (dy/dist)*5;
            }
            p.y += 2; // Gravity on hair
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        
        // Body
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -40); // Torso
        ctx.stroke();

        // Head
        ctx.beginPath();
        ctx.arc(0, -50, 8, 0, Math.PI*2);
        ctx.stroke();

        // Arms (Dynamic based on state)
        if (this.state === 'attack') {
            ctx.beginPath();
            ctx.moveTo(0, -30); ctx.lineTo(this.dir * 30, -35); // Arm
            ctx.stroke();
            this.drawSword(ctx, this.dir*30, -35);
        } else {
            ctx.beginPath();
            ctx.moveTo(0, -30); ctx.lineTo(this.dir * 15, -15);
            ctx.stroke();
            this.drawSword(ctx, this.dir*15, -15);
        }

        // Legs
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-10, 20); ctx.moveTo(0, 0); ctx.lineTo(10, 20);
        ctx.stroke();

        ctx.restore();

        // Draw Hair for Banita
        if (this.char === 'banita') {
            ctx.strokeStyle = '#c9ada7'; ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.hair[0].x, this.hair[0].y);
            for(let i=1; i<this.hair.length; i++) ctx.lineTo(this.hair[i].x, this.hair[i].y);
            ctx.stroke();
        }
    }

    drawSword(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(this.state === 'attack' ? 0 : this.dir * Math.PI/4);
        ctx.strokeStyle = this.wpn === 'fire' ? '#ff4d00' : (this.wpn === 'ice' ? '#00b4d8' : '#adb5bd');
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke();
        
        if(this.wpn === 'fire') { /* Add particles/glow */ }
        ctx.restore();
    }
}

window.stickmanGameEngine = new StickmanDuel();
