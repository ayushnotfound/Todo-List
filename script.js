document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const taskInput = document.getElementById('task-input');
            const addBtn = document.getElementById('add-btn');
            const taskList = document.getElementById('task-list');
            const emptyState = document.getElementById('empty-state');
            const themeToggle = document.getElementById('theme-toggle');
            const priorityBtns = document.querySelectorAll('.priority-btn');
            const filterBtns = document.querySelectorAll('.filter-btn');
            const clearCompletedBtn = document.getElementById('clear-completed');
            const taskCount = document.getElementById('task-count');
            const completedCount = document.getElementById('completed-count');

            // State
            let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            let currentFilter = 'all';
            let currentPriority = 'low';
            let isDarkMode = localStorage.getItem('darkMode') === 'true';

            // Initialize
            if (isDarkMode) {
                document.body.classList.add('dark-mode');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
            renderTasks();

            // Event Listeners
            taskInput.addEventListener('keypress', addTaskOnEnter);
            addBtn.addEventListener('click', addTask);
            priorityBtns.forEach(btn => btn.addEventListener('click', setPriority));
            filterBtns.forEach(btn => btn.addEventListener('click', setFilter));
            clearCompletedBtn.addEventListener('click', clearCompleted);
            themeToggle.addEventListener('click', toggleTheme);

            // Functions
            function addTaskOnEnter(e) {
                if (e.key === 'Enter' && taskInput.value.trim() !== '') {
                    addTask();
                }
            }

            function addTask() {
                const text = taskInput.value.trim();
                if (text) {
                    const newTask = {
                        id: Date.now(),
                        text,
                        priority: currentPriority,
                        completed: false,
                        date: new Date().toISOString()
                    };
                    tasks.unshift(newTask);
                    saveTasks();
                    taskInput.value = '';
                    renderTasks();
                    taskInput.focus();
                }
            }

            function toggleTask(id) {
                tasks = tasks.map(task => 
                    task.id === id ? { ...task, completed: !task.completed } : task
                );
                saveTasks();
                renderTasks();
            }

            function deleteTask(id) {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }

            function editTask(id) {
                const task = tasks.find(task => task.id === id);
                const newText = prompt('Edit task:', task.text);
                if (newText !== null && newText.trim() !== '') {
                    task.text = newText.trim();
                    saveTasks();
                    renderTasks();
                }
            }

            function setPriority(e) {
                currentPriority = e.currentTarget.dataset.priority;
                priorityBtns.forEach(btn => 
                    btn.classList.toggle('active', btn.dataset.priority === currentPriority)
                );
            }

            function setFilter(e) {
                currentFilter = e.currentTarget.dataset.filter;
                filterBtns.forEach(btn => 
                    btn.classList.toggle('active', btn.dataset.filter === currentFilter)
                );
                renderTasks();
            }

            function clearCompleted() {
                tasks = tasks.filter(task => !task.completed);
                saveTasks();
                renderTasks();
            }

            function toggleTheme() {
                isDarkMode = !isDarkMode;
                document.body.classList.toggle('dark-mode');
                themeToggle.innerHTML = isDarkMode 
                    ? '<i class="fas fa-sun"></i>' 
                    : '<i class="fas fa-moon"></i>';
                localStorage.setItem('darkMode', isDarkMode);
            }

            function saveTasks() {
                localStorage.setItem('tasks', JSON.stringify(tasks));
                updateStats();
            }

            function updateStats() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.length - activeTasks;
    taskCount.textContent = `${activeTasks} ${activeTasks === 1 ? 'task' : 'tasks'}`;
    completedCount.textContent = `${completedTasks} completed`;
}


            function renderTasks() {
                const filteredTasks = tasks.filter(task => {
                    if (currentFilter === 'all') return true;
                    if (currentFilter === 'active') return !task.completed;
                    if (currentFilter === 'completed') return task.completed;
                    return true;
                });

                if (filteredTasks.length === 0) {
                    emptyState.style.display = 'block';
                    taskList.innerHTML = '';
                    taskList.appendChild(emptyState);
                } else {
                    emptyState.style.display = 'none';
                    taskList.innerHTML = '';
                    
                    filteredTasks.forEach(task => {
                        const taskItem = document.createElement('li');
                        taskItem.className = 'task-item';
                        
                        const date = new Date(task.date);
                        const formattedDate = date.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        });

                        taskItem.innerHTML = `
                            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                            <div class="task-content">
                                <span class="task-text">${task.text}</span>
                                <div style="display: flex; gap: 0.5rem; align-items: center;">
                                    <span class="task-priority priority-${task.priority}">
                                        ${task.priority === 'low' ? '<i class="fas fa-arrow-down"></i>' : ''}
                                        ${task.priority === 'medium' ? '<i class="fas fa-arrow-right"></i>' : ''}
                                        ${task.priority === 'high' ? '<i class="fas fa-arrow-up"></i>' : ''}
                                        ${task.priority}
                                    </span>
                                    <span class="task-date">${formattedDate}</span>
                                </div>
                            </div>
                            <div class="task-actions">
                                <button class="task-btn edit-btn" data-id="${task.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="task-btn delete-btn" data-id="${task.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                        
                        taskList.appendChild(taskItem);
                    });

                    // Add event listeners to new elements
                    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
                        checkbox.addEventListener('change', function() {
                            toggleTask(parseInt(this.dataset.id));
                        });
                    });

                    document.querySelectorAll('.edit-btn').forEach(btn => {
                        btn.addEventListener('click', function() {
                            editTask(parseInt(this.dataset.id));
                        });
                    });

                    document.querySelectorAll('.delete-btn').forEach(btn => {
                        btn.addEventListener('click', function() {
                            deleteTask(parseInt(this.dataset.id));
                        });
                    });
                }

                updateStats();
            }
        });

        