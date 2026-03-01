class Bullet extends Phaser.GameObjects.Graphics {
  constructor(scene, x, y, angle, damage = 25, fromPlayer = true) {
    super(scene);
    scene.add.existing(this);

    this.damage = damage;
    this.fromPlayer = fromPlayer;
    this.speed = fromPlayer ? 600 : 300;

    // Draw bullet
    this.fillStyle(fromPlayer ? 0xf1c40f : 0xff6b6b, 1);
    this.fillCircle(0, 0, fromPlayer ? 4 : 3);

    // Glow
    this.fillStyle(fromPlayer ? 0xffffff : 0xff9999, 0.4);
    this.fillCircle(0, 0, fromPlayer ? 6 : 5);

    this.x = x;
    this.y = y;

    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
  }

  update(delta) {
    const dt = delta / 1000;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  isOffScreen(width, height) {
    const margin = 50;
    return (
      this.x < -margin || this.x > width + margin ||
      this.y < -margin || this.y > height + margin
    );
  }
}
