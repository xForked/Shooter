class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.maxHp = 100;
    this.hp = 100;
    this.speed = 200;
    this.fireCooldown = 250;
    this.lastFired = 0;
    this.dead = false;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.score = 0;

    // Upgrades
    this.bulletDamage = 25;
    this.parallelBullets = 1; // starts at 1, each upgrade +1
    this.bombs = 0;
    this.firePowerLevel = 0;  // for visual only
    this.parallelLevel = 0;

    // Movement
    this.moveX = 0;
    this.moveY = 0;
    this.walkFrame = 0;
    this.walkTimer = 0;
    this.walkInterval = 150;
    this.isMoving = false;

    this.gfx = scene.add.graphics();
    this.add(this.gfx);

    this.muzzleFlash = scene.add.graphics();
    this.add(this.muzzleFlash);
    this.muzzleActive = false;
    this.muzzleTimer = 0;

    this.shadow = scene.add.graphics();
    this.shadow.fillStyle(0x000000, 0.25);
    this.shadow.fillEllipse(0, 14, 24, 8);
    this.addAt(this.shadow, 0);

    this.drawPlayer();
  }

  drawPlayer() {
    const g = this.gfx;
    g.clear();
    const bob = this.isMoving ? Math.sin(this.walkFrame * Math.PI) * 2 : 0;

    // Body
    g.fillStyle(0x3498db, 1);
    g.fillRect(-8, -10 + bob, 16, 18);

    // Head
    g.fillStyle(0xfad7a0, 1);
    g.fillCircle(0, -16 + bob, 9);

    // Hair
    g.fillStyle(0x2c3e50, 1);
    g.fillRect(-9, -25 + bob, 18, 8);
    g.fillCircle(0, -23 + bob, 7);

    // Eyes
    g.fillStyle(0x1a1a2e, 1);
    g.fillCircle(-3, -17 + bob, 2);
    g.fillCircle(3, -17 + bob, 2);

    // Legs
    g.fillStyle(0x2c3e50, 1);
    if (this.isMoving) {
      const legAngle = Math.sin(this.walkFrame * Math.PI * 2) * 6;
      g.fillRect(-7, 7 + bob, 6, 12 + legAngle);
      g.fillRect(1, 7 + bob, 6, 12 - legAngle);
    } else {
      g.fillRect(-7, 7 + bob, 6, 12);
      g.fillRect(1, 7 + bob, 6, 12);
    }

    // Gun — color changes with fire power upgrades
    const gunColors = [0x7f8c8d, 0xe67e22, 0xe74c3c, 0x9b59b6, 0xf1c40f];
    const gunColor = gunColors[Math.min(this.firePowerLevel, gunColors.length - 1)];
    g.fillStyle(gunColor, 1);
    g.fillRect(8, -4 + bob, 14, 6);
    g.fillStyle(0x2c3e50, 1);
    g.fillRect(18, -5 + bob, 6, 8);

    // Extra barrel hint for parallel bullets
    if (this.parallelBullets > 1) {
      g.fillStyle(gunColor, 0.7);
      g.fillRect(8, -10 + bob, 12, 4); // upper barrel
      if (this.parallelBullets > 2) {
        g.fillRect(8, 3 + bob, 12, 4); // lower barrel
      }
    }

    // Fire power glow
    if (this.firePowerLevel > 0) {
      g.fillStyle(gunColor, 0.25);
      g.fillCircle(18, -1 + bob, 10 + this.firePowerLevel * 2);
    }
  }

  drawMuzzleFlash() {
    const g = this.muzzleFlash;
    g.clear();
    if (!this.muzzleActive) return;
    const px = 26;
    const flashColor = this.firePowerLevel > 2 ? 0xff6b6b : 0xfff176;
    g.fillStyle(flashColor, 0.9);
    g.fillCircle(px, 0, 6 + this.firePowerLevel);
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(px, 0, 3);
    g.lineStyle(2, flashColor, 0.7);
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i;
      g.lineBetween(px, 0, px + Math.cos(a) * 12, Math.sin(a) * 12);
    }
  }

  update(delta, cursors, pointer) {
    if (this.dead) return;
    const dt = delta / 1000;

    this.moveX = 0;
    this.moveY = 0;
    if (cursors.left.isDown)  this.moveX -= 1;
    if (cursors.right.isDown) this.moveX += 1;
    if (cursors.up.isDown)    this.moveY -= 1;
    if (cursors.down.isDown)  this.moveY += 1;

    if (this.moveX !== 0 && this.moveY !== 0) {
      this.moveX *= 0.707;
      this.moveY *= 0.707;
    }

    this.x += this.moveX * this.speed * dt;
    this.y += this.moveY * this.speed * dt;

    const cam = this.scene.cameras.main;
    this.x = Phaser.Math.Clamp(this.x, 20, cam.width - 20);
    this.y = Phaser.Math.Clamp(this.y, 20, cam.height - 20);

    const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);
    this.rotation = angle + Math.PI / 2;

    this.isMoving = (this.moveX !== 0 || this.moveY !== 0);
    if (this.isMoving) {
      this.walkTimer += delta;
      if (this.walkTimer >= this.walkInterval) {
        this.walkTimer -= this.walkInterval;
        this.walkFrame = (this.walkFrame + 0.5) % 2;
      }
    } else {
      this.walkFrame = 0;
    }
    this.drawPlayer();

    if (this.muzzleActive) {
      this.muzzleTimer += delta;
      if (this.muzzleTimer > 80) {
        this.muzzleActive = false;
        this.muzzleTimer = 0;
        this.drawMuzzleFlash();
      }
    }

    if (this.invincible) {
      this.invincibleTimer += delta;
      this.alpha = Math.sin(this.invincibleTimer * 0.03) > 0 ? 1 : 0.3;
      if (this.invincibleTimer > 1200) {
        this.invincible = false;
        this.invincibleTimer = 0;
        this.alpha = 1;
      }
    }
  }

  // Returns array of bullets (1 or more if parallel upgrade active)
  shoot() {
    const now = this.scene.time.now;
    if (now - this.lastFired < this.fireCooldown) return [];
    this.lastFired = now;

    this.muzzleActive = true;
    this.muzzleTimer = 0;
    this.drawMuzzleFlash();

    const angle = this.rotation - Math.PI / 2;
    const bullets = [];
    const n = this.parallelBullets;
    const spacing = 10;

    for (let i = 0; i < n; i++) {
      const offset = (i - (n - 1) / 2) * spacing;
      const perpAngle = angle + Math.PI / 2;
      const bx = this.x + Math.cos(angle) * 26 + Math.cos(perpAngle) * offset;
      const by = this.y + Math.sin(angle) * 26 + Math.sin(perpAngle) * offset;
      bullets.push(new Bullet(this.scene, bx, by, angle, this.bulletDamage));
    }

    return bullets;
  }

  // Upgrade: fire power (random +1–15% damage)
  upgradeDamage() {
    this.firePowerLevel++;
    const pct = 1 + Math.floor(Math.random() * 15); // 1–15
    this.bulletDamage = Math.floor(this.bulletDamage * (1 + pct / 100));
    this.drawPlayer();
    return pct;
  }

  // Upgrade: extra parallel bullet
  upgradeParallel() {
    this.parallelLevel++;
    this.parallelBullets++;
    this.drawPlayer();
  }

  // Upgrade: add one bomb to inventory
  addBomb() {
    this.bombs++;
  }

  takeDamage(amount) {
    if (this.invincible || this.dead) return;
    this.hp -= amount;
    this.scene.cameras.main.shake(150, 0.01);
    this.invincible = true;
    this.invincibleTimer = 0;
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
  }

  addScore(points) {
    this.score += points;
  }

  getBounds() {
    return new Phaser.Geom.Circle(this.x, this.y, 12);
  }
}
