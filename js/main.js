const config = {
  type: Phaser.AUTO,
  width: 900,
  height: 600,
  backgroundColor: '#0d0d1a',
  parent: 'game-container',
  scene: [
    MenuScene,
    GameScene,
    UIScene,
    GameOverScene,
    VictoryScene,
  ],
};

window.addEventListener('load', () => {
  new Phaser.Game(config);
});
