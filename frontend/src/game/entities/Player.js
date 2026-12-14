export default class Player {
  constructor(scene) {
    this.sprite = scene.physics.add.sprite(480, 270, 'survivor').setScale(0.68).setCollideWorldBounds(true);
    this.sprite.body.setSize(60, 100);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,R', false);
    this.hp = 100;
  }
  // returns direction: 0 still, 1 left, 2 right, 3 up, 4 down
  update() {
    const { W, A, S, D } = this.keys;
    const x = D.isDown - A.isDown, y = S.isDown - W.isDown;
    this.sprite.body.velocity.set(x, y).normalize().scale(150);
    if (x) this.sprite.setFlipX(x < 0);
    return x < 0 ? 1 : x > 0 ? 2 : y < 0 ? 3 : y > 0 ? 4 : 0;
  }
}
