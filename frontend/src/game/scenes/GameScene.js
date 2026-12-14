import Phaser from 'phaser';
import Player from '../entities/Player.js';
import Zombie from '../entities/Zombie.js';
import { aiStep } from '../../services/api.js';

const TARGET_KILLS = 30;
const TIME_LIMIT_SEC = 60;

export default class GameScene extends Phaser.Scene {
  init(data) { this.cb = data; }
  preload() {
    const size = { frameWidth: 160, frameHeight: 128 };
    this.load.spritesheet('survivor', 'assets/survivor.png', size);
    this.load.spritesheet('zombie', 'assets/zombie_green.png', size);
    ['car_yellow', 'car_teal', 'tree', 'background'].forEach((k) => this.load.image(k, `assets/${k}.png`));
  }
  create() {
    this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('zombie'), frameRate: 4, repeat: -1 });
    this.add.image(480, 270, 'background').setDisplaySize(960, 540).setDepth(-1);
    this.add.image(110, 160, 'car_yellow').setScale(0.6);
    this.add.image(620, 505, 'car_teal').setScale(0.6);
    this.add.image(60, 450, 'tree').setScale(0.6);
    this.add.image(900, 70, 'tree').setScale(0.6);
    this.player = new Player(this);
    this.ammo = 12; this.reserve = 60; this.shots = 0; this.reloading = false; this.weapon = 'shotgun';
    this.lastWave = 1; this.reloadMs = 1000; this.dmgMult = 1;
    this.input.keyboard.on('keydown-R', () => this.reload());
    this.input.keyboard.on('keydown-ONE', () => { this.weapon = 'shotgun'; });
    this.input.keyboard.on('keydown-TWO', () => { this.weapon = 'pistol'; });
    this.zombies = this.physics.add.group();
    this.bullets = this.physics.add.group();
    this.dead = [];
    this.kills = 0; this.elapsed = 0; this.move = 0; this.online = false; this.ended = false;

    this.input.on('pointerdown', (pointer) => {
      if (this.ended || this.reloading) return;
      if (!this.ammo) return this.reload();
      this.ammo--; this.shots++;
      const p = this.player.sprite;
      const base = Math.atan2(pointer.worldY - p.y, pointer.worldX - p.x);
      const angles = this.weapon === 'shotgun' ? [base - 0.14, base, base + 0.14] : [base];
      const spd = this.weapon === 'shotgun' ? 420 : 520;
      angles.forEach((ang) => {
        const b = this.add.circle(p.x, p.y, 4, 0xffe27a);
        this.bullets.add(b);
        this.physics.velocityFromRotation(ang, spd, b.body.velocity);
        this.time.delayedCall(1500, () => b.destroy());
      });
      this.sfx(this.weapon === 'shotgun' ? 140 : 240, 0.06);
    });
    this.physics.add.overlap(this.bullets, this.zombies, (bullet, sprite) => {
      if (!sprite.active || !bullet.active) return;
      const z = sprite.zombie;
      z.reward -= 5;
      this.dead.push(z.observe(this.player, this.move, true));
      bullet.destroy(); sprite.destroy();
      if (this.cb.settings.blood) this.add.ellipse(sprite.x, sprite.y + 10, 34, 18, 0x7d2018).setDepth(-0.5);
      this.reserve += 2;
      this.kills++;
    });
    this.physics.add.overlap(this.player.sprite, this.zombies, (_, sprite) => {
      const z = sprite.zombie;
      if (this.time.now < (z.nextBite || 0)) return;
      z.nextBite = this.time.now + 800;
      z.reward += 10;
      this.player.hp = Math.max(0, this.player.hp - Math.round(10 * this.dmgMult));
      this.cameras.main.shake(120, 0.008);
      this.sfx(90, 0.12);
    });
    this.time.addEvent({ delay: { Easy: 2000, Normal: 1500, Hard: 1000 }[this.cb.settings.difficulty], loop: true, callback: () => this.spawn() });
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.think() });
  }
  sfx(freq, dur) {
    try {
      const ctx = this.sound.context;
      if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = 'square';
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch {}
  }
  reload() {
    if (this.reloading || this.ammo === 12 || !this.reserve) return;
    this.reloading = true;
    this.time.delayedCall(this.reloadMs, () => {
      const n = Math.min(12 - this.ammo, this.reserve);
      this.ammo += n; this.reserve -= n; this.reloading = false;
    });
  }
  spawn() {
    if (this.zombies.countActive() >= 8 + this.wave() * 2) return;
    const x = Phaser.Math.RND.pick([20, 940]);
    new Zombie(this, this.zombies, x, Phaser.Math.Between(20, 520));
  }
  wave() { return 1 + Math.floor((this.elapsed || 0) / 45); }
  async think() {
    if (this.waiting) return;
    const alive = this.zombies.getChildren().map((s) => s.zombie);
    const batch = [...this.dead.splice(0), ...alive.map((z) => z.observe(this.player, this.move))];
    this.waiting = true;
    try {
      const actions = await aiStep(batch, this.cb.settings.learn);
      alive.forEach((z) => { z.action = actions[z.id] || z.action; });
      this.online = true;
    } catch { this.online = false; }
    this.waiting = false;
  }
  update(_, delta) {
    if (this.ended) return;
    this.elapsed += delta / 1000;
    this.move = this.player.update();
    const speed = Math.min(120, 55 + this.elapsed / 2);
    this.zombies.getChildren().forEach((s) => s.zombie.move(this.player, speed));
    const remaining = Math.max(0, Math.ceil(TIME_LIMIT_SEC - this.elapsed));
    const stats = { hp: this.player.hp, kills: this.kills, targetKills: TARGET_KILLS, seconds: Math.floor(this.elapsed),
      remaining, online: this.online, ammo: this.ammo, reserve: this.reserve, wave: this.wave(),
      reloading: this.reloading, weapon: this.weapon, accuracy: this.shots ? Math.round((this.kills / this.shots) * 100) : 0 };
    this.cb.onStats(stats);
    const w = this.wave();
    if (w > this.lastWave && this.kills < TARGET_KILLS && this.elapsed < TIME_LIMIT_SEC) {
      this.lastWave = w;
      this.scene.pause();
      this.cb.onWave?.(w);
      return;
    }
    if (this.kills >= TARGET_KILLS) {
      this.ended = true;
      this.physics.pause();
      this.time.removeAllEvents();
      this.cb.onWin?.();
    } else if (this.player.hp <= 0 || this.elapsed >= TIME_LIMIT_SEC) {
      const lossReason = this.player.hp <= 0 ? 'YOU WERE OVERRUN' : 'TIME UP — MISSION FAILED';
      const finalStats = { ...stats, lossReason };
      this.ended = true;
      this.physics.pause();
      this.time.removeAllEvents();
      this.cb.onStats(finalStats);
      this.cb.onOver(finalStats);
    }
  }
}
