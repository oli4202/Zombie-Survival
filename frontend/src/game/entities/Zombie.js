let count = 0;
export default class Zombie {
  constructor(scene, group, x, y) {
    this.id = `${Date.now()}-${count++}`;
    this.sprite = group.create(x, y, 'zombie').setScale(0.68).play('walk');
    this.sprite.body.setSize(60, 100);
    this.sprite.zombie = this;
    this.action = 'chase';
    this.reward = 0;
    this.last = null;
  }
  move(player, speed) {
    const s = this.sprite, p = player.sprite;
    let angle = Math.atan2(p.y - s.y, p.x - s.x);
    if (this.action === 'flank_left') angle -= Math.PI / 3;
    if (this.action === 'flank_right') angle += Math.PI / 3;
    if (this.action === 'intercept') {
      angle = Math.atan2(p.y + p.body.velocity.y - s.y, p.x + p.body.velocity.x - s.x);
    }
    const v = this.action === 'wait' ? 0 : speed;
    s.setVelocity(Math.cos(angle) * v, Math.sin(angle) * v);
    s.setFlipX(p.x > s.x);
  }
  observe(player, playerMove, done = false) {
    const s = this.sprite, p = player.sprite;
    const dx = s.x - p.x, dy = s.y - p.y;
    const distance = Math.hypot(dx, dy);
    const side = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3);
    const progress = this.last === null ? 0 : (this.last - distance) / 50;
    this.last = distance;
    const reward = this.reward + progress - 0.1;
    this.reward = 0;
    return { id: this.id, distance, side, player_move: playerMove, reward, done };
  }
}
