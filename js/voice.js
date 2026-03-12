class VoiceChat {
    constructor() {
        this.btn = document.getElementById('voice-control'); this.active = false;
        this.btn?.addEventListener('click', () => this.toggle());
    }
    async toggle() {
        if (!this.active) {
            try { await navigator.mediaDevices.getUserMedia({ audio: true }); this.btn.innerText = '🔊'; this.active = true; }
            catch (e) { alert("Mic denied"); }
        } else { this.btn.innerText = '🎤'; this.active = false; }
    }
}
document.addEventListener('DOMContentLoaded', () => { new VoiceChat(); });
