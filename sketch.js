 // Global Variables
let player;
let enemy;    
let obstacles = [];
let bgImage, rockImage, cactusImage;
let playerImages = [];
let enemyImages = [];
let score = 0;
let highScore = 0;
let bgX = 0;
let health = 2;
let gamePaused = false;
let level = 1;
let gameStarted = false;
let jumpSound, deathSound;
let restartButton;
let obstacleSpawnTimer = 0;

// JSON-like Data for the Game
let gameData = {
  player: {
    gravity: 0.5,
    jumpVelocity: -15,
    size: 60,
  },
  obstacles: [
    { type: "rock", size: 50 },
    { type: "cactus", size: 40 },
  ],
  sounds: {
    jump: "jump.mp3",
    death: "death.mp3",
  },
  game: {
    backgroundSpeed: 2,
    obstacleSpawnInterval: 120,
    difficultyIncreaseScore: 500,
  },
};

function preload() {
  bgImage = loadImage("forestbg.png");
  rockImage = loadImage("rock.png");
  cactusImage = loadImage("cactus.png");

  for (let i = 1; i <= 4; i++) {
    playerImages.push(loadImage(`character${i}.png`));
    enemyImages.push(loadImage(`enemy${i}.png`));
  }

  jumpSound = loadSound("jump.mp3");
  deathSound = loadSound("death.mp3");
}

function setup() {
  createCanvas(800, 400);
  noStroke();

  player = new Player();
  enemy = new Enemy();

  restartButton = createButton("Restart");
  restartButton.position(width / 2 - 40, height / 2 + 90); // Positioned below the scores
  restartButton.mousePressed(resetGame);
  restartButton.hide();
}

function draw() {
  background(0);

  if (!gameStarted) {
    drawStartScreen();
    return;
  }

  if (gamePaused) {
    displayPausedScreen();
    return;
  }

  // Scroll Background
  image(bgImage, bgX, 0, width, height);
  image(bgImage, bgX + width, 0, width, height);
  bgX -= gameData.game.backgroundSpeed;
  if (bgX <= -width) bgX = 0;

  player.show();
  player.move();

  enemy.show();
  enemy.move();

  // Spawn obstacles
  obstacleSpawnTimer++;
  if (obstacleSpawnTimer > gameData.game.obstacleSpawnInterval) {
    spawnObstacle();
    obstacleSpawnTimer = 0;
  }

  // Handle Obstacles
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obstacle = obstacles[i];
    obstacle.show();
    obstacle.move();

    // Collision Detection
    if (
      player.x + player.size > obstacle.x &&
      player.x < obstacle.x + obstacle.size &&
      player.y + player.size > obstacle.y
    ) {
      health--;
      obstacles.splice(i, 1);

      if (health <= 0) {
        updateHighScore();
        endGame();
      }
    } else if (obstacle.x < -obstacle.size) {
      obstacles.splice(i, 1);
    }
  }

  displayHUD();

  if (score % gameData.game.difficultyIncreaseScore === 0 && score > 0) {
    level++;
  }

  score++;
}

function drawStartScreen() {
  fill(255);
  textSize(24);
  textAlign(CENTER);
  text("Welcome to the Running Game!", width / 2, height / 3);
  textSize(16);
  text("Press UP to jump. Avoid obstacles and the enemy!", width / 2, height / 2);
  text("Press SPACE to start.", width / 2, height / 2 + 20);
}

function displayHUD() {
  fill(255);
  textSize(16);
  textAlign(LEFT);
  text(`Score: ${score}`, 10, 20);
  text(`Health: ${health}`, 10, 40);
  text(`Level: ${level}`, 10, 60);
  text(`High Score: ${highScore}`, 10, 80);
}

function displayPausedScreen() {
  textSize(32);
  fill(255, 255, 0);
  textAlign(CENTER);
  text("Game Paused", width / 2, height / 2);
}

function keyPressed() {
  if (key === "P") {
    gamePaused = !gamePaused;
  }
  if (key === " ") {
    gameStarted = true;
    restartButton.hide();
    health = 2;
    score = 0;
    level = 1;
  }
}

function resetGame() {
  health = 2;
  score = 0;
  level = 1;
  obstacles = [];
  gameStarted = false;
  restartButton.hide();
  loop();
}

function endGame() {
  deathSound.play();
  noLoop();
  textSize(32);
  fill(255, 0, 0);
  textAlign(CENTER);
  text("Game Over", width / 2, height / 2 - 20);
  textSize(20);
  text(`Your Score: ${score}`, width / 2, height / 2 + 20);
  text(`High Score: ${highScore}`, width / 2, height / 2 + 50);
  restartButton.show();
}

function updateHighScore() {
  if (score > highScore) {
    highScore = score;
  }
}

function spawnObstacle() {
  let obstacleData = random(gameData.obstacles);
  obstacles.push(new Obstacle(obstacleData.type, obstacleData.size));
}

class Player {
  constructor() {
    this.x = 100;
    this.y = height - 80;
    this.size = gameData.player.size;
    this.gravity = gameData.player.gravity;
    this.jumpVelocity = gameData.player.jumpVelocity;
    this.yVelocity = 0;
    this.frame = 0;
  }

  show() {
    image(playerImages[this.frame], this.x, this.y, this.size, this.size);
    this.frame = (this.frame + 1) % playerImages.length;
  }

  move() {
    this.y += this.yVelocity;
    this.yVelocity += this.gravity;

    if (this.y > height - 80) {
      this.y = height - 80;
      this.yVelocity = 0;
    }

    if (keyIsDown(UP_ARROW) && this.y === height - 80) {
      this.yVelocity = this.jumpVelocity;
      jumpSound.play();
    }
  }
}

class Enemy {
  constructor() {
    this.x = 50;
    this.y = height - 80;
    this.size = gameData.player.size;
    this.frame = 0;
    this.speed = 2;
  }

  show() {
    image(enemyImages[this.frame], this.x, this.y, this.size, this.size);
    this.frame = (this.frame + 1) % enemyImages.length;
  }

  move() {
    this.x = player.x - 100; // Maintain distance from the player
  }
}

class Obstacle {
  constructor(type, size) {
    this.type = type;
    this.size = size;
    this.x = width;
    this.y = height - size - 20;
  }

  show() {
    if (this.type === "rock") {
      image(rockImage, this.x, this.y, this.size, this.size);
    } else if (this.type === "cactus") {
      image(cactusImage, this.x, this.y, this.size, this.size);
    }
  }

  move() {
    this.x -= gameData.game.backgroundSpeed + level * 0.5;
  }
} 