const MAX_WAVES = 100;
const BOMB_RADIUS = 220;

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.currentWave = data.wave || 1;
    this.score = data.score || 0;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;
    this.W = W;
    this.H = H;

    this.drawWorld(W, H);

    this.bullets = [];
    this.enemies = { list: [] };

    this.player = new Player(this, W / 2, H / 2);
    this.player.setDepth(10);

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    this.input.on('pointerdown', (ptr) => {
      if (ptr.leftButtonDown()) this.firePlayerBullet();
    });
    this.input.on('pointermove', () => {
      if (this.input.activePointer.leftButtonDown()) this.firePlayerBullet();
    });

    // State
    this.waveManager = null;
    this.magicBox = null;
    this.magicBoxTimer = null;
    this.gameEnded = false;
    this.betweenWaves = false;
    this.upgradeMenuActive = false;
    this.upgradeMenuObjects = [];

    // Wave clear
    this.events.on('waveClear', () => {
      if (this.gameEnded) return;
      this.betweenWaves = true;
      if (this.magicBox && !this.magicBox.dead) this.magicBox.expire();
      if (this.magicBoxTimer) { this.magicBoxTimer.remove(); this.magicBoxTimer = null; }
      this.events.emit('waveClearUI');

      if (this.currentWave >= MAX_WAVES) {
        this.time.delayedCall(1500, () => this.endGame('victory'));
      } else {
        this.time.delayedCall(2200, () => {
          if (!this.gameEnded) this.startWave(this.currentWave + 1);
        });
      }
    });

    // Start UI
    if (!this.scene.isActive('UIScene')) this.scene.launch('UIScene');

    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.time.delayedCall(600, () => {
      if (!this.gameEnded) this.startWave(this.currentWave);
    });
  }

  startWave(n) {
    this.currentWave = n;
    this.betweenWaves = false;
    this.magicBox = null;
    this.magicBoxTimer = null;

    this.enemies.list.forEach(e => e.destroy());
    this.enemies.list = [];

    if (this.waveManager) this.waveManager.destroy();
    this.waveManager = new WaveManager(this, n);

    // Magic box: appears at random point between 30–80% of wave spawning phase
    const waveDuration = this.waveManager.getSpawnDuration();
    const delay = waveDuration * (0.3 + Math.random() * 0.5);
    this.magicBoxTimer = this.time.delayedCall(delay, () => this.spawnMagicBox());

    this.events.emit('waveStart', n);
    this.waveManager.start();
  }

  spawnMagicBox() {
    if (this.gameEnded || this.betweenWaves || this.magicBox) return;
    const margin = 80;
    const x = margin + Math.random() * (this.W - margin * 2);
    const y = margin + Math.random() * (this.H - margin * 2);
    this.magicBox = new MagicBox(this, x, y, this.currentWave);
  }

  spawnBoss(tier) {
    if (this.gameEnded) return;
    const margin = 60;
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    switch (edge) {
      case 0: x = Math.random() * this.W; y = -margin; break;
      case 1: x = this.W + margin;         y = Math.random() * this.H; break;
      case 2: x = Math.random() * this.W; y = this.H + margin; break;
      case 3: x = -margin;                 y = Math.random() * this.H; break;
    }
    const boss = new Enemy(this, x, y, 'boss');
    // HP scales per tier: tier1=600, tier2=900, tier3=1200...
    const bossHp = 600 + (tier - 1) * 300;
    boss.maxHp = bossHp;
    boss.hp = bossHp;
    boss.drawHpBar();
    boss.setDepth(6);
    this.enemies.list.push(boss);
    this.events.emit('bossSpawned', tier);
  }

  spawnEnemy(type) {
    const margin = 60;
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    switch (edge) {
      case 0: x = Math.random() * this.W; y = -margin; break;
      case 1: x = this.W + margin;         y = Math.random() * this.H; break;
      case 2: x = Math.random() * this.W; y = this.H + margin; break;
      case 3: x = -margin;                 y = Math.random() * this.H; break;
    }
    const enemy = new Enemy(this, x, y, type);
    enemy.setDepth(5);
    this.enemies.list.push(enemy);
  }

  firePlayerBullet() {
    if (this.gameEnded || this.player.dead || this.upgradeMenuActive) return;
    const bullets = this.player.shoot();
    bullets.forEach(b => {
      b.setDepth(8);
      this.bullets.push(b);
    });
  }

  // ─── Upgrade Menu ────────────────────────────────────────────────

  showUpgradeMenu() {
    this.upgradeMenuActive = true;
    const W = this.W;
    const H = this.H;
    const objs = this.upgradeMenuObjects;

    // Overlay
    const overlay = this.add.graphics().setDepth(300);
    overlay.fillStyle(0x000000, 0.78);
    overlay.fillRect(0, 0, W, H);
    objs.push(overlay);

    // Title
    objs.push(this.add.text(W / 2, H * 0.18, 'CHOOSE UPGRADE', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#f1c40f',
      stroke: '#e67e22',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(301));

    const cardY = H * 0.5;
    const cardW = 200;
    const cardH = 160;
    const gap = 30;
    const totalW = cardW * 3 + gap * 2;
    const startX = (W - totalW) / 2;

    const cards = [
      {
        key: '1',
        title: 'FIRE POWER',
        icon: '🔥',
        desc: '+30% bullet\ndamage',
        color: 0xe74c3c,
        colorHex: '#e74c3c',
      },
      {
        key: '2',
        title: 'EXTRA BULLET',
        icon: '⚡',
        desc: '+1 parallel\nbullet',
        color: 0x3498db,
        colorHex: '#3498db',
      },
      {
        key: '3',
        title: 'BOMB',
        icon: '💣',
        desc: 'Collect bomb\n[SPACE] to use',
        color: 0x2ecc71,
        colorHex: '#2ecc71',
      },
    ];

    cards.forEach((card, i) => {
      const cx = startX + i * (cardW + gap) + cardW / 2;

      const bg = this.add.graphics().setDepth(301);
      bg.fillStyle(0x1a1a2e, 1);
      bg.fillRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH);
      bg.lineStyle(2, card.color, 1);
      bg.strokeRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH);
      objs.push(bg);

      // Key badge
      const badge = this.add.graphics().setDepth(302);
      badge.fillStyle(card.color, 1);
      badge.fillCircle(cx - cardW / 2 + 18, cardY - cardH / 2 + 18, 16);
      objs.push(badge);

      objs.push(this.add.text(cx - cardW / 2 + 18, cardY - cardH / 2 + 18, card.key, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#ffffff',
      }).setOrigin(0.5).setDepth(303));

      objs.push(this.add.text(cx, cardY - cardH / 2 + 45, card.title, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: card.colorHex,
      }).setOrigin(0.5).setDepth(302));

      objs.push(this.add.text(cx, cardY + 10, card.desc, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '9px',
        color: '#cccccc',
        lineSpacing: 8,
        align: 'center',
      }).setOrigin(0.5).setDepth(302));
    });

    // Hint
    objs.push(this.add.text(W / 2, H * 0.84, 'PRESS  1  2  or  3', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#7f8c8d',
    }).setOrigin(0.5).setDepth(301));

    // Key listeners (once)
    this._onKey1 = () => this.selectUpgrade(1);
    this._onKey2 = () => this.selectUpgrade(2);
    this._onKey3 = () => this.selectUpgrade(3);
    this.input.keyboard.once('keydown-ONE',   this._onKey1);
    this.input.keyboard.once('keydown-TWO',   this._onKey2);
    this.input.keyboard.once('keydown-THREE', this._onKey3);
  }

  selectUpgrade(choice) {
    // Remove stray listeners
    this.input.keyboard.off('keydown-ONE',   this._onKey1);
    this.input.keyboard.off('keydown-TWO',   this._onKey2);
    this.input.keyboard.off('keydown-THREE', this._onKey3);

    // Destroy menu objects
    this.upgradeMenuObjects.forEach(o => o.destroy());
    this.upgradeMenuObjects = [];
    this.upgradeMenuActive = false;

    if (choice === 1) {
      const pct = this.player.upgradeDamage();
      this.events.emit('upgradeApplied', { type: 'firepower', value: this.player.bulletDamage, pct });
    } else if (choice === 2) {
      this.player.upgradeParallel();
      this.events.emit('upgradeApplied', { type: 'parallel', value: this.player.parallelBullets });
    } else if (choice === 3) {
      this.player.addBomb();
      this.events.emit('bombUpdate', this.player.bombs);
    }
  }

  // ─── Bomb ─────────────────────────────────────────────────────────

  activateBomb() {
    if (this.player.bombs <= 0 || this.upgradeMenuActive || this.gameEnded || this.player.dead) return;
    this.player.bombs--;
    this.events.emit('bombUpdate', this.player.bombs);

    // Visual expanding ring
    const cx = this.player.x;
    const cy = this.player.y;
    const gfx = this.add.graphics().setDepth(15);

    let radius = 10;
    this.tweens.add({
      targets: { r: 10 },
      r: BOMB_RADIUS,
      duration: 450,
      ease: 'Power2',
      onUpdate: (tween, target) => {
        gfx.clear();
        const p = tween.progress;
        gfx.lineStyle(4, 0x00e5ff, 1 - p * 0.8);
        gfx.strokeCircle(cx, cy, target.r);
        gfx.fillStyle(0x00e5ff, 0.12 * (1 - p));
        gfx.fillCircle(cx, cy, target.r);
      },
      onComplete: () => gfx.destroy(),
    });

    this.cameras.main.shake(300, 0.015);

    // Damage all enemies in radius
    for (let i = this.enemies.list.length - 1; i >= 0; i--) {
      const e = this.enemies.list[i];
      if (e.dead) continue;
      const dist = Phaser.Math.Distance.Between(cx, cy, e.x, e.y);
      if (dist <= BOMB_RADIUS) {
        if (e.takeDamage(9999)) this.killEnemy(e, i);
      }
    }
  }

  // ─── Update ───────────────────────────────────────────────────────

  update(time, delta) {
    if (this.gameEnded) return;

    // Bomb key
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.upgradeMenuActive) {
      this.activateBomb();
    }

    // Freeze everything while upgrade menu is open
    if (this.upgradeMenuActive) return;

    if (!this.player.dead) {
      this.player.update(delta, this.cursors, this.input.activePointer);
      this.events.emit('hpUpdate', { hp: this.player.hp, maxHp: this.player.maxHp });
    } else {
      this.endGame('death');
      return;
    }

    // Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(delta);

      if (b.isOffScreen(this.W, this.H)) {
        b.destroy();
        this.bullets.splice(i, 1);
        continue;
      }

      // vs magic box
      if (this.magicBox && !this.magicBox.dead) {
        if (Phaser.Geom.Intersects.CircleToCircle(
          new Phaser.Geom.Circle(b.x, b.y, 6),
          this.magicBox.getBounds()
        )) {
          b.destroy();
          this.bullets.splice(i, 1);
          if (this.magicBox.takeDamage()) {
            this.magicBox = null;
            this.showUpgradeMenu();
          }
          continue;
        }
      }

      // vs enemies
      const bCircle = new Phaser.Geom.Circle(b.x, b.y, 6);
      let hit = false;
      for (let j = this.enemies.list.length - 1; j >= 0; j--) {
        const e = this.enemies.list[j];
        if (e.dead) continue;
        if (Phaser.Geom.Intersects.CircleToCircle(bCircle, e.getBounds())) {
          b.destroy();
          this.bullets.splice(i, 1);
          if (e.takeDamage(b.damage)) this.killEnemy(e, j);
          hit = true;
          break;
        }
      }
      if (hit) continue;
    }

    // Magic box tick
    if (this.magicBox && !this.magicBox.dead) {
      this.magicBox.update(delta);
      if (this.magicBox.dead) this.magicBox = null;
    }

    // Enemies
    for (let i = this.enemies.list.length - 1; i >= 0; i--) {
      const e = this.enemies.list[i];
      if (e.dead) continue;
      e.update(delta, this.player);

      if (!this.player.invincible) {
        const dist = Phaser.Math.Distance.Between(e.x, e.y, this.player.x, this.player.y);
        if (dist < e.size * 0.8 + 12) this.player.takeDamage(e.damage);
      }
    }
  }

  killEnemy(enemy, index) {
    const points = { basic: 100, chaser: 150, tank: 300, boss: 2000 }[enemy.type] || 100;
    this.score += points;
    this.player.addScore(points);
    this.events.emit('scoreUpdate', this.score);

    // HP regen: +3 per kill, slower the lower the HP
    // At 100% HP: 3 regen (but capped so no overheal)
    // At 50% HP: still 3 per kill — just needs more kills to reach full
    if (this.player.hp < this.player.maxHp) {
      const regen = enemy.type === 'boss' ? 20 : 3;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + regen);
    }

    enemy.spawnDeathParticles();

    const popup = this.add.text(enemy.x, enemy.y - 20, '+' + points, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#f1c40f',
    }).setOrigin(0.5).setDepth(20);
    this.tweens.add({
      targets: popup,
      y: popup.y - 30,
      alpha: 0,
      duration: 700,
      onComplete: () => popup.destroy(),
    });

    enemy.destroy();
    this.enemies.list.splice(index, 1);
    if (this.waveManager) this.waveManager.onEnemyKilled();
  }

  endGame(reason) {
    if (this.gameEnded) return;
    this.gameEnded = true;
    if (this.waveManager) this.waveManager.destroy();
    if (this.magicBoxTimer) this.magicBoxTimer.remove();
    this.upgradeMenuObjects.forEach(o => o.destroy());

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop('UIScene');
      if (reason === 'death') {
        this.scene.start('GameOverScene', { score: this.score, wave: this.currentWave });
      } else {
        this.scene.start('VictoryScene', { score: this.score });
      }
    });
  }

  drawWorld(W, H) {
    const bg = this.add.graphics().setDepth(0);
    bg.fillStyle(0x0d0d1a, 1);
    bg.fillRect(0, 0, W, H);
    bg.lineStyle(1, 0x1a2a4a, 0.6);
    const gs = 50;
    for (let x = 0; x < W; x += gs) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += gs) bg.lineBetween(0, y, W, y);
    for (let r = 250; r > 0; r -= 30) {
      bg.fillStyle(0x162040, (250 - r) / 2500);
      bg.fillCircle(W / 2, H / 2, r);
    }
    const sl = this.add.graphics().setDepth(200);
    sl.fillStyle(0x000000, 0.06);
    for (let y = 0; y < H; y += 3) sl.fillRect(0, y, W, 1);
    bg.lineStyle(3, 0x2c3e50, 1);
    bg.strokeRect(1, 1, W - 2, H - 2);
  }

  shutdown() {
    if (this.waveManager) this.waveManager.destroy();
    if (this.magicBoxTimer) this.magicBoxTimer.remove();
    this.bullets.forEach(b => b.destroy());
    this.enemies.list.forEach(e => e.destroy());
    if (this.magicBox && !this.magicBox.dead) this.magicBox.expire();
  }
}
