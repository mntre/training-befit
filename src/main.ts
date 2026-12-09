// BeFit Training App - TypeScript Version
// Author: Charvin Penaverde
// Start Date: December 2, 2026

// Types
interface Workout {
  title: string;
  emoji: string;
  duration: string;
  description: string;
}

interface WorkoutSchedule {
  [key: string]: Workout;
}

interface ChallengeData {
  startDate: Date;
  currentDay: number;
  completedDays: number[];
  streak: number;
}

// Constants
const CHALLENGE_START_DATE = new Date('2026-12-02T00:00:00');
const DAYS_OF_WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const REST_DAYS = ['friday', 'saturday'];

// Workout Schedule
const WORKOUT_SCHEDULE: WorkoutSchedule = {
  sunday: {
    title: 'Upper Body + Light Cardio',
    emoji: '💪',
    duration: '60-70 minutes',
    description: '6 exercises focusing on chest, back, shoulders, and arms'
  },
  monday: {
    title: 'Lower Body + Core',
    emoji: '🦵',
    duration: '60-70 minutes',
    description: '6 leg exercises plus core circuit'
  },
  tuesday: {
    title: 'Cardio & Conditioning',
    emoji: '🏃',
    duration: '60 minutes',
    description: '40-45 min cardio intervals + core work'
  },
  wednesday: {
    title: 'Full Body Strength',
    emoji: '🏋️',
    duration: '60-70 minutes',
    description: '7 exercises hitting all major muscle groups'
  },
  thursday: {
    title: 'Upper Body + Core + Cardio',
    emoji: '💪',
    duration: '70-75 minutes',
    description: 'Complete upper body workout with cardio finisher'
  },
  friday: {
    title: 'REST DAY',
    emoji: '😴',
    duration: 'Recovery time!',
    description: 'Muscles grow during rest. Light walking or stretching optional.'
  },
  saturday: {
    title: 'REST DAY',
    emoji: '😴',
    duration: 'Recovery time!',
    description: 'Muscles grow during rest. Light walking or stretching optional.'
  }
};

// Utility Functions
class LocalStorage {
  static get<T>(key: string, defaultValue: T): T {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  }

  static set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// Tab Management
class TabManager {
  static switchTab(tabName: string): void {
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    
    const targetTab = document.getElementById(`${tabName}-tab`);
    if (targetTab) {
      targetTab.classList.add('active');
    }
    
    const activeNav = document.querySelector(`.nav-item[onclick*="${tabName}"]`);
    if (activeNav) {
      activeNav.classList.add('active');
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Workout Manager
class WorkoutManager {
  static getTodayWorkout(): void {
    const today = new Date().getDay();
    const dayName = DAYS_OF_WEEK[today];
    const workout = WORKOUT_SCHEDULE[dayName];
    const container = document.getElementById('today-workout-container');
    
    if (!container) return;
    
    if (REST_DAYS.includes(dayName)) {
      container.innerHTML = `
        <div class="today-card rest-card">
          <span class="emoji">${workout.emoji}</span>
          <h3>${workout.title}</h3>
          <p>${workout.duration}</p>
          <p style="margin-top: 12px;">${workout.description}</p>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="today-card" onclick="switchTab('workout'); setTimeout(() => toggleWorkout('${dayName}'), 300);">
          <span class="emoji">${workout.emoji}</span>
          <h3>${workout.title}</h3>
          <p>${workout.duration}</p>
          <p style="margin-top: 12px;">${workout.description}</p>
          <p style="margin-top: 12px; font-weight: 600;">👆 Tap to view full workout details</p>
        </div>
      `;
    }
  }

  static toggleWorkout(id: string): void {
    const content = document.getElementById(id);
    const button = document.querySelector(`[onclick*="${id}"]`);
    
    if (content) {
      content.classList.toggle('active');
    }
    if (button) {
      button.classList.toggle('expanded');
    }
  }

  static updateProgress(): void {
    const checklist = document.getElementById('weekly-checklist');
    if (!checklist) return;
    
    const items = checklist.querySelectorAll('li');
    const checkedItems = checklist.querySelectorAll('li.checked');
    const percentage = Math.round((checkedItems.length / items.length) * 100);
    
    const progressBar = document.getElementById('weekly-progress');
    if (progressBar) {
      progressBar.style.width = `${percentage}%`;
      progressBar.textContent = `${percentage}%`;
    }
  }

  static saveProgress(): void {
    const checkedDays: string[] = [];
    document.querySelectorAll('#weekly-checklist li.checked').forEach(item => {
      const day = item.getAttribute('data-day');
      if (day) checkedDays.push(day);
    });
    LocalStorage.set('workoutProgress', checkedDays);
  }

  static loadProgress(): void {
    const saved = LocalStorage.get<string[]>('workoutProgress', []);
    saved.forEach(day => {
      const item = document.querySelector(`#weekly-checklist li[data-day="${day}"]`);
      if (item) item.classList.add('checked');
    });
    this.updateProgress();
  }
}

// Challenge Manager
class ChallengeManager {
  static getCurrentDay(): number {
    const today = new Date();
    const diffTime = today.getTime() - CHALLENGE_START_DATE.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, Math.min(diffDays, 30));
  }

  static generateGrid(): void {
    const grid = document.getElementById('challenge-grid');
    if (!grid) return;

    const currentDay = this.getCurrentDay();
    const completedDays = LocalStorage.get<number[]>('completedChallengeDays', []);

    grid.innerHTML = '';

    for (let day = 1; day <= 30; day++) {
      const challengeDate = new Date(CHALLENGE_START_DATE);
      challengeDate.setDate(challengeDate.getDate() + (day - 1));
      const dayName = DAYS_OF_WEEK[challengeDate.getDay()].substring(0, 3);

      const dayBox = document.createElement('div');
      dayBox.className = 'challenge-day-box';
      
      if (day === currentDay) dayBox.classList.add('today');
      if (day > currentDay) dayBox.classList.add('future');
      if (completedDays.includes(day)) {
        dayBox.classList.add('completed');
        dayBox.innerHTML = `
          <div class="day-num">${day}</div>
          <div class="check-icon">✓</div>
        `;
      } else {
        dayBox.innerHTML = `
          <div class="day-num">${day}</div>
          <div class="day-name">${dayName}</div>
        `;
      }

      if (day <= currentDay && !completedDays.includes(day)) {
        dayBox.addEventListener('click', () => this.toggleDay(day));
      }

      grid.appendChild(dayBox);
    }
  }

  static updateInfo(): void {
    const currentDay = this.getCurrentDay();
    const daysRemaining = 30 - currentDay + 1;
    const challengeDate = new Date(CHALLENGE_START_DATE);
    challengeDate.setDate(challengeDate.getDate() + (currentDay - 1));

    const dayElement = document.getElementById('current-day');
    const remainingElement = document.getElementById('days-remaining');
    const dateElement = document.getElementById('challenge-date');

    if (dayElement) dayElement.textContent = currentDay.toString();
    if (remainingElement) remainingElement.textContent = `${daysRemaining} days remaining`;
    if (dateElement) {
      dateElement.textContent = challengeDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    const progressPercent = Math.round((currentDay / 30) * 100);
    const progressBar = document.getElementById('challenge-progress');
    if (progressBar) {
      progressBar.style.width = `${progressPercent}%`;
      progressBar.textContent = `${progressPercent}%`;
    }
  }

  static toggleDay(day: number): void {
    const completedDays = LocalStorage.get<number[]>('completedChallengeDays', []);
    const index = completedDays.indexOf(day);

    if (index > -1) {
      completedDays.splice(index, 1);
    } else {
      completedDays.push(day);
    }

    LocalStorage.set('completedChallengeDays', completedDays);
    this.generateGrid();
    this.updateStats();
  }

  static updateStats(): void {
    const completedDays = LocalStorage.get<number[]>('completedChallengeDays', []);
    const currentDay = this.getCurrentDay();
    
    const workoutsElement = document.getElementById('workouts-completed');
    if (workoutsElement) {
      workoutsElement.textContent = completedDays.length.toString();
    }

    let streak = 0;
    for (let i = currentDay; i >= 1; i--) {
      if (completedDays.includes(i)) {
        streak++;
      } else {
        break;
      }
    }

    const streakElement = document.getElementById('current-streak');
    if (streakElement) {
      streakElement.textContent = streak.toString();
    }
  }

  static init(): void {
    this.generateGrid();
    this.updateInfo();
    this.updateStats();
  }
}

// Daily Goals Manager
class DailyGoalsManager {
  static load(): void {
    const today = new Date().toDateString();
    const savedGoals = LocalStorage.get<Record<string, boolean>>(`dailyGoals_${today}`, {});

    document.querySelectorAll('#daily-goals li').forEach(item => {
      const goal = item.getAttribute('data-goal');
      if (goal && savedGoals[goal]) {
        item.classList.add('checked');
      }
    });
  }

  static save(): void {
    const today = new Date().toDateString();
    const goals: Record<string, boolean> = {};

    document.querySelectorAll('#daily-goals li').forEach(item => {
      const goal = item.getAttribute('data-goal');
      if (goal) {
        goals[goal] = item.classList.contains('checked');
      }
    });

    LocalStorage.set(`dailyGoals_${today}`, goals);

    const allCompleted = Object.values(goals).every(v => v === true);
    if (allCompleted) {
      const currentDay = ChallengeManager.getCurrentDay();
      const completedDays = LocalStorage.get<number[]>('completedChallengeDays', []);
      if (!completedDays.includes(currentDay)) {
        completedDays.push(currentDay);
        LocalStorage.set('completedChallengeDays', completedDays);
        ChallengeManager.generateGrid();
        ChallengeManager.updateStats();
      }
    }
  }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Initialize all managers
  WorkoutManager.getTodayWorkout();
  WorkoutManager.loadProgress();
  ChallengeManager.init();
  DailyGoalsManager.load();

  // Checklist clicks
  document.addEventListener('click', (e) => {
    const checklistItem = (e.target as HTMLElement).closest('.checklist li');
    if (checklistItem) {
      checklistItem.classList.toggle('checked');
      
      if (checklistItem.closest('#weekly-checklist')) {
        WorkoutManager.updateProgress();
        WorkoutManager.saveProgress();
      } else if (checklistItem.closest('#daily-goals')) {
        DailyGoalsManager.save();
      }
    }
  });

  // Prevent pull-to-refresh
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    const touchY = e.touches[0].clientY;
    const touchDiff = touchY - touchStartY;
    
    if (touchDiff > 0 && window.scrollY === 0) {
      e.preventDefault();
    }
  }, { passive: false });
});

// Make functions available globally for onclick handlers
(window as any).switchTab = (tabName: string) => TabManager.switchTab(tabName);
(window as any).toggleWorkout = (id: string) => WorkoutManager.toggleWorkout(id);

// Export for module usage
export {
  TabManager,
  WorkoutManager,
  ChallengeManager,
  DailyGoalsManager,
  WORKOUT_SCHEDULE,
  CHALLENGE_START_DATE
};
