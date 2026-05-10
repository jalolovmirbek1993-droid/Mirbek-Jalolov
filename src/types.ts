/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  q: string;
  a: string[];
  c: number;
}

export interface QuizCategory {
  title: string;
  data: Question[];
  keywords: string[];
}

export interface QuizData {
  [key: string]: QuizCategory;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface UserHistory {
  category: string;
  points: number;
  correct: number;
  total: number;
  date: string;
  difficulty: Difficulty;
}

export interface User {
  name: string;
  avatar: string;
  points: number;
  correctAnswers: number;
  time: string;
  achievements: Achievement[];
  history: UserHistory[];
}

export interface RatingEntry {
  name: string;
  pts: number;
  time: string;
  img: string;
}

export type ScreenType = 'login' | 'menu' | 'quiz' | 'result' | 'rating' | 'about' | 'profile' | 'game';
