
// ==========================================
// DIGITAL HABIT GARDEN - BLOOM
// JavaScript + C++ API Integration
// ==========================================

// Default habits and their flower icons
const defaultHabits = [
    { id: 1, name: "Wake up early", icon: "🌻", done: false },
    { id: 2, name: "Drink enough water", icon: "🌿", done: false },
    { id: 3, name: "Read a book", icon: "🌷", done: false },
    { id: 4, name: "Exercise for 20 minutes", icon: "🌳", done: false },
    { id: 5, name: "Practice programming", icon: "🌱", done: false }
];

// Load saved browser data
let habits = JSON.parse(localStorage.getItem("gardenHabits")) || [];
let history = JSON.parse(localStorage.getItem("gardenHistory")) || {};

const today = new Date().toLocaleDateString("en-CA");

// ==========================================
// SAVE DATA
// ==========================================

function saveData() {
    localStorage.setItem("gardenHabits", JSON.stringify(habits));
    localStorage.setItem("gardenHistory", JSON.stringify(history));
}

// ==========================================
// CONNECT TO C++ BACKEND
// ==========================================

async function loadHabitsFromCpp() {
    try {
        const response = await fetch(
            "http://localhost:18080/api/habits"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch habits from C++");
        }

        const data = await response.json();

        habits = data.map(item => ({
            id: item.id,
            name: item.name,
            icon: defaultHabits.find(h => h.id === item.id)?.icon || "🌱",
            done: Boolean(item.completed)
        }));

        console.log("Successfully connected to C++!", habits);

        renderHabits();

    } catch (error) {
        console.error("C++ connection failed:", error);

        // Fallback to browser storage
        if (habits.length === 0) {
            habits = defaultHabits.map(h => ({ ...h }));
        }

        renderHabits();
    }
}

// ==========================================
// DISPLAY TODAY'S DATE
// ==========================================

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// ==========================================
// DISPLAY HABITS
// ==========================================

function renderHabits() {
    const list = document.getElementById("habitList");
    list.innerHTML = "";

    habits.forEach(habit => {

        const item = document.createElement("div");
        item.className = `habit-item ${habit.done ? "done" : ""}`;

        // Habit icon
        const icon = document.createElement("span");
        icon.className = "habit-icon";
        icon.textContent = habit.icon;

        // Habit information
        const info = document.createElement("div");
        info.className = "habit-info";

        const name = document.createElement("strong");
        name.textContent = habit.name;

        const description = document.createElement("p");
        description.textContent = habit.done
            ? "Beautiful work! Your plant is growing 🌸"
            : "A little effort goes a long way";

        info.append(name, description);

        // Completion checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = habit.done;
        checkbox.setAttribute(
            "aria-label",
            `Complete ${habit.name}`
        );

        checkbox.addEventListener("change", () => {

            habit.done = checkbox.checked;

            if (!history[today]) {
                history[today] = {};
            }

            if (habit.done) {
                history[today][habit.id] = 1;
            } else {
                delete history[today][habit.id];
            }

            saveData();
            renderHabits();
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "×";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${habit.name}`
        );

        deleteButton.addEventListener("click", () => {

            habits = habits.filter(h => h.id !== habit.id);

            saveData();
            renderHabits();
        });

        item.append(icon, info, checkbox, deleteButton);
        list.appendChild(item);
    });

    updateDashboard();
}

// ==========================================
// DASHBOARD PROGRESS
// ==========================================

function updateDashboard() {

    const completed = habits.filter(h => h.done).length;
    const total = habits.length;

    const percent = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressPercent").textContent =
        percent + "%";

    document.getElementById("completedCount").textContent =
        `${completed} / ${total}`;

    document.getElementById("progressBar").style.width =
        percent + "%";

    document.getElementById("progressMessage").textContent =
        percent === 100 && total > 0
            ? "Amazing! Your garden is in full bloom! 🌸"
            : percent >= 50
            ? "You're doing great. Keep growing! 🌿"
            : "Every little step counts. Keep going! 🌱";

    document.getElementById("gardenTip").textContent =
        completed === 0
            ? "Your garden is waiting for its first bloom."
            : `${completed} little ${completed === 1 ? "seed" : "seeds"} planted today!`;

    renderGarden(completed);
    updateStreak();
}

// ==========================================
// GARDEN PLANT DISPLAY
// ==========================================

function renderGarden(completed) {

    const garden = document.getElementById("garden");
    garden.innerHTML = "";

    if (completed === 0) {

        const message = document.createElement("div");
        message.className = "garden-message";

        message.innerHTML =
            "🌱<br>Your garden is waiting to bloom!";

        garden.appendChild(message);
        return;
    }

    habits.filter(h => h.done).forEach(habit => {

        const plant = document.createElement("div");
        plant.className = "plant";

        const flower = document.createElement("span");
        flower.className = "flower";

        const stage = Math.min(
            3,
            history[today]?.[habit.id] || 1
        );

        flower.textContent =
            stage === 1 ? "🌱" :
            stage === 2 ? habit.icon :
            "🌸";

        const label = document.createElement("small");
        label.textContent = habit.name;

        plant.append(flower, label);
        garden.appendChild(plant);
    });
}

// ==========================================
// STREAK COUNTER
// ==========================================

function updateStreak() {

    const dates = Object.keys(history).sort().reverse();

    let streak = 0;
    const cursor = new Date();

    for (const date of dates) {

        const expected = cursor.toLocaleDateString("en-CA");

        const completedToday = habits.some(
            h => history[date]?.[h.id] > 0
        );

        if (date === expected && completedToday) {

            streak++;

            cursor.setDate(cursor.getDate() - 1);

        } else {
            break;
        }
    }

    document.getElementById("streakCount").textContent =
        `${streak} ${streak === 1 ? "day" : "days"}`;
}

// ==========================================
// UPDATE HISTORY
// ==========================================

function updateHistory() {

    if (!history[today]) {
        history[today] = {};
    }

    habits.forEach(habit => {

        if (habit.done) {
            history[today][habit.id] = 1;
        }
    });

    saveData();
}

// ==========================================
// ADD HABIT MODAL
// ==========================================

const modal = document.getElementById("habitModal");

document.getElementById("addHabitBtn").addEventListener("click", () => {

    modal.classList.remove("hidden");

    document.getElementById("habitName").focus();
});

document.getElementById("closeModal").addEventListener("click", () => {

    modal.classList.add("hidden");
});

document.getElementById("saveHabit").addEventListener("click", () => {

    const nameInput = document.getElementById("habitName");

    const name = nameInput.value.trim();

    const icon = document.getElementById("habitIcon").value;

    if (!name) {
        alert("Please enter a habit name!");
        return;
    }

    habits.push({
        id: Date.now(),
        name: name,
        icon: icon,
        done: false
    });

    saveData();
    renderHabits();

    nameInput.value = "";

    modal.classList.add("hidden");
});

// ==========================================
// START BLOOM APPLICATION
// ==========================================

loadHabitsFromCpp();
