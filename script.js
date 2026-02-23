/**
 * 📝 Coding Partner's Final Todo + Alarm Script
 */

// --- 1. DOM Element Selection ---
const input = document.getElementById('todo-input');
const timeInput = document.getElementById('todo-time');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const alarmSound = document.getElementById('alarm-sound');

// --- 2. Data State ---
let tasks = [];

// --- 3. Core Functions ---

// Add a new task to the array and UI
function addTask() {
    const text = input.value.trim();
    const time = timeInput.value;

    if (!text || !time) {
        alert("Please provide both a description and a time!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        time: time,
        triggered: false
    };

    tasks.push(newTask);
    renderTasks();
    saveToLocalStorage();

    // Reset inputs
    input.value = "";
    timeInput.value = "";
}

// Draw the list on the screen
function renderTasks() {
    todoList.innerHTML = ""; // Clear current list

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span class="${task.triggered ? 'completed' : ''}">
                <strong>[${task.time}]</strong> ${task.text}
            </span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
        `;
        todoList.appendChild(li);
    });
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
    saveToLocalStorage();
}

// --- 4. Alarm & Snooze Logic ---

// The Alarm "Ticker" (checks every second)
setInterval(() => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ":" + 
                        now.getMinutes().toString().padStart(2, '0');

    tasks.forEach(task => {
        // Only trigger if the time matches AND it hasn't fired yet
        if (task.time === currentTime && !task.triggered) {
            triggerAlarm(task);
        }
    });
}, 1000);

function triggerAlarm(task) {
    task.triggered = true; 
    alarmSound.play();

    // confirm() returns true for OK (Dismiss) and false for Cancel (Snooze)
    const dismiss = confirm(`⏰ ALARM: ${task.text}\n\nClick OK to Dismiss.\nClick Cancel to Snooze for 5 minutes.`);

    if (!dismiss) {
        // User chose to Snooze
        task.time = getSnoozedTime(task.time, 5);
        task.triggered = false; // Reset so it can fire again
        alert(`Snoozed! New time: ${task.time}`);
    } else {
        // User Dismissed
        alarmSound.pause();
        alarmSound.currentTime = 0;
    }

    renderTasks();
    saveToLocalStorage();
}

// Math helper to add minutes to "HH:MM" string
function getSnoozedTime(originalTime, minsToAdd) {
    const [hours, minutes] = originalTime.split(':').map(Number);
    const date = new Date();
    date.setHours(hours);
    date.setMinutes(minutes + minsToAdd);

    return date.getHours().toString().padStart(2, '0') + ":" + 
           date.getMinutes().toString().padStart(2, '0');
}

// --- 5. Storage Management ---

function saveToLocalStorage() {
    localStorage.setItem('plannerData', JSON.stringify(tasks));
}

function loadFromLocalStorage() {
    const data = localStorage.getItem('plannerData');
    if (data) {
        tasks = JSON.parse(data);
        renderTasks();
    }
}

// --- 6. Event Listeners ---
addBtn.addEventListener('click', addTask);

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// Initialize the app
loadFromLocalStorage();