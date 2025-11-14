import { WORDS } from "@/client/WordsData";

// 按字母分组
export const WORDS_BY_LETTER: Record<string, string[]> = {};

WORDS.forEach(word => {
  const firstLetter = word[0]?.toUpperCase();
  if (firstLetter) {
    if (!WORDS_BY_LETTER[firstLetter]) {
      WORDS_BY_LETTER[firstLetter] = [];
    }
    WORDS_BY_LETTER[firstLetter].push(word);
  }
});

// 获取随机单词
export function getRandomWord(startingLetter?: string): string {
  if (startingLetter) {
    const letter = startingLetter.toUpperCase();
    const words = WORDS_BY_LETTER[letter];
    if (words && words.length > 0) {
      const randomIndex = Math.floor(Math.random() * words.length);
      const selectedWord = words[randomIndex];
      return selectedWord || 'apple';
    }
  }
  const randomIndex = Math.floor(Math.random() * WORDS.length);
  const selectedWord = WORDS[randomIndex];
  return selectedWord || 'apple';
}

// 验证单词是否存在
export function isValidWord(word: string): boolean {
  if (!word || word.length === 0) return false;
  return WORDS.includes(word.toLowerCase());
}

// 获取以特定字母开头的单词
export function getWordsStartingWith(letter: string): string[] {
  return WORDS_BY_LETTER[letter.toUpperCase()] || [];
}

// 单词冷却队列（滑动窗口，大小为 N）
export const COOLDOWN_SIZE = 12;
const COOLDOWN_QUEUE: string[] = [];

export function isInCooldown(word: string): boolean {
  const w = (word || '').toLowerCase();
  if (!w) return false;
  return COOLDOWN_QUEUE.includes(w);
}

export function pushCooldownWord(word: string): void {
  const w = (word || '').toLowerCase();
  if (!w) return;
  // 若已在队列中，先移除以避免重复
  const idx = COOLDOWN_QUEUE.indexOf(w);
  if (idx !== -1) {
    COOLDOWN_QUEUE.splice(idx, 1);
  }
  COOLDOWN_QUEUE.push(w);
  if (COOLDOWN_QUEUE.length > COOLDOWN_SIZE) {
    COOLDOWN_QUEUE.shift();
  }
}

export function resetCooldown(): void {
  COOLDOWN_QUEUE.length = 0;
}
