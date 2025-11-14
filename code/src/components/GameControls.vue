<template>
  <div class="game-controls">
    <button 
      @click="startGame" 
      v-if="gameStatus === 'waiting'"
      class="control-btn start-btn"
    >
      {{ '🐍 ' + $t('game.start') }}
    </button>
    
    <button 
      @click="restartGame" 
      v-if="gameStatus === 'gameOver'"
      class="control-btn restart-btn"
    >
      {{ $t('game.restart') }}
    </button>
    
    <div class="game-stats" v-if="gameStatus === 'playing'">
      <div class="score">{{ $t('feedback.score', { score }) }}</div>
      <div class="length">{{ $t('feedback.length', { length }) }}</div>
      <div class="countdown">{{ $t('feedback.countdown', { seconds: countdownSeconds }) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  gameStatus: 'waiting' | 'playing' | 'gameOver'
  score: number
  length: number
  countdownSeconds: number
}

interface Emits {
  (e: 'start-game'): void
  (e: 'restart-game'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const startGame = () => {
  emit('start-game')
}

const restartGame = () => {
  emit('restart-game')
}
</script>

<style scoped>
.game-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 20px;
}

.control-btn {
  padding: 15px 30px;
  border: none;
  border-radius: 25px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.start-btn {
  background: linear-gradient(135deg, #00c9ff 0%, #92fe9d 100%);
  color: white;
}

.start-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 25px rgba(0, 201, 255, 0.4);
}

.restart-btn {
  background: linear-gradient(135deg, #ff6b6b 0%, #ffa500 100%);
  color: white;
}

.restart-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
}

.game-stats {
  display: flex;
  gap: 30px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 15px 25px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.score, .length {
  font-size: 20px;
  font-weight: bold;
  color: #ffffff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.score {
  color: #00ff88;
}

.length {
  color: #ffaa00;
}

.countdown {
  font-size: 20px;
  font-weight: bold;
  color: #00c9ff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}
</style>
