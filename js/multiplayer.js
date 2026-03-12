class Multiplayer {
    constructor() {
        this.peer = new Peer(); this.conn = null;
        this.peer.on('open', (id) => {
            document.getElementById('player-id-display').innerText = `ID: ${id.substring(0, 6)}`;
            document.getElementById('my-room-code').innerText = id;
        });
        this.peer.on('connection', (c) => { this.conn = c; this.setup(); alert("Player joined!"); });
        document.getElementById('btn-join-room').addEventListener('click', () => {
            const id = document.getElementById('input-join-code').value;
            this.conn = this.peer.connect(id);
            this.conn.on('open', () => { this.setup(); alert("Connected!"); });
        });
        document.getElementById('btn-copy-code').addEventListener('click', () => {
            navigator.clipboard.writeText(document.getElementById('my-room-code').innerText);
        });
    }
    setup() {
        this.conn.on('data', (data) => {
            if (data.type === 'ttt-move') window.tttGame?.makeMove(data.payload.index);
            if (data.type === 'rabbit-move') window.rabbitGame?.attemptMove(data.payload.x, data.payload.y);
            if (data.type === 'tigers-click') window.tigersGame?.handleNodeClick(data.payload.index);
        });
    }
    sendData(type, payload) { if (this.conn?.open) this.conn.send({ type, payload }); }
}
window.gameMultiplayer = new Multiplayer();
