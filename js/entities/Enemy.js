class Enemy extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type) {
    super(scene, x, y);
    scene.add.existing(this);

    this.type = type;
    const stats = ENEMY_STATS[type];
    this.maxHp = stats.hp;
    this.hp = stats.hp;
    this.speed = stats.speed;
    this.damage = stats.damage;
    this.color = stats.color;
    this.size = stats.size;
    this.dead = false;

    // Wobble for chaser
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.wobbleAmp = type === 'chaser' ? 60 : 0;

    // Body graphics
    this.body_gfx = scene.add.graphics();
    this.drawBody();
    this.add(this.body_gfx);

    // HP bar — boss gets wider bar
    const barW = type === 'boss' ? this.size * 3 : this.size * 2;
    const barH = type === 'boss' ? 6 : 4;
    this._barW = barW;
    this._barH = barH;

    this.hpBg = scene.add.graphics();
    this.hpBg.fillStyle(0x333333, 1);
    this.hpBg.fillRect(-barW / 2, -this.size - 12, barW, barH);
    this.add(this.hpBg);

    this.hpBar = scene.add.graphics();
    this.add(this.hpBar);
    this.drawHpBar();

    // Flash tween ref
    this.flashTween = null;
    this.hitFlash = false;
  }

  drawBody() {
    const g = this.body_gfx;
    g.clear();
    const s = this.size;

    if (this.type === 'basic') {
      // Diamond shape
      g.fillStyle(this.hitFlash ? 0xffffff : this.color, 1);
      g.fillTriangle(-s, 0, 0, -s, s, 0);
      g.fillTriangle(-s, 0, 0, s, s, 0);
      // Eyes
      g.fillStyle(0xffffff, 1);
      g.fillCircle(-s * 0.25, -s * 0.1, s * 0.2);
      g.fillCircle(s * 0.25, -s * 0.1, s * 0.2);
      g.fillStyle(0x000000, 1);
      g.fillCircle(-s * 0.25, -s * 0.1, s * 0.1);
      g.fillCircle(s * 0.25, -s * 0.1, s * 0.1);
    } else if (this.type === 'chaser') {
      // Spiky triangle
      g.fillStyle(this.hitFlash ? 0xffffff : this.color, 1);
      g.fillTriangle(0, -s * 1.2, -s, s * 0.8, s, s * 0.8);
      // Spikes
      g.fillStyle(this.hitFlash ? 0xffffff : Phaser.Display.Color.IntegerToColor(this.color).lighten(20).color, 1);
      g.fillTriangle(-s * 1.1, -s * 0.3, -s * 0.5, s * 0.2, -s * 0.3, -s * 0.8);
      g.fillTriangle(s * 1.1, -s * 0.3, s * 0.5, s * 0.2, s * 0.3, -s * 0.8);
      // Eye
      g.fillStyle(0xffffff, 1);
      g.fillCircle(0, -s * 0.1, s * 0.25);
      g.fillStyle(0xff0000, 1);
      g.fillCircle(0, -s * 0.1, s * 0.12);
    } else if (this.type === 'tank') {
      // Hexagon-ish bulk
      g.fillStyle(this.hitFlash ? 0xffffff : this.color, 1);
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push({ x: Math.cos(a) * s, y: Math.sin(a) * s });
      }
      g.fillPoints(pts, true);
      g.lineStyle(2, 0xffffff, 0.3);
      g.strokePoints(pts, true);
      g.fillStyle(0xffd700, 1);
      g.fillCircle(-s * 0.3, -s * 0.15, s * 0.22);
      g.fillCircle(s * 0.3, -s * 0.15, s * 0.22);
      g.fillStyle(0x000000, 1);
      g.fillCircle(-s * 0.3, -s * 0.15, s * 0.1);
      g.fillCircle(s * 0.3, -s * 0.15, s * 0.1);

    } else if (this.type === 'boss') {
      // Outer glow ring
      g.fillStyle(this.hitFlash ? 0xffffff : 0x8e0000, 0.25);
      g.fillCircle(0, 0, s * 1.6);

      // 6 outer spikes
      const spikeColor = this.hitFlash ? 0xffffff : 0x8e0000;
      g.fillStyle(spikeColor, 1);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const p1x = Math.cos(a - 0.22) * s * 0.85;
        const p1y = Math.sin(a - 0.22) * s * 0.85;
        const p2x = Math.cos(a + 0.22) * s * 0.85;
        const p2y = Math.sin(a + 0.22) * s * 0.85;
        const p3x = Math.cos(a) * s * 1.55;
        const p3y = Math.sin(a) * s * 1.55;
        g.fillTriangle(p1x, p1y, p2x, p2y, p3x, p3y);
      }

      // Main hexagon body
      g.fillStyle(this.hitFlash ? 0xffffff : this.color, 1);
      const bpts = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        bpts.push({ x: Math.cos(a) * s, y: Math.sin(a) * s });
      }
      g.fillPoints(bpts, true);

      // Armor border
      g.lineStyle(3, 0xff4444, 0.8);
      g.strokePoints(bpts, true);

      // Inner dark ring
      g.fillStyle(0x1a0000, 0.5);
      g.fillCircle(0, 0, s * 0.55);

      // Three glowing eyes
      g.fillStyle(0xff0000, 1);
      g.fillCircle(-s * 0.32, -s * 0.08, s * 0.18);
      g.fillCircle(0,         -s * 0.08, s * 0.18);
      g.fillCircle(s * 0.32,  -s * 0.08, s * 0.18);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(-s * 0.32, -s * 0.08, s * 0.08);
      g.fillCircle(0,         -s * 0.08, s * 0.08);
      g.fillCircle(s * 0.32,  -s * 0.08, s * 0.08);

      // Crown spikes on top
      g.fillStyle(this.hitFlash ? 0xffffff : 0xffd700, 1);
      g.fillTriangle(-s * 0.4, -s * 0.7, -s * 0.25, -s * 1.2, -s * 0.1, -s * 0.7);
      g.fillTriangle(-s * 0.1, -s * 0.7,  s * 0.05,  -s * 1.35, s * 0.2,  -s * 0.7);
      g.fillTriangle(s * 0.2,  -s * 0.7,  s * 0.35,  -s * 1.2,  s * 0.5,  -s * 0.7);
    }
  }

  drawHpBar() {
    const g = this.hpBar;
    g.clear();
    const pct = this.hp / this.maxHp;
    const barColor = pct > 0.6 ? 0x2ecc71 : pct > 0.3 ? 0xf39c12 : 0xe74c3c;
    g.fillStyle(barColor, 1);
    g.fillRect(-this._barW / 2, -this.size - 12, this._barW * pct, this._barH);
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.drawHpBar();

    // Flash white
    this.hitFlash = true;
    this.drawBody();
    this.scene.time.delayedCall(80, () => {
      this.hitFlash = false;
      this.drawBody();
    });

    if (this.hp <= 0 && !this.dead) {
      this.dead = true;
      return true; // killed
    }
    return false;
  }

  update(delta, player) {
    if (this.dead) return;
    const dt = delta / 1000;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 1) {
      const nx = dx / dist;
      const ny = dy / dist;

      // Wobble for chaser
      let wx = 0, wy = 0;
      if (this.type === 'chaser') {
        this.wobblePhase += delta * 0.005;
        wx = Math.sin(this.wobblePhase) * this.wobbleAmp * dt;
        wy = Math.cos(this.wobblePhase * 0.7) * this.wobbleAmp * dt;
      }

      this.x += nx * this.speed * dt + wx;
      this.y += ny * this.speed * dt + wy;
    }

    // Rotate toward player
    this.rotation = Math.atan2(dy, dx) + Math.PI / 2;
  }

  spawnDeathParticles() {
    const scene = this.scene;
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.5;
      const speed = 80 + Math.random() * 120;
      const p = scene.add.graphics();
      p.fillStyle(this.color, 1);
      p.fillCircle(0, 0, 3 + Math.random() * 3);
      p.x = this.x;
      p.y = this.y;
      scene.tweens.add({
        targets: p,
        x: p.x + Math.cos(angle) * speed,
        y: p.y + Math.sin(angle) * speed,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 400 + Math.random() * 200,
        ease: 'Power2',
        onComplete: () => p.destroy(),
      });
    }
  }

  getBounds() {
    return new Phaser.Geom.Circle(this.x, this.y, this.size * 0.85);
  }
}
