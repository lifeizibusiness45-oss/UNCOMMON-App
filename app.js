const goals = JSON.parse(localStorage.getItem("goals")) || [];
const motivationalMessages = [
    "Bravo ! Tu fais un pas de plus vers tes rêves !",
    "Superbe travail, continue comme ça !",
    "Tu es une machine à objectifs, incroyable !",
    "Chaque pas compte, tu es sur la bonne voie !",
];

const addGoalBtn = document.getElementById("addGoalBtn");
const goalModal = document.getElementById("goalModal");
const goalForm = document.getElementById("goalForm");
const cancelBtn = document.getElementById("cancelBtn");
const goalList = document.getElementById("goalList");
const typeFilter = document.getElementById("typeFilter");
const statusFilter = document.getElementById("statusFilter");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importInput = document.getElementById("importInput");
let editingGoalId = null;

function saveGoals() {
    localStorage.setItem("goals", JSON.stringify(goals));
}

function generateId() {
    return "_" + Math.random().toString(36).substr(2, 9);
}

function speakMessage(message) {
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "fr-FR";
    window.speechSynthesis.speak(utterance);
}

function updateProgress() {
    const today = new Date().toISOString().split("T")[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    const thisYear = new Date().getFullYear().toString();

    const dailyGoals = goals.filter(
        (g) => g.type === "daily" && g.date.startsWith(today)
    );
    const monthlyGoals = goals.filter(
        (g) => g.type === "monthly" && g.date.startsWith(thisMonth)
    );
    const yearlyGoals = goals.filter(
        (g) => g.type === "yearly" && g.date.startsWith(thisYear)
    );

    const dailyAchieved = dailyGoals.filter(
        (g) => g.status === "achieved"
    ).length;
    const monthlyAchieved = monthlyGoals.filter(
        (g) => g.status === "achieved"
    ).length;
    const yearlyAchieved = yearlyGoals.filter(
        (g) => g.status === "achieved"
    ).length;

    document.getElementById("dailyProgress").style.width = dailyGoals.length
        ? (dailyAchieved / dailyGoals.length) * 100 + "%"
        : "0%";
    document.getElementById("dailyProgressText").textContent = dailyGoals.length
        ? Math.round((dailyAchieved / dailyGoals.length) * 100) + "%"
        : "0%";
    document.getElementById("monthlyProgress").style.width = monthlyGoals.length
        ? (monthlyAchieved / monthlyGoals.length) * 100 + "%"
        : "0%";
    document.getElementById("monthlyProgressText").textContent =
        monthlyGoals.length
            ? Math.round((monthlyAchieved / monthlyGoals.length) * 100) + "%"
            : "0%";
    document.getElementById("yearlyProgress").style.width = yearlyGoals.length
        ? (yearlyAchieved / yearlyGoals.length) * 100 + "%"
        : "0%";
    document.getElementById("yearlyProgressText").textContent =
        yearlyGoals.length
            ? Math.round((yearlyAchieved / yearlyGoals.length) * 100) + "%"
            : "0%";

    // Historique
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekGoals = goals.filter((g) => new Date(g.date) >= weekAgo);
    const weekAchieved = weekGoals.filter(
        (g) => g.status === "achieved"
    ).length;
    document.getElementById("weekHistory").textContent = weekGoals.length
        ? Math.round((weekAchieved / weekGoals.length) * 100) + "%"
        : "0%";

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const lastMonthStr = lastMonth.toISOString().slice(0, 7);
    const monthGoals = goals.filter((g) => g.date.startsWith(lastMonthStr));
    const monthAchieved = monthGoals.filter(
        (g) => g.status === "achieved"
    ).length;
    document.getElementById("monthHistory").textContent = monthGoals.length
        ? Math.round((monthAchieved / monthGoals.length) * 100) + "%"
        : "0%";

    const globalAchieved = goals.filter((g) => g.status === "achieved").length;
    document.getElementById("globalHistory").textContent = goals.length
        ? Math.round((globalAchieved / goals.length) * 100) + "%"
        : "0%";
}

function renderGoals() {
    const type = typeFilter.value;
    const status = statusFilter.value;
    goalList.innerHTML = "";

    const filteredGoals = goals.filter((goal) => {
        const typeMatch = type === "all" || goal.type === type;
        const statusMatch = status === "all" || goal.status === status;
        return typeMatch && statusMatch;
    });

    filteredGoals.forEach((goal) => {
        const li = document.createElement("li");
        li.className = "goal-item";
        li.innerHTML = `
      <span>${goal.title} (${goal.type}, ${goal.recurrence})</span>
      <div>
        <button class="btn" onclick="markAchieved('${goal.id}')"><i class="fas fa-check"></i></button>
        <button class="btn" onclick="editGoal('${goal.id}')"><i class="fas fa-edit"></i></button>
        <button class="btn cancel" onclick="deleteGoal('${goal.id}')"><i class="fas fa-trash"></i></button>
      </div>
    `;
        goalList.appendChild(li);
    });

    updateProgress();
}

function markAchieved(id) {
    const goal = goals.find((g) => g.id === id);
    if (goal) {
        goal.status = "achieved";
        saveGoals();
        renderGoals();
        const message =
            motivationalMessages[
                Math.floor(Math.random() * motivationalMessages.length)
            ];
        speakMessage(message);
    }
}

function editGoal(id) {
    const goal = goals.find((g) => g.id === id);
    if (goal) {
        editingGoalId = id;
        document.getElementById("modalTitle").textContent =
            "Modifier un objectif";
        document.getElementById("goalTitle").value = goal.title;
        document.getElementById("goalType").value = goal.type;
        document.getElementById("goalRecurrence").value = goal.recurrence;
        goalModal.style.display = "flex";
    }
}

function deleteGoal(id) {
    const index = goals.findIndex((g) => g.id === id);
    if (index !== -1) {
        goals.splice(index, 1);
        saveGoals();
        renderGoals();
    }
}

addGoalBtn.addEventListener("click", () => {
    editingGoalId = null;
    document.getElementById("modalTitle").textContent = "Ajouter un objectif";
    goalForm.reset();
    goalModal.style.display = "flex";
});

cancelBtn.addEventListener("click", () => {
    goalModal.style.display = "none";
});

goalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("goalTitle").value;
    const type = document.getElementById("goalType").value;
    const recurrence = document.getElementById("goalRecurrence").value;
    const today = new Date().toISOString().split("T")[0];

    if (editingGoalId) {
        const goal = goals.find((g) => g.id === editingGoalId);
        if (goal) {
            goal.title = title;
            goal.type = type;
            goal.recurrence = recurrence;
        }
    } else {
        goals.push({
            id: generateId(),
            title,
            type,
            date: today,
            status: "not-achieved",
            recurrence,
        });
    }

    saveGoals();
    renderGoals();
    goalModal.style.display = "none";
});

typeFilter.addEventListener("change", renderGoals);
statusFilter.addEventListener("change", renderGoals);

exportBtn.addEventListener("click", () => {
    const dataStr = JSON.stringify(goals);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "goals.json";
    a.click();
    URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => {
    importInput.click();
});

importInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const importedGoals = JSON.parse(event.target.result);
            goals.length = 0;
            goals.push(...importedGoals);
            saveGoals();
            renderGoals();
        };
        reader.readAsText(file);
    }
});

// Gestion des notifications quotidiennes
function scheduleDailyNotification() {
    const now = new Date();
    const night = new Date();
    night.setHours(20, 0, 0, 0); // 20h00
    if (now > night) {
        night.setDate(night.getDate() + 1);
    }
    const timeUntilNight = night - now;

    setTimeout(() => {
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("DailyStep", {
                body: "As-tu validé tes objectifs du jour ?",
                icon: "icon-192x192.png",
            });
        }
        scheduleDailyNotification();
    }, timeUntilNight);
}

if ("Notification" in window) {
    Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
            scheduleDailyNotification();
        }
    });
}

// Gestion des objectifs non atteints à la fin de la journée
function checkDailyGoals() {
    const today = new Date().toISOString().split("T")[0];
    goals.forEach((goal) => {
        if (
            goal.type === "daily" &&
            goal.date === today &&
            goal.status === "not-achieved"
        ) {
            goal.status = "not-achieved";
        }
        if (goal.recurrence !== "none") {
            const newGoal = {
                ...goal,
                id: generateId(),
                date: today,
                status: "not-achieved",
            };
            goals.push(newGoal);
        }
    });
    saveGoals();
    renderGoals();
}

setInterval(checkDailyGoals, 24 * 60 * 60 * 1000); // Vérifie chaque jour

// Initialisation
renderGoals();

// Enregistrement du service worker
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js");
}
