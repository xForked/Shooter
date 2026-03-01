class VictoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'VictoryScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.graphics();
    bg.fillStyle(0x0d0d1a, 1);
    bg.fillRect(0, 0, W, H);

    // Stars
    for (let i = 0; i < 80; i++) {
      bg.fillStyle(0xffffff, Math.random() * 0.8 + 0.2);
      bg.fillCircle(Math.random() * W, Math.random() * H, Math.random() * 2);
    }

    // Title
    const title = this.add.text(W / 2, H * 0.2, 'YOU WIN!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '48px',
      color: '#f1c40f',
      stroke: '#e67e22',
      strokeThickness: 5,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    this.add.text(W / 2, H * 0.4, 'ALL 100 WAVES CLEARED!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#2ecc71',
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.52, 'FINAL SCORE: ' + this.finalScore, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    // Confetti-like particles
    this.spawnConfetti(W, H);

    // Buttons
    const playAgain = this.add.text(W / 2, H * 0.72, '[ PLAY AGAIN ]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#2ecc71',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const menuBtn = this.add.text(W / 2, H * 0.82, '[ MAIN MENU ]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#3498db',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    playAgain.on('pointerover', () => playAgain.setColor('#ffffff'));
    playAgain.on('pointerout', () => playAgain.setColor('#2ecc71'));
    playAgain.on('pointerdown', () => {
      this.scene.stop('UIScene');
      this.scene.start('GameScene', { wave: 1, score: 0 });
    });

    menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#3498db'));
    menuBtn.on('pointerdown', () => {
      this.scene.stop('UIScene');
      this.scene.start('MenuScene');
    });

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  spawnConfetti(W, H) {
    const colors = [0xf1c40f, 0xe74c3c, 0x2ecc71, 0x3498db, 0x9b59b6];
    for (let i = 0; i < 40; i++) {
      const g = this.add.graphics();
      const color = colors[Math.floor(Math.random() * colors.length)];
      g.fillStyle(color, 1);
      g.fillRect(-4, -4, 8, 8);
      g.x = Math.random() * W;
      g.y = -20;

      this.tweens.add({
        targets: g,
        y: H + 20,
        x: g.x + (Math.random() - 0.5) * 200,
        rotation: Math.random() * Math.PI * 4,
        delay: Math.random() * 2000,
        duration: 2000 + Math.random() * 2000,
        repeat: -1,
        ease: 'Linear',
      });
    }
  }
}
