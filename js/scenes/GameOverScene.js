class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.wave = data.wave || 1;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Dark overlay
    const bg = this.add.graphics();
    bg.fillStyle(0x0d0d1a, 1);
    bg.fillRect(0, 0, W, H);

    // Grid
    bg.lineStyle(1, 0x1a2a4a, 0.3);
    const gs = 40;
    for (let x = 0; x < W; x += gs) bg.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += gs) bg.lineBetween(0, y, W, y);

    // Title
    this.add.text(W / 2, H * 0.25, 'GAME OVER', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '40px',
      color: '#e74c3c',
      stroke: '#c0392b',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.42, 'WAVE REACHED: ' + this.wave + ' / 100', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#95a5a6',
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.52, 'FINAL SCORE: ' + this.finalScore, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    // Buttons
    const restartBtn = this.add.text(W / 2, H * 0.7, '[ RESTART ]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#2ecc71',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const menuBtn = this.add.text(W / 2, H * 0.8, '[ MAIN MENU ]', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#3498db',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    restartBtn.on('pointerover', () => restartBtn.setColor('#ffffff'));
    restartBtn.on('pointerout', () => restartBtn.setColor('#2ecc71'));
    restartBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop('UIScene');
        this.scene.start('GameScene', { wave: 1, score: 0 });
      });
    });

    menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#3498db'));
    menuBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop('UIScene');
        this.scene.start('MenuScene');
      });
    });

    this.input.keyboard.on('keydown-ENTER', () => {
      this.scene.stop('UIScene');
      this.scene.start('GameScene', { wave: 1, score: 0 });
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
  }
}
