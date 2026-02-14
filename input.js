// ===== REWIND RUNNER — Input System =====
const Input = {
    _keys: {},
    _justPressed: {},

    init() {
        addEventListener('keydown', e => {
            if (!this._keys[e.code]) this._justPressed[e.code] = true;
            this._keys[e.code] = true;
            e.preventDefault();
        });
        addEventListener('keyup', e => {
            this._keys[e.code] = false;
            e.preventDefault();
        });
    },

    // Was key JUST pressed this frame?
    pressed(code) { return !!this._justPressed[code]; },

    // Is key currently held down?
    held(code) { return !!this._keys[code]; },

    // Clear per-frame state — call at end of each frame
    endFrame() {
        for (let k in this._justPressed) delete this._justPressed[k];
    },

    // Convenience helpers for common actions
    jumpPressed() { return this.pressed('Space') || this.pressed('ArrowUp') || this.pressed('KeyW'); },
    jumpHeld() { return this.held('Space') || this.held('ArrowUp') || this.held('KeyW'); },
    dashPressed() { return this.pressed('ShiftLeft') || this.pressed('ShiftRight'); },
    slideHeld() { return this.held('ArrowDown') || this.held('KeyS'); },
    abilityPressed() { return this.pressed('KeyE'); },
    resetPressed() { return this.pressed('KeyR'); },
    enterPressed() { return this.pressed('Enter'); },
    spacePressed() { return this.pressed('Space'); },
    debugPressed() { return this.pressed('F1'); },
    downPressed() { return this.pressed('ArrowDown') || this.pressed('KeyS'); },

    // Returns -1, 0, or 1
    moveX() {
        let mx = 0;
        if (this.held('ArrowLeft') || this.held('KeyA')) mx = -1;
        if (this.held('ArrowRight') || this.held('KeyD')) mx = 1;
        return mx;
    }
};

Input.init();
