// Timer state
let timerInterval = null;
let isPaused = false;

// DOM elements
const timerDisplay = document.getElementById('timerDisplay');
const timerLabel = document.getElementById('timerLabel');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionCount = document.getElementById('sessionCount');
const workDurationInput = document.getElementById('workDuration');
const breakDurationInput = document.getElementById('breakDuration');
const longBreakDurationInput = document.getElementById('longBreakDuration');
const taskInput = document.getElementById('taskInput');
const apiKeyInput = document.getElementById('apiKeyInput');
const breakdownBtn = document.getElementById('breakdownBtn');
const aiResult = document.getElementById('aiResult');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  await loadSessionCount();
  await loadTimerState();
  await loadApiKey();
  setupEventListeners();
});

// Load settings from storage
async function loadSettings() {
  const result = await chrome.storage.local.get(['workDuration', 'breakDuration', 'longBreakDuration']);
  if (result.workDuration) workDurationInput.value = result.workDuration;
  if (result.breakDuration) breakDurationInput.value = result.breakDuration;
  if (result.longBreakDuration) longBreakDurationInput.value = result.longBreakDuration;
}

// Load session count
async function loadSessionCount() {
  const result = await chrome.storage.local.get(['sessionCount', 'lastResetDate']);
  const today = new Date().toDateString();

  if (result.lastResetDate !== today) {
    // Reset count for new day
    await chrome.storage.local.set({ sessionCount: 0, lastResetDate: today });
    sessionCount.textContent = '0';
  } else {
    sessionCount.textContent = result.sessionCount || '0';
  }
}

// Load timer state from background
async function loadTimerState() {
  const result = await chrome.storage.local.get(['timerState']);
  if (result.timerState) {
    const state = result.timerState;
    updateDisplay(state.timeRemaining, state.isBreak);

    if (state.isRunning) {
      startBtn.disabled = true;
      pauseBtn.disabled = false;
      // Sync with background timer
      syncWithBackground();
    }
  }
}

// Sync display with background timer
function syncWithBackground() {
  timerInterval = setInterval(async () => {
    const result = await chrome.storage.local.get(['timerState']);
    if (result.timerState) {
      const state = result.timerState;
      updateDisplay(state.timeRemaining, state.isBreak);

      if (!state.isRunning) {
        clearInterval(timerInterval);
        startBtn.disabled = false;
        pauseBtn.disabled = true;
      }
    }
  }, 1000);
}

// Update timer display
function updateDisplay(seconds, isBreak = false) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  timerLabel.textContent = isBreak ? 'Break Time' : 'Work Session';
}

// Load API key
async function loadApiKey() {
  const result = await chrome.storage.local.get(['apiKey']);
  if (result.apiKey) {
    apiKeyInput.value = result.apiKey;
  }
}

// Save API key
async function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();
  if (apiKey) {
    await chrome.storage.local.set({ apiKey });
  }
}

// Event listeners
function setupEventListeners() {
  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimer);

  // Save settings on change
  workDurationInput.addEventListener('change', saveSettings);
  breakDurationInput.addEventListener('change', saveSettings);
  longBreakDurationInput.addEventListener('change', saveSettings);

  // AI breakdown
  breakdownBtn.addEventListener('click', handleTaskBreakdown);
  apiKeyInput.addEventListener('blur', saveApiKey);
}

// Start timer
async function startTimer() {
  const workMinutes = parseInt(workDurationInput.value);
  const breakMinutes = parseInt(breakDurationInput.value);
  const longBreakMinutes = parseInt(longBreakDurationInput.value);

  await saveSettings();

  // Send message to background to start timer
  chrome.runtime.sendMessage({
    action: 'startTimer',
    workDuration: workMinutes * 60,
    breakDuration: breakMinutes * 60,
    longBreakDuration: longBreakMinutes * 60
  });

  startBtn.disabled = true;
  pauseBtn.disabled = false;
  syncWithBackground();
}

// Pause timer
function pauseTimer() {
  chrome.runtime.sendMessage({ action: 'pauseTimer' });
  clearInterval(timerInterval);
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

// Reset timer
async function resetTimer() {
  chrome.runtime.sendMessage({ action: 'resetTimer' });
  clearInterval(timerInterval);

  const workMinutes = parseInt(workDurationInput.value);
  updateDisplay(workMinutes * 60, false);

  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

// Save settings
async function saveSettings() {
  await chrome.storage.local.set({
    workDuration: parseInt(workDurationInput.value),
    breakDuration: parseInt(breakDurationInput.value),
    longBreakDuration: parseInt(longBreakDurationInput.value)
  });
}

// Handle AI task breakdown
async function handleTaskBreakdown() {
  const task = taskInput.value.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!task) {
    showAiResult('Please enter a task to break down.', 'error');
    return;
  }

  if (!apiKey) {
    showAiResult('Please enter your Anthropic API key.', 'error');
    return;
  }

  await saveApiKey();

  showAiResult('Analyzing task...', 'loading');

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `Break down this task into pomodoro-sized subtasks (each subtask should take about 25 minutes). For each subtask, provide a clear action item. Also estimate total pomodoros needed.

Task: ${task}

Respond in this format:
ESTIMATED POMODOROS: [number]

SUBTASKS:
1. [subtask 1]
2. [subtask 2]
...`
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const breakdown = data.content[0].text;

    showAiResult(formatBreakdown(breakdown), 'success');
  } catch (error) {
    console.error('AI breakdown error:', error);
    showAiResult(`Error: ${error.message}`, 'error');
  }
}

// Format AI breakdown response
function formatBreakdown(text) {
  const lines = text.split('\n');
  let html = '';
  let inSubtasks = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('ESTIMATED POMODOROS:')) {
      const count = trimmed.split(':')[1].trim();
      html += `<h4>⏱️ Estimated: ${count} pomodoros</h4>`;
    } else if (trimmed === 'SUBTASKS:') {
      html += '<h4>📋 Subtasks:</h4><ul>';
      inSubtasks = true;
    } else if (trimmed && inSubtasks) {
      html += `<li>${trimmed}</li>`;
    } else if (trimmed && !inSubtasks && !trimmed.startsWith('ESTIMATED')) {
      html += `<p>${trimmed}</p>`;
    }
  }

  if (inSubtasks) {
    html += '</ul>';
  }

  return html || text;
}

// Show AI result
function showAiResult(content, type = 'success') {
  aiResult.className = 'ai-result show';

  if (type === 'loading') {
    aiResult.classList.add('loading');
    aiResult.textContent = content;
  } else if (type === 'error') {
    aiResult.classList.add('error');
    aiResult.textContent = content;
  } else {
    aiResult.innerHTML = content;
  }
}

// Listen for messages from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'sessionCompleted') {
    loadSessionCount();
  }
});
