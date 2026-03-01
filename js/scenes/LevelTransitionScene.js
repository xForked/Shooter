class LevelTransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelTransitionScene' });
  }

  init(data) {
    this.nextLevel = data.nextLevel;
    this.score = data.score;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.graphics();
    bg.fillStyle(0x0d0d1a, 1);
    bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, H * 0.35, 'LEVEL COMPLETE!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '22px',
      color: '#2ecc71',
      stroke: '#27ae60',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.5, 'SCORE: ' + this.score, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    const next = this.add.text(W / 2, H * 0.65, 'LEVEL ' + this.nextLevel + ' INCOMING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: '#3498db',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: next,
      alpha: 0.3,
      duration: 400,
      yoyo: true,
      repeat: -1,
    });

    // Auto-advance after 2.5s
    this.time.delayedCall(2500, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene', { level: this.nextLevel, score: this.score });
      });
    });

    this.cameras.main.fadeIn(300, 0, 0, 0);
  }
}
