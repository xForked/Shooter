class MagicBox extends Phaser.GameObjects.Container {
  constructor(scene, x, y, waveNumber = 1) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setDepth(7);

    // HP scales with wave: wave 1-9 = 2, wave 10-29 = 3, wave 30-59 = 4, wave 60+ = 5 (capped)
    this.hp = Math.min(5, 2 + Math.floor(waveNumber / 10));
    this.dead = false;
    this.lifetime = 5000;
    this.elapsed = 0;
    this.hitFlash = false;

    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    this.barBg = scene.add.graphics();
    this.barBg.fillStyle(0x333333, 1);
    this.barBg.fillRect(-20, -32, 40, 5);
    this.add(this.barBg);

    this.barFill = scene.add.graphics();
    this.add(this.barFill);

    this.label = scene.add.text(0, -1, '?', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: '#ffffff',
    }).setOrigin(0.5);
    this.add(this.label);

    this.drawBox();
    this.updateBar(1);

    this.pulseTween = scene.tweens.add({
      targets: this,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  drawBox() {
    const g = this.gfx;
    g.clear();
    const s = 20;
    const color = this.hitFlash ? 0xffffff : 0xf1c40f;
    const dark  = this.hitFlash ? 0xdddddd : 0xd4ac0d;

    g.fillStyle(color, 1);
    g.fillRect(-s, -s, s * 2, s * 2);

    g.fillStyle(dark, 1);
    g.fillRect(-s, -s,     s * 2, 4);
    g.fillRect(-s, s - 4,  s * 2, 4);
    g.fillRect(-s, -s,     4, s * 2);
    g.fillRect(s - 4, -s,  4, s * 2);

    g.fillStyle(dark, 0.5);
    g.fillRect(-2, -s + 4, 4, s * 2 - 8);
    g.fillRect(-s + 4, -2, s * 2 - 8, 4);

    g.lineStyle(2, 0xffd700, 0.6);
    g.strokeRect(-s - 4, -s - 4, s * 2 + 8, s * 2 + 8);
  }

  updateBar(pct) {
    const g = this.barFill;
    g.clear();
    const color = pct > 0.5 ? 0x2ecc71 : pct > 0.25 ? 0xf39c12 : 0xe74c3c;
    g.fillStyle(color, 1);
    g.fillRect(-20, -32, 40 * pct, 5);
  }

  update(delta) {
    if (this.dead) return;
    this.elapsed += delta;

    const pct = 1 - this.elapsed / this.lifetime;
    this.updateBar(pct);

    // Blink fast in last 2 seconds
    if (this.elapsed > this.lifetime - 2000) {
      this.label.setAlpha(Math.sin(this.elapsed * 0.02) > 0 ? 1 : 0.2);
    }

    if (this.elapsed >= this.lifetime) {
      this.expire();
    }
  }

  takeDamage() {
    if (this.dead) return false;
    this.hp--;

    this.hitFlash = true;
    this.drawBox();
    this.scene.time.delayedCall(80, () => {
      if (!this.dead) { this.hitFlash = false; this.drawBox(); }
    });

    if (this.hp <= 0) {
      this._destroyWithReward();
      return true;
    }
    return false;
  }

  expire() {
    if (this.dead) return;
    this.dead = true;
    if (this.pulseTween) { this.pulseTween.stop(); this.pulseTween = null; }
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 0,
      scaleY: 0,
      duration: 300,
      onComplete: () => { if (this.scene) super.destroy(); },
    });
  }

  _destroyWithReward() {
    if (this.dead) return;
    this.dead = true;
    if (this.pulseTween) { this.pulseTween.stop(); this.pulseTween = null; }
    this._spawnRewardParticles();
    super.destroy();
  }

  _spawnRewardParticles() {
    const scene = this.scene;
    if (!scene) return;
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i + Math.random() * 0.3;
      const speed = 80 + Math.random() * 100;
      const g = scene.add.graphics();
      // Simple diamond particle (no fillStar)
      const ps = 5 + Math.random() * 4;
      g.fillStyle(0xf1c40f, 1);
      g.fillTriangle(0, -ps, ps, 0, 0, ps);
      g.fillTriangle(0, -ps, -ps, 0, 0, ps);
      g.x = this.x;
      g.y = this.y;
      scene.tweens.add({
        targets: g,
        x: g.x + Math.cos(angle) * speed,
        y: g.y + Math.sin(angle) * speed,
        alpha: 0,
        rotation: Math.PI * 2,
        duration: 500 + Math.random() * 200,
        ease: 'Power2',
        onComplete: () => g.destroy(),
      });
    }
  }

  getBounds() {
    return new Phaser.Geom.Circle(this.x, this.y, 22);
  }
}
