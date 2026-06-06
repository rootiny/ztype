import type { WordItem, Badge } from '@/types';

export const BUBBLE_COLORS = [
  '#FF9F43',
  '#54A0FF',
  '#1DD1A1',
  '#FF6B6B',
  '#A29BFE',
  '#FECA57',
  '#FF9FF3',
  '#48DBFB',
];

export const WORD_LISTS: Record<string, WordItem[]> = {
  easy: [
    { word: 'CAT', hint: '喵喵叫的小动物', emoji: '🐱' },
    { word: 'DOG', hint: '汪汪叫的小动物', emoji: '🐶' },
    { word: 'SUN', hint: '天上亮亮的', emoji: '☀️' },
    { word: 'HAT', hint: '戴在头上的', emoji: '🎩' },
    { word: 'CUP', hint: '喝水用的', emoji: '🥤' },
    { word: 'BAT', hint: '会飞的小动物', emoji: '🦇' },
    { word: 'PIG', hint: '哼哼叫的动物', emoji: '🐷' },
    { word: 'BUS', hint: '上学坐的车', emoji: '🚌' },
    { word: 'MAP', hint: '看路用的', emoji: '🗺️' },
    { word: 'PEN', hint: '写字用的', emoji: '🖊️' },
    { word: 'BOX', hint: '装东西的', emoji: '📦' },
    { word: 'FAN', hint: '吹风凉的', emoji: '🪭' },
  ],
  medium: [
    { word: 'FISH', hint: '水里游的动物', emoji: '🐟' },
    { word: 'BIRD', hint: '天上飞的动物', emoji: '🐦' },
    { word: 'STAR', hint: '夜空中闪亮的', emoji: '⭐' },
    { word: 'MOON', hint: '晚上天上的', emoji: '🌙' },
    { word: 'TREE', hint: '公园里高高的', emoji: '🌳' },
    { word: 'CAKE', hint: '生日吃的', emoji: '🎂' },
    { word: 'DUCK', hint: '嘎嘎叫的动物', emoji: '🦆' },
    { word: 'FROG', hint: '呱呱叫的动物', emoji: '🐸' },
    { word: 'LAMP', hint: '照亮房间的', emoji: '💡' },
    { word: 'RAIN', hint: '从天上掉下来的水', emoji: '🌧️' },
    { word: 'BELL', hint: '叮当响的', emoji: '🔔' },
    { word: 'BEAR', hint: '大大的动物', emoji: '🐻' },
  ],
  hard: [
    { word: 'APPLE', hint: '红红的水果', emoji: '🍎' },
    { word: 'HOUSE', hint: '住的地方', emoji: '🏠' },
    { word: 'WATER', hint: '喝的透明液体', emoji: '💧' },
    { word: 'LIGHT', hint: '让房间变亮的', emoji: '💡' },
    { word: 'CLOUD', hint: '天上白白的', emoji: '☁️' },
    { word: 'TIGER', hint: '有条纹的大猫', emoji: '🐯' },
    { word: 'CANDY', hint: '甜甜的零食', emoji: '🍬' },
    { word: 'PLANT', hint: '种在土里的', emoji: '🌱' },
    { word: 'SNAKE', hint: '没有脚的动物', emoji: '🐍' },
    { word: 'TRAIN', hint: '呜呜开的车', emoji: '🚂' },
  ],
};

export const BADGE_DEFINITIONS: Badge[] = [
  { id: 'first_play', name: '初次冒险', icon: '🎮', description: '完成第一次游戏' },
  { id: 'bubble_10', name: '泡泡新手', icon: '🫧', description: '在泡泡游戏中获得10分' },
  { id: 'bubble_50', name: '泡泡达人', icon: '💫', description: '在泡泡游戏中获得50分' },
  { id: 'adventure_5', name: '单词学徒', icon: '📖', description: '在冒险中拼对5个单词' },
  { id: 'adventure_20', name: '单词大师', icon: '🎓', description: '在冒险中拼对20个单词' },
  { id: 'racing_finish', name: '赛车手', icon: '🏎️', description: '完成一次赛车游戏' },
  { id: 'combo_5', name: '连击新手', icon: '🔥', description: '达成5连击' },
  { id: 'combo_10', name: '连击达人', icon: '💥', description: '达成10连击' },
  { id: 'stars_10', name: '星星收集者', icon: '⭐', description: '收集10颗星星' },
  { id: 'stars_50', name: '星星猎人', icon: '🌟', description: '收集50颗星星' },
  { id: 'all_games', name: '全能玩家', icon: '🏆', description: '玩过所有游戏模式' },
  { id: 'perfect', name: '完美表现', icon: '✨', description: '在一次游戏中零失误' },
];

export const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
