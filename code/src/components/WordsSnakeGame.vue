<template>
  <div class="game-container" :style="{ paddingBottom: viewportBottomInset + 'px' }">
    <LanguageSwitcher />
    
    <div class="game-header">
      <h1 class="game-title">{{ $t('game.title') }}</h1>
    </div>
    
    <div class="game-area">
      <div ref="gameCanvas" class="game-canvas"></div>
      
      <div class="game-ui">
        <WordInput v-if="gameStatus === 'playing'"
          :current-letter="currentLetter"
          :game-status="gameStatus"
          @correct-word="onCorrectWord"
          @wrong-word="onWrongWord"
        />

        <GameControls 
          :game-status="gameStatus"
          :score="score"
          :length="snakeLength"
          :countdown-seconds="countdownSeconds"
          @start-game="startGame"
          @restart-game="restartGame"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import Phaser from 'phaser'
import { GameScene } from '@/game/GameScene'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import GameControls from '@/components/GameControls.vue'
import WordInput from '@/components/WordInput.vue'

const gameCanvas = ref<HTMLDivElement>()
const viewportBottomInset = ref(0)
let vvHandler: (() => void) | null = null
let vvRef: any = null
const gameScene = ref<GameScene>()
const phaserGame = ref<Phaser.Game>()
let countdownInterval: number | undefined

const gameStatus = ref<'waiting' | 'playing' | 'gameOver'>('waiting')
const currentLetter = ref('')
const score = ref(0)
const snakeLength = ref(2)
const countdownSeconds = ref(0)

onMounted(() => {
  initPhaserGame()
  vvRef = (window as any).visualViewport
  vvHandler = () => {
    if (!vvRef) return
    const inset = Math.max(0, window.innerHeight - vvRef.height)
    viewportBottomInset.value = inset
  }
  if (vvRef && vvHandler) {
    vvRef.addEventListener('resize', vvHandler)
    vvRef.addEventListener('scroll', vvHandler)
    vvHandler()
  }
})

onUnmounted(() => {
  if (phaserGame.value) {
    phaserGame.value.destroy(true)
  }
  if (vvRef && vvHandler) {
    vvRef.removeEventListener('resize', vvHandler)
    vvRef.removeEventListener('scroll', vvHandler)
    vvHandler = null
    vvRef = null
  }
})

const initPhaserGame = () => {
  if (!gameCanvas.value) return

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: gameCanvas.value,
    backgroundColor: '#1a1a2e',
    scene: GameScene,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: false
    }
  }

  phaserGame.value = new Phaser.Game(config)
  
  // 等待场景创建完成
  phaserGame.value.events.on('ready', () => {
    gameScene.value = phaserGame.value?.scene.keys.GameScene as GameScene
    updateGameState()
  })
}

const startGame = () => {
  gameStatus.value = 'playing'
  gameScene.value?.startGame()
  if (!countdownInterval) {
    countdownInterval = window.setInterval(() => {
      const state = gameScene.value?.getGameState()
      if (state?.gameStatus === 'playing') {
        countdownSeconds.value = state.countdownSeconds ?? 0
      }
    }, 250)
  }
}

const restartGame = () => {
  gameStatus.value = 'waiting'
  gameScene.value?.restartGame()
  updateGameState()
  if (countdownInterval) {
    window.clearInterval(countdownInterval)
    countdownInterval = undefined
  }
}

const onCorrectWord = (word: string) => {
  gameScene.value?.onCorrectWord(word)
  updateGameState()
}

const onWrongWord = () => {
  gameScene.value?.onWrongWord()
  updateGameState()
  
  // 检查游戏是否结束
  setTimeout(() => {
    const state = gameScene.value?.getGameState()
    if (state?.gameStatus === 'gameOver') {
      gameStatus.value = 'gameOver'
      if (countdownInterval) {
        window.clearInterval(countdownInterval)
        countdownInterval = undefined
      }
    }
  }, 100)
}

const updateGameState = () => {
  const state = gameScene.value?.getGameState()
  if (state) {
    currentLetter.value = state.currentLetter
    score.value = state.score
    snakeLength.value = state.snakeLength
    gameStatus.value = state.gameStatus
    countdownSeconds.value = state.countdownSeconds ?? 0
  }
}
</script>

<style scoped>
.game-container {
  min-height: 100dvh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  font-family: 'Arial', sans-serif;
  overflow-y: auto;
}

.game-header {
  text-align: center;
  margin-bottom: 30px;
}

.game-title {
  font-size: 3rem;
  font-weight: bold;
  color: #ffffff;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  background: linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4);
  background-size: 300% 300%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradient 3s ease infinite;
}

@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.game-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
  max-width: 900px;
}

.game-canvas {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.game-ui {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .game-title {
    font-size: 2rem;
  }
  
  .game-ui {
    gap: 15px;
  }
}

@media (max-width: 480px) {
  .game-title {
    font-size: 1.5rem;
  }
  
  .game-container {
    padding: 10px;
  }
}
</style>
