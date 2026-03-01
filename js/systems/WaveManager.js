class WaveManager {
  constructor(scene, waveNumber) {
    this.scene = scene;
    this.waveNumber = waveNumber;
    this.count = this._enemyCount(waveNumber);
    this.interval = this._spawnInterval(waveNumber);
    this.types = this._enemyTypes(waveNumber);
    this.spawned = 0;
    this.active = false;
    this.spawnTimer = null;
    this.isBossWave = (waveNumber % 10 === 0);
    this.bossTier = Math.floor(waveNumber / 10);
  }

  _enemyCount(n) {
    return 4 + n; // wave 1=5, wave 50=54, wave 100=104
  }

  _spawnInterval(n) {
    return Math.max(400, 1500 - n * 8);
  }

  _enemyTypes(n) {
    const t = ['basic'];
    if (n >= 4)  t.push('chaser');
    if (n >= 10) t.push('tank');
    return t;
  }

  // Total spawning duration — used to time magic box
  getSpawnDuration() {
    return this.count * this.interval;
  }

  start() {
    this.active = true;

    // Boss wave: spawn boss after 800ms then continue regular enemies
    if (this.isBossWave) {
      this.scene.time.delayedCall(800, () => {
        if (this.active) this.scene.spawnBoss(this.bossTier);
      });
    }

    this.spawnTimer = this.scene.time.addEvent({
      delay: this.interval,
      callback: this._spawnNext,
      callbackScope: this,
      repeat: this.count - 1,
    });
  }

  _spawnNext() {
    if (!this.active) return;
    const type = this.types[Math.floor(Math.random() * this.types.length)];
    this.scene.spawnEnemy(type);
    this.spawned++;
  }

  onEnemyKilled() {
    if (!this.active) return;
    const alive = this.scene.enemies.list.filter(e => !e.dead).length;
    if (this.spawned >= this.count && alive === 0) {
      this.active = false;
      this.scene.events.emit('waveClear');
    }
  }

  destroy() {
    this.active = false;
    if (this.spawnTimer) this.spawnTimer.remove();
  }
}
