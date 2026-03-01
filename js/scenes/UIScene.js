class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── HP bar ─────────────────────────────────────────────────────
    this.add.text(16, 14, 'HP', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: '#e74c3c',
    });
    const hpBg = this.add.graphics();
    hpBg.fillStyle(0x333333, 1);
    hpBg.fillRect(48, 14, 120, 14);
    hpBg.lineStyle(1, 0x555555, 1);
    hpBg.strokeRect(48, 14, 120, 14);
    this.hpFill = this.add.graphics();
    this.updateHp(100, 100);

    // ── Score ──────────────────────────────────────────────────────
    this.scoreText = this.add.text(W - 16, 14, 'SCORE: 0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '10px',
      color: '#f1c40f',
    }).setOrigin(1, 0);

    // ── Wave counter ───────────────────────────────────────────────
    this.waveText = this.add.text(W / 2, 8, 'WAVE 1', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: '#3498db',
    }).setOrigin(0.5, 0);

    // Wave progress bar
    const barW = 160;
    const barX = W / 2 - barW / 2;
    const barY = 28;
    const pbBg = this.add.graphics();
    pbBg.fillStyle(0x1a2a4a, 1);
    pbBg.fillRect(barX, barY, barW, 4);
    this.waveBar = this.add.graphics();
    this._waveBarX = barX;
    this._waveBarW = barW;
    this._waveBarY = barY;
    this.updateWaveProgress(1);

    // ── Upgrades row (bottom left) ─────────────────────────────────
    const upgY = H - 28;
    this.firePowerText = this.add.text(16, upgY, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#e74c3c',
    });
    this.parallelText = this.add.text(160, upgY, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#3498db',
    });

    // ── Bombs (bottom right) ───────────────────────────────────────
    this.bombIcons = [];
    this.bombLabelY = H - 28;
    this.bombLabel = this.add.text(W - 16, this.bombLabelY, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#2ecc71',
    }).setOrigin(1, 0);

    // ── Banner ─────────────────────────────────────────────────────
    this.banner = this.add.text(W / 2, H * 0.22, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#2ecc71',
      stroke: '#27ae60',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(50);

    // ── Events ────────────────────────────────────────────────────
    const game = this.scene.get('GameScene');

    game.events.on('hpUpdate', ({ hp, maxHp }) => this.updateHp(hp, maxHp));

    game.events.on('scoreUpdate', score => {
      this.scoreText.setText('SCORE: ' + score);
    });

    game.events.on('waveStart', wave => {
      this.waveText.setText('WAVE ' + wave);
      this.updateWaveProgress(wave);
      this.showBanner('WAVE ' + wave, '#3498db');
    });

    game.events.on('waveClearUI', () => {
      this.showBanner('WAVE CLEAR!', '#2ecc71');
    });

    game.events.on('upgradeApplied', ({ type, value, pct }) => {
      if (type === 'firepower') {
        this.firePowerText.setText('DMG ' + value);
        this.showBanner('+' + pct + '% FIRE POWER!', '#e74c3c');
      } else if (type === 'parallel') {
        this.parallelText.setText('BULLETS x' + value);
        this.showBanner('EXTRA BULLET!', '#3498db');
      }
    });

    game.events.on('bombUpdate', count => {
      this.bombLabel.setText(count > 0 ? 'BOMB x' + count : '');
    });

    game.events.on('bossSpawned', tier => {
      this.showBanner('⚠ BOSS WAVE ' + (tier * 10) + '!', '#ff0000');
    });
  }

  updateHp(hp, maxHp) {
    this.hpFill.clear();
    const pct = hp / maxHp;
    const color = pct > 0.6 ? 0x2ecc71 : pct > 0.3 ? 0xf39c12 : 0xe74c3c;
    this.hpFill.fillStyle(color, 1);
    this.hpFill.fillRect(48, 14, 120 * pct, 14);
  }

  updateWaveProgress(wave) {
    this.waveBar.clear();
    this.waveBar.fillStyle(0x3498db, 1);
    this.waveBar.fillRect(this._waveBarX, this._waveBarY, this._waveBarW * (wave / 100), 4);
  }

  showBanner(text, color = '#ffffff') {
    this.banner.setText(text).setColor(color).setAlpha(0).setScale(0.8);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({
      targets: this.banner,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 200,
      ease: 'Back.Out',
      onComplete: () => {
        this.tweens.add({
          targets: this.banner,
          alpha: 0,
          delay: 900,
          duration: 350,
        });
      },
    });
  }
}
