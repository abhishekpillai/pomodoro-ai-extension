// Timer state
let timerState = {
  isRunning: false,
  isPaused: false,
  timeRemaining: 0,
  isBreak: false,
  sessionCount: 0,
  pomodorosCompleted: 0,
  workDuration: 25 * 60,
  breakDuration: 5 * 60,
  longBreakDuration: 15 * 60
};

// Timer interval
let timerInterval = null;

// Initialize on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    timerState: timerState,
    sessionCount: 0,
    lastResetDate: new Date().toDateString()
  });
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'startTimer':
      startTimer(message.workDuration, message.breakDuration, message.longBreakDuration);
      break;
    case 'pauseTimer':
      pauseTimer();
      break;
    case 'resetTimer':
      resetTimer();
      break;
  }
});

// Start timer
function startTimer(workDuration, breakDuration, longBreakDuration) {
  if (timerState.isRunning) return;

  timerState.workDuration = workDuration;
  timerState.breakDuration = breakDuration;
  timerState.longBreakDuration = longBreakDuration;

  // If starting fresh or resetting
  if (timerState.timeRemaining === 0) {
    timerState.timeRemaining = workDuration;
    timerState.isBreak = false;
  }

  timerState.isRunning = true;
  timerState.isPaused = false;

  saveTimerState();

  // Clear any existing interval
  if (timerInterval) {
    clearInterval(timerInterval);
  }

  // Start countdown
  timerInterval = setInterval(() => {
    if (timerState.timeRemaining > 0) {
      timerState.timeRemaining--;
      updateBadge();
      saveTimerState();
    } else {
      completeSession();
    }
  }, 1000);

  // Update badge immediately
  updateBadge();
}

// Pause timer
function pauseTimer() {
  timerState.isRunning = false;
  timerState.isPaused = true;

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  saveTimerState();
  updateBadge();
}

// Reset timer
function resetTimer() {
  timerState.isRunning = false;
  timerState.isPaused = false;
  timerState.timeRemaining = timerState.workDuration;
  timerState.isBreak = false;

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  saveTimerState();
  updateBadge();
}

// Update badge with timer
function updateBadge() {
  if (timerState.timeRemaining > 0) {
    const minutes = Math.floor(timerState.timeRemaining / 60);
    const seconds = timerState.timeRemaining % 60;
    const badgeText = minutes > 0 ? `${minutes}m` : `${seconds}s`;

    chrome.action.setBadgeText({ text: badgeText });
    chrome.action.setBadgeBackgroundColor({
      color: timerState.isBreak ? '#10b981' : '#dc2626'
    });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// Complete session
async function completeSession() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  if (!timerState.isBreak) {
    // Work session completed
    timerState.pomodorosCompleted++;

    // Update session count
    const result = await chrome.storage.local.get(['sessionCount']);
    const newCount = (result.sessionCount || 0) + 1;
    await chrome.storage.local.set({ sessionCount: newCount });

    // Notify popup to update count
    chrome.runtime.sendMessage({ action: 'sessionCompleted' });

    // Show notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Work Session Complete! 🎉',
      message: `Great job! Time for a ${timerState.pomodorosCompleted % 4 === 0 ? 'long ' : ''}break.`,
      priority: 2
    });

    // Start break
    const isLongBreak = timerState.pomodorosCompleted % 4 === 0;
    timerState.timeRemaining = isLongBreak ? timerState.longBreakDuration : timerState.breakDuration;
    timerState.isBreak = true;
  } else {
    // Break completed
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'Break Complete! 💪',
      message: 'Ready to get back to work?',
      priority: 2
    });

    // Start work session
    timerState.timeRemaining = timerState.workDuration;
    timerState.isBreak = false;
  }

  timerState.isRunning = false;
  saveTimerState();
  updateBadge();
}

// Save timer state to storage
function saveTimerState() {
  chrome.storage.local.set({ timerState });
}

// Load timer state from storage on startup
chrome.storage.local.get(['timerState'], (result) => {
  if (result.timerState) {
    timerState = result.timerState;

    // Resume timer if it was running
    if (timerState.isRunning) {
      timerInterval = setInterval(() => {
        if (timerState.timeRemaining > 0) {
          timerState.timeRemaining--;
          updateBadge();
          saveTimerState();
        } else {
          completeSession();
        }
      }, 1000);
    }

    // Update badge on startup
    updateBadge();
  }
});
