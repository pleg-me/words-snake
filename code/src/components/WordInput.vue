<template>
  <div class="word-input-container">
    <div class="current-letter">
      {{ $t('input.hint', { letter: currentLetter }) }}
    </div>
    
    <form @submit.prevent="submitWord" class="input-form">
      <input
        ref="wordInput"
        v-model="inputWord"
        type="text"
        :placeholder="$t('input.placeholder', { letter: currentLetter })"
        class="word-input"
        :disabled="gameStatus !== 'playing'"
        @input="onInput"
      />
      <button 
        type="submit" 
        class="submit-btn"
        :disabled="!inputWord.trim() || gameStatus !== 'playing'"
      >
        {{ $t('input.submit') }}
      </button>
    </form>
    
    <div class="feedback" :class="feedbackClass" v-if="feedback">
      {{ feedback }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { isValidWord, isInCooldown, COOLDOWN_SIZE } from '@/utils/words'

interface Props {
  currentLetter: string
  gameStatus: 'waiting' | 'playing' | 'gameOver'
}

interface Emits {
  (e: 'correct-word', word: string): void
  (e: 'wrong-word'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { t } = useI18n()

const inputWord = ref('')
const feedback = ref('')
const feedbackClass = ref('')
const wordInput = ref<HTMLInputElement>()

// 监听游戏状态变化
  watch(() => props.gameStatus, (newStatus) => {
    if (newStatus === 'playing') {
      nextTick(() => {
        wordInput.value?.focus()
        wordInput.value?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      })
    }
  })

// 监听字母变化
watch(() => props.currentLetter, () => {
  inputWord.value = ''
  feedback.value = ''
  feedbackClass.value = ''
})

const onInput = () => {
  // 确保输入以小写字母开头
  if (inputWord.value && inputWord.value.length > 0) {
    const firstChar = inputWord.value[0]?.toLowerCase()
    const expectedChar = props.currentLetter.toLowerCase()
    
    if (firstChar !== expectedChar) {
      inputWord.value = expectedChar + inputWord.value.slice(1)
    }
  }
}

const submitWord = async () => {
  const word = inputWord.value.trim().toLowerCase()
  
  if (!word || word.length === 0) return
  
  // 检查是否以正确的字母开头
  const firstLetter = word[0]?.toUpperCase()
  if (firstLetter !== props.currentLetter) {
    showFeedback(t('feedback.incorrect'), false)
    emit('wrong-word')
    return
  }
  
  // 检查冷却队列（最近 N 个正确单词不可重复）
  if (isInCooldown(word)) {
    showFeedback(t('feedback.cooldown', { n: COOLDOWN_SIZE }), false)
    //emit('wrong-word')
    // 清空输入并重新聚焦
    inputWord.value = ''
    nextTick(() => {
      wordInput.value?.focus()
    })
    return
  }

  // 检查单词是否有效
  if (isValidWord(word)) {
    showFeedback(t('feedback.correct'), true)
    emit('correct-word', word)
  } else {
    showFeedback(t('feedback.incorrect'), false)
    emit('wrong-word')
  }
  
  // 清空输入
  inputWord.value = ''
  
  // 重新聚焦输入框
  nextTick(() => {
    wordInput.value?.focus()
    wordInput.value?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}

const showFeedback = (message: string, isCorrect: boolean) => {
  feedback.value = message
  feedbackClass.value = isCorrect ? 'correct' : 'incorrect'
  
  // 3秒后清除反馈
  setTimeout(() => {
    feedback.value = ''
    feedbackClass.value = ''
  }, 3000)
}
</script>

<style scoped>
.word-input-container {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 20px;
  margin: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.current-letter {
  text-align: center;
  font-size: 18px;
  color: #ffffff;
  margin-bottom: 15px;
  font-weight: 500;
}

.input-form {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.word-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 16px;
  outline: none;
  transition: all 0.3s ease;
}

.word-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.word-input:focus {
  border-color: #667eea;
  background: rgba(255, 255, 255, 0.15);
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.5);
}

.word-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submit-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.feedback {
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  padding: 10px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.feedback.correct {
  background: rgba(0, 255, 0, 0.2);
  color: #00ff00;
  border: 1px solid rgba(0, 255, 0, 0.3);
}

.feedback.incorrect {
  background: rgba(255, 0, 0, 0.2);
  color: #ff6b6b;
  border: 1px solid rgba(255, 0, 0, 0.3);
}
</style>
