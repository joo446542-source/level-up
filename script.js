
const taskName = document.getElementById("taskName");
const taskType = document.getElementById("taskType");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const selectedDateTitle = document.getElementById("selectedDateTitle");

let tasks = JSON.parse(localStorage.getItem("levelUpTasks")) || [];

let currentDate = new Date();
let selectedDate = getDateString(currentDate);
let weeklySelectedDate = getDateString(new Date());

// تحويل التاريخ إلى نص
function getDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// حفظ المهام
function saveTasks() {
    localStorage.setItem("levelUpTasks", JSON.stringify(tasks));
}

// تحديث كل أجزاء الموقع
function refreshApp() {
    saveTasks();
    renderCalendar();
    renderTasks();
    updateDashboard();
    renderWeekly();
}

// التقويم الشهري
function renderCalendar() {
    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleDateString("ar-EG", {
        month: "long",
        year: "numeric"
    });

    const weekdays = [
        "الأحد", "الإثنين", "الثلاثاء",
        "الأربعاء", "الخميس", "الجمعة", "السبت"
    ];

    weekdays.forEach(day => {
        const element = document.createElement("div");
        element.className = "weekday";
        element.textContent = day;
        calendar.appendChild(element);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        calendar.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateString = getDateString(date);

        const element = document.createElement("div");
        element.className = "day";
        element.textContent = day;

        if (dateString === getDateString(new Date())) {
            element.classList.add("today");
        }

        if (dateString === selectedDate) {
            element.classList.add("selected");
        }

        if (tasks.some(task => task.date === dateString)) {
            element.classList.add("has-task");
        }

        element.addEventListener("click", () => {
            selectedDate = dateString;
            renderCalendar();
            renderTasks();
        });

        calendar.appendChild(element);
    }
}

// ترتيب الأولويات وعرض المهام
function renderTasks() {
    taskList.innerHTML = "";

    selectedDateTitle.textContent =
        "مهام يوم " +
        new Date(selectedDate + "T12:00:00").toLocaleDateString("ar-EG");

    const priorityOrder = {
        "عالية": 1,
        "متوسطة": 2,
        "منخفضة": 3
    };

    const dayTasks = tasks
        .filter(task => task.date === selectedDate)
        .sort((a, b) => {
            return Number(a.done) - Number(b.done) ||
                priorityOrder[a.priority] - priorityOrder[b.priority];
        });

    if (dayTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">مفيش مهام في اليوم ده 🎉</p>';
        return;
    }

    dayTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        if (task.priority === "عالية") {
            card.classList.add("priority-high");
        } else if (task.priority === "متوسطة") {
            card.classList.add("priority-medium");
        } else {
            card.classList.add("priority-low");
        }

        if (task.done) {
            card.classList.add("done");
        }

        const title = document.createElement("h3");
        title.textContent = task.name;

        const type = document.createElement("p");
        type.textContent = "النوع: " + task.type;

        const priority = document.createElement("p");
        priority.textContent = "الأولوية: " + task.priority;

        const doneButton = document.createElement("button");
        doneButton.className = "done-btn";
        doneButton.textContent =
            task.done ? "إلغاء الإنجاز" : "تم الإنجاز";

        doneButton.addEventListener("click", () => {
            task.done = !task.done;
            refreshApp();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "حذف";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            refreshApp();
        });

        card.append(
            title,
            type,
            priority,
            doneButton,
            deleteButton
        );

        taskList.appendChild(card);
    });
}

// إضافة مهمة جديدة
addTaskBtn.addEventListener("click", () => {
    const name = taskName.value.trim();
    const date = taskDate.value;

    if (!name || !date) {
        alert("اكتب اسم المهمة وحدد موعدها الأول!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name: name,
        type: taskType.value,
        date: date,
        priority: taskPriority.value,
        done: false
    });

    taskName.value = "";
    taskDate.value = "";

    currentDate = new Date(date + "T12:00:00");
    selectedDate = date;
    weeklySelectedDate = date;

    refreshApp();
});

// الانتقال للشهر السابق
document.getElementById("prevMonth").addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

// الانتقال للشهر التالي
document.getElementById("nextMonth").addEventListener("click", () => {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

// لوحة التحكم
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.done).length;
    const remaining = total - completed;

    const today = getDateString(new Date());

    const overdue = tasks.filter(task =>
        !task.done && task.date < today
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("remainingTasks").textContent = remaining;
    document.getElementById("overdueTasks").textContent = overdue;

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% مكتمل";
}

// الجدول الأسبوعي
function renderWeekly() {
    const weeklyDays = document.getElementById("weeklyDays");
    const weeklyTasks = document.getElementById("weeklyTasks");
    const weeklyDateTitle = document.getElementById("weeklyDateTitle");

    weeklyDays.innerHTML = "";
    weeklyTasks.innerHTML = "";

    const today = new Date();
    const startOfWeek = new Date(today);

    startOfWeek.setDate(today.getDate() - today.getDay());

    const names = [
        "الأحد", "الإثنين", "الثلاثاء",
        "الأربعاء", "الخميس", "الجمعة", "السبت"
    ];

    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);

        const dateString = getDateString(date);

        const day = document.createElement("div");
        day.className = "weekly-day";

        if (dateString === weeklySelectedDate) {
            day.classList.add("active");
        }

        day.innerHTML = `${names[i]}<br>${date.getDate()}`;

        const count = tasks.filter(task =>
            task.date === dateString && !task.done
        ).length;

        const small = document.createElement("small");
        small.textContent = count + " مهام";

        day.appendChild(small);

        day.addEventListener("click", () => {
            weeklySelectedDate = dateString;
            renderWeekly();
        });

        weeklyDays.appendChild(day);
    }

    weeklyDateTitle.textContent =
        "مهام " +
        new Date(weeklySelectedDate + "T12:00:00")
            .toLocaleDateString("ar-EG");

    const priorityOrder = {
        "عالية": 1,
        "متوسطة": 2,
        "منخفضة": 3
    };

    const selectedTasks = tasks
        .filter(task => task.date === weeklySelectedDate)
        .sort((a, b) => {
            return Number(a.done) - Number(b.done) ||
                priorityOrder[a.priority] - priorityOrder[b.priority];
        });

    if (selectedTasks.length === 0) {
        weeklyTasks.innerHTML =
            '<p class="empty">مفيش مهام في اليوم ده 🎉</p>';
        return;
    }

    selectedTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-card";

        if (task.done) {
            item.classList.add("done");
        }

        const title = document.createElement("h3");
        title.textContent = task.name;

        const info = document.createElement("p");
        info.textContent =
            task.type + " | الأولوية: " + task.priority;

        item.append(title, info);
        weeklyTasks.appendChild(item);
    });
}

// تشغيل الموقع
renderCalendar();
renderTasks();
updateDashboard();
renderWeekly();

// FOCUS TIMER

let timerSeconds = 25 * 60;
let timerInterval = null;
let isRunning = false;

const timerDisplay = document.getElementById("timerDisplay");
const focusMode = document.getElementById("focusMode");

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;

    timerInterval = setInterval(() => {
        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {
            stopTimer();

            alert("انتهى الوقت! أحسنت 👏");
        }
    }, 1000);
}

function setTimer(minutes, mode) {
    stopTimer();

    timerSeconds = minutes * 60;
    focusMode.textContent = mode;

    updateTimerDisplay();
}

document.getElementById("startTimer").addEventListener("click", () => {
    startTimer();
});

document.getElementById("pauseTimer").addEventListener("click", () => {
    stopTimer();
});

document.getElementById("resetTimer").addEventListener("click", () => {
    setTimer(25, "وقت التركيز");
});

document.getElementById("focusModeBtn").addEventListener("click", () => {
    setTimer(25, "وقت التركيز");
});

document.getElementById("breakModeBtn").addEventListener("click", () => {
    setTimer(5, "وقت الراحة ☕");
});

updateTimerDisplay();
// ===== DAILY STREAK SYSTEM =====

function getTodayDate() {
    return new Date().toLocaleDateString("en-CA");
}

function updateStreak() {
    const today = getTodayDate();
    
    let streakData = JSON.parse(
        localStorage.getItem("levelUpStreak")
    ) || {
        current: 0,
        best: 0,
        lastDate: null
    };
    
    if (streakData.lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const yesterdayDate = yesterday.toLocaleDateString("en-CA");
        
        if (streakData.lastDate === yesterdayDate) {
            streakData.current++;
        } else {
            streakData.current = 1;
        }
        
        streakData.lastDate = today;
        streakData.best = Math.max(
            streakData.best,
            streakData.current
        );
        
        localStorage.setItem(
            "levelUpStreak",
            JSON.stringify(streakData)
        );
    }
    
    document.getElementById("streakCount").textContent =
        streakData.current;
    
    document.getElementById("bestStreak").textContent =
        streakData.best;
}

updateStreak();