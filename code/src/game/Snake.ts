import * as Phaser from 'phaser';

export interface SnakeSegment {
  x: number;
  y: number;
  sprite?: Phaser.GameObjects.Graphics;
}

export class Snake {
  private head: SnakeSegment;
  private tail: SnakeSegment;
  private body: SnakeSegment[];
  private direction: { x: number; y: number };
  private nextDirection: { x: number; y: number };
  private moveTimer: number;
  private moveDelay: number;
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private readonly segmentSize: number = 20;
  private readonly colors = {
    head: 0x00ff00,
    body: 0x90ee90,
    tail: 0x228b22
  };

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    
    this.head = { x, y };
    this.tail = { x: x - this.segmentSize, y };
    this.body = [];
    
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.moveTimer = 0;
    this.moveDelay = 200; // 移动延迟（毫秒）
    
    this.render();
  }

  update(delta: number): void {
    this.moveTimer += delta;
    
    if (this.moveTimer >= this.moveDelay) {
      this.move();
      this.moveTimer = 0;
      
      // 随机改变方向
      if (Math.random() < 0.1) {
        this.randomizeDirection();
      }
    }
    
    this.render();
  }

  private move(): void {
    // 更新方向
    this.direction = { ...this.nextDirection };
    
    // 保存头的位置
    const oldHead = { ...this.head };
    
    // 移动头
    this.head.x += this.direction.x * this.segmentSize;
    this.head.y += this.direction.y * this.segmentSize;
    
    // 边界检测和回绕
    this.wrapAround();
    
    // 移动身体
    if (this.body.length > 0) {
      const oldBodyEnd = this.body[this.body.length - 1];
      this.tail.x = oldBodyEnd?.x || oldHead.x;
      this.tail.y = oldBodyEnd?.y || oldHead.y;
      
      // 移动身体段
      for (let i = this.body.length - 1; i > 0; i--) {
        const currentSegment = this.body[i];
        const previousSegment = this.body[i - 1];
        if (currentSegment && previousSegment) {
          currentSegment.x = previousSegment.x;
          currentSegment.y = previousSegment.y;
        }
      }
      
      if (this.body[0]) {
        this.body[0].x = oldHead.x;
        this.body[0].y = oldHead.y;
      }
    } else {
      // 没有身体时，尾巴直接跟随头
      this.tail.x = oldHead.x;
      this.tail.y = oldHead.y;
    }
  }

  private wrapAround(): void {
    const width = this.scene.game.config.width as number;
    const height = this.scene.game.config.height as number;
    
    if (this.head.x >= width) this.head.x = 0;
    if (this.head.x < 0) this.head.x = width - this.segmentSize;
    if (this.head.y >= height) this.head.y = 0;
    if (this.head.y < 0) this.head.y = height - this.segmentSize;
  }

  private randomizeDirection(): void {
    const directions = [
      { x: 1, y: 0 },   // 右
      { x: -1, y: 0 },  // 左
      { x: 0, y: 1 },   // 下
      { x: 0, y: -1 }   // 上
    ];
    
    // 避免180度转向
    const validDirections = directions.filter(d => 
      d.x !== -this.direction.x || d.y !== -this.direction.y
    );
    
    if (validDirections.length > 0) {
      const randomDirection = validDirections[
        Math.floor(Math.random() * validDirections.length)
      ];
      if (randomDirection) {
        this.nextDirection = randomDirection;
      }
    }
  }

  grow(): void {
    // 在尾巴位置添加新的身体段
    this.body.push({
      x: this.tail.x,
      y: this.tail.y
    });
  }

  shrink(): boolean {
    if (this.body.length > 0) {
      // 移除最后一个身体段
      this.body.pop();
      return true;
    }
    return false; // 无法进一步缩小
  }

  getLength(): number {
    return this.body.length + 2; // 头 + 尾 + 身体段
  }

  getBodyLength(): number {
    return this.body.length;
  }

  private render(): void {
    this.graphics.clear();
    
    // 绘制尾巴
    this.graphics.fillStyle(this.colors.tail);
    this.graphics.fillRect(
      this.tail.x, 
      this.tail.y, 
      this.segmentSize, 
      this.segmentSize
    );
    
    // 绘制身体
    this.graphics.fillStyle(this.colors.body);
    this.body.forEach(segment => {
      this.graphics.fillRect(
        segment.x, 
        segment.y, 
        this.segmentSize, 
        this.segmentSize
      );
    });
    
    // 绘制头（稍微大一点）
    this.graphics.fillStyle(this.colors.head);
    this.graphics.fillRect(
      this.head.x - 2, 
      this.head.y - 2, 
      this.segmentSize + 4, 
      this.segmentSize + 4
    );
    
    // 添加眼睛
    this.graphics.fillStyle(0xffffff);
    this.graphics.fillCircle(
      this.head.x + this.segmentSize / 3, 
      this.head.y + this.segmentSize / 3, 
      3
    );
    this.graphics.fillCircle(
      this.head.x + 2 * this.segmentSize / 3, 
      this.head.y + this.segmentSize / 3, 
      3
    );
    
    this.graphics.fillStyle(0x000000);
    this.graphics.fillCircle(
      this.head.x + this.segmentSize / 3, 
      this.head.y + this.segmentSize / 3, 
      1
    );
    this.graphics.fillCircle(
      this.head.x + 2 * this.segmentSize / 3, 
      this.head.y + this.segmentSize / 3, 
      1
    );
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
