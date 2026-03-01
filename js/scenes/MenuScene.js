class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Background
    this.drawBackground(W, H);

    // Scanlines overlay
    this.drawScanlines(W, H);

    // Title
    this.add.text(W / 2, H * 0.22, 'SHOOTER', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '52px',
      color: '#f1c40f',
      stroke: '#e67e22',
      strokeThickness: 6,
      shadow: { color: '#c0392b', offsetX: 4, offsetY: 4, blur: 0, fill: true },
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.34, 'TOP-DOWN RETRO BLASTER', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#95a5a6',
    }).setOrigin(0.5);

    // Animated demo enemies
    this.spawnDemoEnemies(W, H);

    // Controls
    const ctrlY = H * 0.6;
    const controlText = [
      '  ARROW KEYS  move',
      '  MOUSE       aim',
      '  CLICK       shoot',
    ];
    this.add.text(W / 2, ctrlY, controlText.join('\n'), {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: '#7f8c8d',
      lineSpacing: 14,
      align: 'left',
    }).setOrigin(0.5);

    // Start button
    const btn = this.add.text(W / 2, H * 0.78, '[ PRESS ENTER TO START ]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: '#2ecc71',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    // Blink
    this.tweens.add({
      targets: btn,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped',
      easeParams: [1],
    });

    btn.on('pointerdown', () => this.startGame());
    this.input.keyboard.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard.on('keydown-SPACE', () => this.startGame());

    // Version
    this.add.text(8, H - 14, 'v1.0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#444',
    });
  }

  drawBackground(W, H) {
    const bg = this.add.graphics();
    // Dark gradient (simulated)
    bg.fillStyle(0x0d0d1a, 1);
    bg.fillRect(0, 0, W, H);

    // Grid lines
    bg.lineStyle(1, 0x1a2a4a, 0.5);
    const gridSize = 40;
    for (let x = 0; x < W; x += gridSize) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += gridSize) bg.lineBetween(0, y, W, y);

    // Glow center
    for (let r = 300; r > 0; r -= 40) {
      bg.fillStyle(0x162032, (300 - r) / 3000);
      bg.fillCircle(W / 2, H / 2, r);
    }
  }

  drawScanlines(W, H) {
    const sl = this.add.graphics();
    sl.fillStyle(0x000000, 0.08);
    for (let y = 0; y < H; y += 3) {
      sl.fillRect(0, y, W, 1);
    }
    sl.setDepth(100);
  }

  spawnDemoEnemies(W, H) {
    // Decorative orbiting shapes
    const centerX = W / 2;
    const centerY = H * 0.48;

    const shapes = [];
    const colors = [0xe74c3c, 0xe67e22, 0x8e44ad, 0x3498db];
    for (let i = 0; i < 4; i++) {
      const g = this.add.graphics();
      g.fillStyle(colors[i], 0.8);
      g.fillCircle(0, 0, 10 + i * 3);
      g.fillStyle(colors[i], 0.3);
      g.fillCircle(0, 0, 16 + i * 3);
      shapes.push(g);
    }

    this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        const t = this.time.now / 1000;
        shapes.forEach((s, i) => {
          const angle = t * (0.6 + i * 0.15) + (Math.PI * 2 / 4) * i;
          const r = 80 + i * 20;
          s.x = centerX + Math.cos(angle) * r;
          s.y = centerY + Math.sin(angle) * r * 0.4;
          s.rotation = angle;
        });
      },
    });
  }

  startGame() {
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene', { wave: 1, score: 0 });
    });
  }
}
