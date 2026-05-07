const presentDate = document.getElementById("presentDate");
const quoteText = document.getElementById("quoteText");
const taskCount = document.getElementById("taskCount");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const dateRow = document.getElementById("dateRow");
const taskList = document.getElementById("taskList");
const themeToggle = document.getElementById("themeToggle");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");


const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll(".nav-btn");
const plusBtn = document.querySelector(".plus-btn");

const calendarTitle = document.getElementById("calendarTitle");
const calendarGrid = document.getElementById("calendarGrid");

const taskDateInput = document.getElementById("taskDateInput");
const newTaskInput = document.getElementById("newTaskInput");
const taskTimeInput = document.getElementById("taskTimeInput");
const taskCategoryInput = document.getElementById("taskCategoryInput");
const taskPriorityInput = document.getElementById("taskPriorityInput");
const saveNewTaskBtn = document.getElementById("saveNewTaskBtn");
const addPageTitle = document.getElementById("addPageTitle");

const dailyProgressFill = document.getElementById("dailyProgressFill");
const monthlyProgressFill = document.getElementById("monthlyProgressFill");
const dailyProgressText = document.getElementById("dailyProgressText");
const monthlyProgressText = document.getElementById("monthlyProgressText");
const dailyProgressPercent = document.getElementById("dailyProgressPercent");
const monthlyProgressPercent = document.getElementById("monthlyProgressPercent");

const totalTasksStat = document.getElementById("totalTasksStat");
const completedTasksStat = document.getElementById("completedTasksStat");
const pendingTasksStat = document.getElementById("pendingTasksStat");
const pieChart = document.getElementById("pieChart");

const clearAllDataBtn = document.getElementById("clearAllDataBtn");

let tasks = JSON.parse(localStorage.getItem("plannerTasks")) || [];
let currentFilter = "all";
let currentSearch = "";
let selectedDate = formatDate(new Date());
let editingTaskId = null;

const quotes = [
    "Small steps every day create big results.",
    "Stay focused. You are doing better than you think.",
    "Discipline today creates success tomorrow.",
    "One task at a time. Keep going.",
    "Progress is progress, even if it is small.",
    "Your future self will thank you for today.",
    "Do something today that makes tomorrow easier.",
    "Consistency beats perfection.",
    "Focus on finishing, not just planning.",
    "You can do hard things."
];

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function getDayName(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        weekday: "short"
    });
}

function saveTasks() {
    localStorage.setItem("plannerTasks", JSON.stringify(tasks));
}

function getTasksForDate(dateString) {
    return tasks.filter(task => task.date === dateString);
}

function getTasksForSelectedDate() {
    return getTasksForDate(selectedDate);
}

function showPage(pageId) {
    pages.forEach(page => page.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    navButtons.forEach(button => button.classList.remove("active"));

    const activeButton = document.querySelector(`[data-page="${pageId}"]`);

    if (activeButton && activeButton.classList.contains("nav-btn")) {
        activeButton.classList.add("active");
    }

    if (pageId === "calendarPage") {
        renderCalendar();
    }

    if (pageId === "progressPage") {
        updateProgress();
    }

    if (pageId === "addPage") {
        prepareAddPage();
    }
}

function prepareAddPage() {
    taskDateInput.value = selectedDate;

    if (editingTaskId === null) {
        addPageTitle.textContent = "Add New Task";
        saveNewTaskBtn.textContent = "Create Task";
    }
}

function updateQuote() {
    const dayNumber = Number(selectedDate.split("-")[2]);
    const quoteIndex = dayNumber % quotes.length;

    quoteText.textContent = quotes[quoteIndex];
}

function renderDateCards() {
    dateRow.innerHTML = "";

    const startDate = new Date(selectedDate + "T00:00:00");

    for (let i = 0; i < 3; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);

        const dateString = formatDate(date);
        const dateTasks = getTasksForDate(dateString);

        const card = document.createElement("div");
        card.className = dateString === selectedDate ? "date-card active" : "date-card";

        card.innerHTML = `
      <span>${date.getDate()}</span>
      <small>${getDayName(dateString)}</small>
      <p class="date-task-count">
        ${dateTasks.length} task${dateTasks.length === 1 ? "" : "s"}
      </p>
    `;

        card.addEventListener("click", () => {
            selectedDate = dateString;
            renderDateCards();
            renderTasks();
        });

        dateRow.appendChild(card);
    }
}

function updateHeader() {
    const selectedTasks = getTasksForSelectedDate();

    const total = selectedTasks.length;
    const completed = selectedTasks.filter(task => task.completed).length;
    const active = total - completed;

    presentDate.textContent = formatDisplayDate(selectedDate);
    selectedDateTitle.textContent = `Tasks for ${formatDisplayDate(selectedDate)}`;
    taskCount.textContent = `${total} total • ${active} active • ${completed} completed`;

    updateQuote();

    filterButtons.forEach(button => {
        const filter = button.dataset.filter;

        if (filter === "all") {
            button.textContent = `All (${total})`;
        }

        if (filter === "active") {
            button.textContent = `Active (${active})`;
        }

        if (filter === "completed") {
            button.textContent = `Completed (${completed})`;
        }
    });
}

function getCategoryLabel(category) {
    const categoryIcons = {
        Study: "📚 Study",
        College: "🎓 College",
        Personal: "🌸 Personal",
        Fitness: "💪 Fitness",
        Other: "✨ Other",
        "📚 Study": "📚 Study",
        "🎓 College": "🎓 College",
        "🌸 Personal": "🌸 Personal",
        "💪 Fitness": "💪 Fitness",
        "✨ Other": "✨ Other"
    };

    return categoryIcons[category] || "✨ Other";
}

function getPriorityLabel(priority) {
    if (priority === "High") {
        return "🔴 High";
    }

    if (priority === "Medium") {
        return "🟡 Medium";
    }

    return "🟢 Low";
}

function getPriorityClass(priority) {
    if (priority === "High") {
        return "priority-high";
    }

    if (priority === "Medium") {
        return "priority-medium";
    }

    return "priority-low";
}

function renderTasks() {
    taskList.innerHTML = "";

    let selectedTasks = getTasksForSelectedDate();

    if (currentSearch !== "") {
        selectedTasks = selectedTasks.filter(task =>
            task.text.toLowerCase().includes(currentSearch.toLowerCase())
        );
    }

    if (currentFilter === "active") {
        selectedTasks = selectedTasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        selectedTasks = selectedTasks.filter(task => task.completed);
    }

    if (selectedTasks.length === 0) {
        taskList.innerHTML = `
      <li class="empty-message">
        No tasks for this date yet.<br>
        Tap + to add your first task.
      </li>
    `;
    }

    selectedTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        const leftDiv = document.createElement("div");
        leftDiv.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
            renderDateCards();
        });

        const detailsDiv = document.createElement("div");
        detailsDiv.className = "task-details";

        const taskText = document.createElement("span");
        taskText.textContent = task.text;
        taskText.className = task.completed ? "task-text completed" : "task-text";

        const taskMeta = document.createElement("span");
        taskMeta.className = "task-meta";
        taskMeta.textContent = `${task.time || "No time"} • ${getCategoryLabel(task.category)}`;

        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge ${getPriorityClass(task.priority)}`;
        priorityBadge.textContent = getPriorityLabel(task.priority);

        detailsDiv.appendChild(taskText);
        detailsDiv.appendChild(taskMeta);
        detailsDiv.appendChild(priorityBadge);

        const actionDiv = document.createElement("div");
        actionDiv.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            renderTasks();
            renderDateCards();
        });

        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(detailsDiv);

        actionDiv.appendChild(editBtn);
        actionDiv.appendChild(deleteBtn);

        li.appendChild(leftDiv);
        li.appendChild(actionDiv);

        taskList.appendChild(li);
    });

    clearCompletedBtn.style.display = currentFilter === "completed" ? "block" : "none";

    updateHeader();
    updateProgress();
}

function saveTaskFromAddPage() {
    const text = newTaskInput.value.trim();
    const date = taskDateInput.value;
    const time = taskTimeInput.value;
    const category = taskCategoryInput.value;
    const priority = taskPriorityInput.value;
    if (date === "") {
        alert("Please select a date.");
        return;
    }

    if (text === "") {
        alert("Please enter a task.");
        return;
    }

    if (editingTaskId !== null) {
        const task = tasks.find(item => item.id === editingTaskId);

        if (task) {
            task.text = text;
            task.date = date;
            task.time = time;
            task.category = category;
            task.priority = priority;
        }

        editingTaskId = null;
    } else {
        const newTask = {
            id: Date.now(),
            text: text,
            date: date,
            time: time,
            category: category,
            priority: priority,
            completed: false
        };
        tasks.push(newTask);
    }

    selectedDate = date;

    saveTasks();

    newTaskInput.value = "";
    taskTimeInput.value = "";
    taskCategoryInput.value = "📚 Study";
    taskPriorityInput.value = "Low";

    renderDateCards();
    renderTasks();
    showPage("homePage");
}

function editTask(taskId) {
    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    editingTaskId = taskId;

    taskDateInput.value = task.date;
    newTaskInput.value = task.text;
    taskTimeInput.value = task.time || "";
    taskCategoryInput.value = task.category || "✨ Other";
    taskPriorityInput.value = task.priority || "Low";

    addPageTitle.textContent = "Edit Task";
    saveNewTaskBtn.textContent = "Update Task";

    showPage("addPage");
}

function renderCalendar() {
    calendarGrid.innerHTML = "";

    const current = new Date(selectedDate + "T00:00:00");
    const year = current.getFullYear();
    const month = current.getMonth();

    calendarTitle.textContent = current.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const emptyBox = document.createElement("div");
        emptyBox.className = "calendar-day empty";
        calendarGrid.appendChild(emptyBox);
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const dateString = formatDate(date);

        const hasTask = tasks.some(task => task.date === dateString);

        const dayBox = document.createElement("div");
        dayBox.className = "calendar-day";

        if (hasTask) {
            dayBox.classList.add("has-task");
        }

        if (dateString === selectedDate) {
            dayBox.classList.add("selected");
        }

        dayBox.textContent = day;

        dayBox.addEventListener("click", () => {
            selectedDate = dateString;
            renderDateCards();
            renderTasks();
            showPage("homePage");
        });

        calendarGrid.appendChild(dayBox);
    }
}

function updateProgress() {
    const selectedTasks = getTasksForSelectedDate();

    const completedDay = selectedTasks.filter(task => task.completed).length;
    const totalDay = selectedTasks.length;
    const pendingDay = totalDay - completedDay;

    const dailyPercent = totalDay === 0 ? 0 : Math.round((completedDay / totalDay) * 100);

    dailyProgressFill.style.width = `${dailyPercent}%`;
    dailyProgressText.textContent = `${completedDay} completed out of ${totalDay} tasks`;
    dailyProgressPercent.textContent = `${dailyPercent}% Completed`;

    const completedDegree = totalDay === 0 ? 0 : Math.round((completedDay / totalDay) * 360);

    pieChart.style.background = `conic-gradient(
    #22c55e 0deg ${completedDegree}deg,
    #ef4444 ${completedDegree}deg 360deg
  )`;

    const selected = new Date(selectedDate + "T00:00:00");
    const selectedMonth = selected.getMonth();
    const selectedYear = selected.getFullYear();

    const monthlyTasks = tasks.filter(task => {
        const taskDate = new Date(task.date + "T00:00:00");

        return taskDate.getMonth() === selectedMonth && taskDate.getFullYear() === selectedYear;
    });

    const completedMonth = monthlyTasks.filter(task => task.completed).length;
    const totalMonth = monthlyTasks.length;

    const monthlyPercent = totalMonth === 0 ? 0 : Math.round((completedMonth / totalMonth) * 100);

    monthlyProgressFill.style.width = `${monthlyPercent}%`;
    monthlyProgressText.textContent = `${completedMonth} completed out of ${totalMonth} tasks`;
    monthlyProgressPercent.textContent = `${monthlyPercent}% Completed`;

    totalTasksStat.textContent = totalDay;
    completedTasksStat.textContent = completedDay;
    pendingTasksStat.textContent = pendingDay;
}
searchInput.addEventListener("input", () => {
    currentSearch = searchInput.value.trim();
    renderTasks();
});
clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(task => {
        return !(task.date === selectedDate && task.completed);
    });

    saveTasks();
    renderTasks();
    renderDateCards();
});

saveNewTaskBtn.addEventListener("click", saveTaskFromAddPage);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

plusBtn.addEventListener("click", () => {
    editingTaskId = null;

    newTaskInput.value = "";
    taskTimeInput.value = "";
    taskCategoryInput.value = "📚 Study";
    taskPriorityInput.value = "Low";

    showPage("addPage");
});

clearAllDataBtn.addEventListener("click", () => {
    const confirmDelete = confirm("Are you sure you want to delete all tasks?");

    if (confirmDelete) {
        tasks = [];
        saveTasks();

        renderDateCards();
        renderTasks();
        renderCalendar();
        updateProgress();

        showPage("homePage");
    }
});
function loadTheme() {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark");
    }
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
});

loadTheme();
renderDateCards();
renderTasks();
updateProgress();
