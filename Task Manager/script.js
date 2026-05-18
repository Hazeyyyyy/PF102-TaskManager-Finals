// dom selection
const form = document.getElementById("form");
const input = document.getElementById("taskInput");
const list = document.getElementById("list");
const categoryInput = document.getElementById("categoryInput");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const notifications = document.getElementById("notifications");
const loading = document.getElementById("loading");

const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

// app state
let tasks = [];

// render task
function renderTasks(taskArray = tasks) {
    list.innerHTML = "";

    taskArray.forEach((task, index) => {
        const li = document.createElement("li");
        li.classList.add("task-item", task.category);

        if (task.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <span>${task.text}</span>
            <div>
                <small>${task.category}</small>
                <button class="deleteBtn">Delete</button>
            </div>
        `;

        // event object and complete task
        li.addEventListener("click", function (event) {

            if (event.target.classList.contains("deleteBtn")) return;
            task.completed = !task.completed;

            showNotification(
                task.completed ? "Task completed!" : "Task pending!",
                "info"
            );
            renderTasks();
        });

        // delete task
        const deleteBtn = li.querySelector(".deleteBtn");
        deleteBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            tasks.splice(index, 1);

            showNotification("Task deleted!", "error");
            renderTasks();
        });

        // edit task
        li.querySelector("span").addEventListener("dblclick", function (event) {
            event.stopPropagation();

            const newText = prompt("Edit task:", task.text);
            if (newText && newText.trim() !== "") {
                task.text = newText.trim();
                showNotification("Task edited!", "success");
                renderTasks();
            }
        });
        list.appendChild(li);
    });
    updateCounter();
}

// add task and preventDefault
form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (input.value.trim() === "") {
        showNotification("Please enter a task!", "error");
        return;
    }
    showLoading();

    setTimeout(() => {
        tasks.push({
            text: input.value,
            completed: false,
            category: categoryInput.value
        });
        input.value = "";
        renderTasks();

        showNotification("Task added!", "success");
        hideLoading();
    }, 800);
});

// search
function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}
searchInput.addEventListener("input", debounce(function (event) {
    const value = event.target.value.toLowerCase();

    const filtered = tasks.filter(task =>
        task.text.toLowerCase().includes(value)
    );
    renderTasks(filtered);
}, 300));

// filter category
filterCategory.addEventListener("change", function () {
    const value = filterCategory.value;
    if (value === "All") {
        renderTasks();
    } else {
        renderTasks(tasks.filter(task => task.category === value));
    }
});

// counter
function updateCounter() {
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;
    totalCount.innerText = tasks.length;
    completedCount.innerText = completed;
    pendingCount.innerText = pending;
}

// notifications
function showNotification(message, type = "info", duration = 2000) {
    const div = document.createElement("div");
    div.className = `notification ${type}`;
    div.innerText = message;

    notifications.appendChild(div);

    setTimeout(() => {
        div.classList.add("fade-out");
        setTimeout(() => div.remove(), 300);
    }, duration);
}

// loading state
function showLoading() {
    loading.classList.remove("hidden");
}

function hideLoading() {
    loading.classList.add("hidden");
}

renderTasks();