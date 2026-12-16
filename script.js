
/* =========================================
    SELECT HTML ELEMENTS
========================================= */

const addTaskButton = document.querySelector("#addTaskButton");

const filterButtons = document.querySelectorAll(".filter-button");

const taskList = document.querySelector("#taskList");

const todoTasksElement = document.querySelector("#todoTasks");

const inProgressTasksElement = document.querySelector("#inProgressTasks");

const completedTasksElement = document.querySelector("#completedTasks");

const overdueTasksElement = document.querySelector("#overdueTasks");

const taskForm = document.querySelector("#taskForm");

const taskTitleInput = document.querySelector("#taskTitle");

const taskDescriptionInput = document.querySelector("#taskDescription");

const taskCategoryInput = document.querySelector("#taskCategory");

const taskStatusInput = document.querySelector("#taskStatus");

const taskDueDateInput = document.querySelector("#taskDueDate");

const categoryLinks = document.querySelectorAll("[data-category]");

const productivityLinks = document.querySelectorAll("[data-task-filter]");

const workspaceLinks = document.querySelectorAll("[data-view]");

const taskPriorityInput = document.querySelector("#taskPriority");

/* =========================================
    CREATE THE TASKS ARRAY
========================================= */

// Load saved tasks and prepare them for the new TaskFlow design
let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

// Update existing tasks with the new properties
tasks = tasks.map(function(task) {

    return {
        ...task,

        // Preserve completed tasks and assign a status to older tasks
        status: task.completed ? "completed" : (task.status || "todo"),

        // Give existing tasks a default priority
        priority: task.priority || "medium"
    };

});

// Stores the ID of the task currently being edited
let editingTaskId = null;

// Stores the currently selected task filter
let currentFilter = "all";


/* =========================================
    OPEN THE ADD TASK MODAL
========================================= */

// Select the task modal
const taskModal = document.querySelector("#taskModal");

// When the Add New Task button is clicked
addTaskButton.addEventListener("click", function() {

    // Display the modal
    taskModal.style.display = "flex";

});


/* =========================================
      CLOSE THE ADD TASK MODAL
========================================= */

// Select the Cancel button
const cancelTaskButton = document.querySelector("#cancelTaskButton");

// When the Cancel button is clicked
cancelTaskButton.addEventListener("click", function() {

    // Hide the modal
    taskModal.style.display = "none";

});



/* =========================================
    CREATE A NEW TASK
========================================= */

// Listen for the form submission
taskForm.addEventListener("submit", function(event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Create a new task object
    if (editingTaskId !== null) {

    // Find the task being edited
    const selectedTask = tasks.find(function(task) {
        return task.id === editingTaskId;
    });

    // Update its information
    selectedTask.title = taskTitleInput.value;
    selectedTask.description = taskDescriptionInput.value;
    selectedTask.category = taskCategoryInput.value;
    selectedTask.dueDate = taskDueDateInput.value;
    selectedTask.priority = taskPriorityInput.value;

    // Update the task status
    selectedTask.status = taskStatusInput.value;

    // Keep the completed property synchronized with the status
    selectedTask.completed = taskStatusInput.value === "completed";

} else {

    // Create a new task
const newTask = {
    id: Date.now(),
    title: taskTitleInput.value,
    description: taskDescriptionInput.value,
    category: taskCategoryInput.value,
    dueDate: taskDueDateInput.value,
    completed: false,

    // New task workflow properties
    status: taskStatusInput.value,
    priority: taskPriorityInput.value
};

    // Add the new task to our tasks array

    tasks.push(newTask);

}
    // Display the tasks in the page
    displayTasks();
    updateStatistics();
    
    // Close the modal
    taskModal.style.display = "none";

    // Clear the form fields
    taskForm.reset();

    // Exit editing mode
    editingTaskId = null;

});



/* =========================================
    DISPLAY TASKS IN TABLE
========================================= */

function displayTasks() {

    // Clear the table
    taskList.innerHTML = "";

    // Get search and filter values
    const searchValue = document.querySelector("#taskSearchInput").value.toLowerCase();

    const selectedCategory = document.querySelector("#categoryFilter").value;

    const selectedStatus = document.querySelector("#statusFilter").value;

    // Filter tasks
    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title.toLowerCase().includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            task.category === selectedCategory;

        const matchesStatus =
            selectedStatus === "all" ||
            task.status === selectedStatus;

        const matchesQuickFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && task.status !== "completed") ||
            (currentFilter === "completed" && task.status === "completed");

        return matchesSearch &&
               matchesCategory &&
               matchesStatus &&
               matchesQuickFilter;

    });

    // Display empty state
    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    No tasks found.
                </td>
            </tr>
        `;

    }

    // Create a row for every task
    filteredTasks.forEach(function(task) {

        const taskRow = document.createElement("tr");

        // Determine task status
        let statusLabel = "To Do";

        if (task.status === "in-progress") {
            statusLabel = "In Progress";
        } else if (task.status === "completed") {
            statusLabel = "Completed";
        }

        // Determine due date
        const dueDate = task.dueDate || "No due date";

        // Create task row
        taskRow.innerHTML = `
            <td>
                <strong>${task.title}</strong>
                <p class="table-description">${task.description || ""}</p>
            </td>

            <td>${task.category}</td>

            <td>${dueDate}</td>

            <td>
                <span class="priority-badge ${task.priority}">
                    ${task.priority}
                </span>
            </td>

            <td>
                <span class="status-badge ${task.status}">
                    ${statusLabel}
                </span>
            </td>

            <td>
                <div class="table-actions">

                    <button class="complete-task-button" data-id="${task.id}">
                        <i class="fa-solid fa-check"></i>
                    </button>

                    <button class="edit-task-button" data-id="${task.id}">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="delete-task-button" data-id="${task.id}">
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>
            </td>
        `;

        // Add row to table
        taskList.appendChild(taskRow);

        // Complete task
        taskRow.querySelector(".complete-task-button").addEventListener("click", function() {

            const selectedTask = tasks.find(function(item) {
                return item.id === Number(this.dataset.id);
            }.bind(this));

            selectedTask.completed = true;
            selectedTask.status = "completed";

            displayTasks();
            updateStatistics();

        });

        // Edit task
        taskRow.querySelector(".edit-task-button").addEventListener("click", function() {

            const selectedTask = tasks.find(function(item) {
                return item.id === Number(this.dataset.id);
            }.bind(this));

            editingTaskId = selectedTask.id;

            taskTitleInput.value = selectedTask.title;
            taskDescriptionInput.value = selectedTask.description;
            taskCategoryInput.value = selectedTask.category;
            taskDueDateInput.value = selectedTask.dueDate;

            taskModal.style.display = "flex";

        });

        // Delete task
        taskRow.querySelector(".delete-task-button").addEventListener("click", function() {

            const taskId = Number(this.dataset.id);

            tasks = tasks.filter(function(item) {
                return item.id !== taskId;
            });

            displayTasks();
            updateStatistics();

        });

    });

    // Update displayed task count
    document.querySelector("#taskCount").textContent =
        `Showing ${filteredTasks.length} of ${tasks.length} tasks`;

}




/* =========================================
    UPDATE DASHBOARD STATISTICS
========================================= */

function updateStatistics() {

    // Save tasks to Local Storage
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));

    // Count tasks waiting to be started
    const todo = tasks.filter(function(task) {
        return task.status === "todo";
    }).length;

    // Count tasks currently in progress
    const inProgress = tasks.filter(function(task) {
        return task.status === "in-progress";
    }).length;

    // Count completed tasks
    const completed = tasks.filter(function(task) {
        return task.status === "completed";
    }).length;

    // Get today's date in YYYY-MM-DD format
    const today = new Date();

    const todayDate =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    // Count overdue tasks
    const overdue = tasks.filter(function(task) {
        return task.status !== "completed" &&
               task.dueDate &&
               task.dueDate < todayDate;
    }).length;

    // Display the statistics
    todoTasksElement.textContent = todo;

    inProgressTasksElement.textContent = inProgress;

    completedTasksElement.textContent = completed;

    overdueTasksElement.textContent = overdue;

}


// Display saved tasks when the page loads
displayTasks();

// Update dashboard statistics
updateStatistics();

/* =========================================
    ADD CLICK EVENTS TO ALL FILTER BUTTONS
========================================= */

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Get the selected filter
        currentFilter = button.dataset.filter;

        // Remove active class from all buttons
        filterButtons.forEach(function(filterButton) {
            filterButton.classList.remove("active");
        });

        // Highlight the selected button
        button.classList.add("active");

        // Refresh the task list
        displayTasks();

    });

});

// =========================================
// SEARCH AND DROPDOWN FILTERS
// =========================================

// Get the search input and dropdown filters
const taskSearchInput = document.querySelector("#taskSearchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const statusFilter = document.querySelector("#statusFilter");

// Update the task table whenever a control changes
taskSearchInput.addEventListener("input", displayTasks);

categoryFilter.addEventListener("change", displayTasks);

statusFilter.addEventListener("change", displayTasks);

// =========================================
// Listen for clicks on category links
// =========================================

categoryLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        // Get the selected category
        const selectedCategory = link.dataset.category;

        // Update the category filter
        categoryFilter.value = selectedCategory;

        // Remove active styling from all category links
        categoryLinks.forEach(function(categoryLink) {
            categoryLink.classList.remove("active");
        });

        // Highlight the clicked category
        link.classList.add("active");

        // Display the selected category tasks
        displayTasks();

    });

});


// Listen for clicks on productivity links
productivityLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        // Get the selected task filter
        const selectedFilter = link.dataset.taskFilter;

        // Reset the status dropdown
        statusFilter.value = "all";

        // Update the quick filter
       currentFilter = selectedFilter;

        // Remove active styling from category links
        categoryLinks.forEach(function(categoryLink) {
            categoryLink.classList.remove("active");
        });

        // Remove active styling from productivity links
        productivityLinks.forEach(function(productivityLink) {
            productivityLink.classList.remove("active");
        });

        // Highlight the clicked productivity link
        link.classList.add("active");

        // Display the filtered tasks
        displayTasks();

    });

});


// Listen for clicks on Workspace links
workspaceLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        // Get the selected view
        const selectedView = link.dataset.view;

        // Reset all filters
        categoryFilter.value = "all";
        statusFilter.value = "all";
        taskSearchInput.value = "";

        // Show all tasks
        currentFilter = "all";

        // Remove active styling from all sidebar links
        document.querySelectorAll(".nav-link").forEach(function(navLink) {
            navLink.classList.remove("active");
        });

        // Highlight the clicked Workspace link
        link.classList.add("active");

        // Display tasks
        displayTasks();

    });

});