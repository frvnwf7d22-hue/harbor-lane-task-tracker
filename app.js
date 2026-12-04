const STORAGE_KEY = 'harbor-lane-tasks';
const PROJECT_STORAGE_KEY = 'harbor-lane-projects';
const OWNER_STORAGE_KEY = 'harbor-lane-owners';
const MANUAL_STATUSES = ['In Progress', 'Completed'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const DEFAULT_OWNERS = ['Eddie', 'Hang'];
const POTENTIAL_DELAY_DAYS = 2;
const COMPLETION_UNDO_MS = 5000;

const taskForm = document.getElementById('task-form');
const taskNameInput = document.getElementById('task-name');
const projectInput = document.getElementById('task-project');
const ownerInput = document.getElementById('task-owner');
const dueDateInput = document.getElementById('task-due-date');
const priorityInput = document.getElementById('task-priority');
const taskSubmitButton = document.getElementById('task-submit-button');
const cancelTaskEditButton = document.getElementById('cancel-task-edit');
const addProjectToggleButton = document.getElementById('add-project-toggle');
const projectForm = document.getElementById('project-form');
const newProjectInput = document.getElementById('new-project-name');
const cancelProjectButton = document.getElementById('cancel-project');
const ownerForm = document.getElementById('owner-form');
const newOwnerInput = document.getElementById('new-owner-name');
const addOwnerToggleButton = document.getElementById('add-owner-toggle');
const cancelOwnerButton = document.getElementById('cancel-owner');
const taskCount = document.getElementById('task-count');
const emptyState = document.getElementById('empty-state');
const taskTableContainer = document.getElementById('task-table-container');
const taskList = document.getElementById('task-list');
const statusLine = document.getElementById('status-line');
const totalCount = document.getElementById('total-count');
const completedCount = document.getElementById('completed-count');
const inProgressCount = document.getElementById('in-progress-count');
const delayedCount = document.getElementById('delayed-count');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const taskSearch = document.getElementById('task-search');
const projectFilter = document.getElementById('project-filter');
const ownerFilter = document.getElementById('owner-filter');
const statusFilter = document.getElementById('status-filter');
const clearFiltersButton = document.getElementById('clear-filters');
const attentionList = document.getElementById('attention-list');
const attentionEmpty = document.getElementById('attention-empty');
const myTasksOwner = document.getElementById('my-tasks-owner');
const myTasksList = document.getElementById('my-tasks-list');
const myTasksEmpty = document.getElementById('my-tasks-empty');
const projectHealthList = document.getElementById('project-health-list');
const projectHealthContainer = document.getElementById('project-health-container');
const projectHealthEmpty = document.getElementById('project-health-empty');
const undoMessage = document.getElementById('undo-message');
const undoText = document.getElementById('undo-text');
const undoButton = document.getElementById('undo-completion');
const tasks = [];
const projects = [];
const owners = [...DEFAULT_OWNERS];
let storageAvailable = true;
let editingTask = null;
let undoState = null;
let undoTimer = null;

taskForm.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
    event.target.setCustomValidity('');
  }
});

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!storageAvailable) {
    return;
  }

  const requiredInputs = [taskNameInput, projectInput, ownerInput, dueDateInput, priorityInput];
  const emptyInput = requiredInputs.find((input) => !input.value.trim());

  if (emptyInput) {
    emptyInput.setCustomValidity('Please fill out this field.');
    emptyInput.reportValidity();
    return;
  }

  if (!hasProject(projectInput.value)) {
    projectInput.setCustomValidity('Choose a saved project.');
    projectInput.reportValidity();
    return;
  }

  const taskDetails = {
    name: taskNameInput.value.trim(),
    project: projectInput.value,
    owner: ownerInput.value.trim(),
    dueDate: dueDateInput.value,
    priority: priorityInput.value
  };

  if (editingTask) {
    const previousTask = { ...editingTask };
    Object.assign(editingTask, taskDetails);
    if (!saveTasks()) {
      Object.assign(editingTask, previousTask);
      return;
    }
    resetTaskEdit();
    renderApp();
    statusLine.textContent = 'Task details updated and saved on this computer.';
    return;
  }

  tasks.push({ ...taskDetails, status: 'In Progress' });
  if (!saveTasks()) {
    tasks.pop();
    return;
  }
  resetTaskEdit();
  renderApp();
  statusLine.textContent = 'Task added and saved on this computer.';
});

projectForm.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.setCustomValidity('');
  }
});
projectForm.addEventListener('submit', saveNewProject);
ownerForm.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.setCustomValidity('');
  }
});
ownerForm.addEventListener('submit', saveNewOwner);
addProjectToggleButton.addEventListener('click', () => {
  projectForm.hidden = false;
  newProjectInput.focus();
});
cancelProjectButton.addEventListener('click', cancelProjectCreation);
addOwnerToggleButton.addEventListener('click', () => {
  ownerForm.hidden = false;
  newOwnerInput.focus();
});
cancelOwnerButton.addEventListener('click', cancelOwnerCreation);
cancelTaskEditButton.addEventListener('click', () => {
  resetTaskEdit();
  statusLine.textContent = 'Task editing canceled.';
});

taskSearch.addEventListener('input', renderTasks);
projectFilter.addEventListener('change', renderTasks);
ownerFilter.addEventListener('change', renderTasks);
statusFilter.addEventListener('change', renderTasks);
clearFiltersButton.addEventListener('click', () => {
  taskSearch.value = '';
  projectFilter.value = '';
  ownerFilter.value = '';
  statusFilter.value = '';
  renderTasks();
});
myTasksOwner.addEventListener('change', renderMyTasks);
undoButton.addEventListener('click', undoQuickCompletion);

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day;
}

function isValidTask(task) {
  return task !== null
    && typeof task === 'object'
    && typeof task.name === 'string'
    && task.name.trim().length > 0
    && typeof task.project === 'string'
    && task.project.trim().length > 0
    && typeof task.owner === 'string'
    && task.owner.trim().length > 0
    && isValidDateString(task.dueDate)
    && (task.priority === undefined || PRIORITIES.includes(task.priority))
    && MANUAL_STATUSES.includes(task.status);
}

function loadTasks() {
  try {
    const savedTasks = window.localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) {
      return;
    }

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks) || !parsedTasks.every(isValidTask)) {
      throw new Error('Saved task data has an unexpected format.');
    }

    let migratedPriority = false;
    parsedTasks.forEach((task) => {
      if (task.priority === undefined) {
        task.priority = 'Medium';
        migratedPriority = true;
      }
      tasks.push(task);
    });

    if (migratedPriority) {
      if (saveTasks()) {
        statusLine.textContent = 'Existing tasks were assigned Medium priority and saved on this computer.';
      }
    }
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Saved tasks could not be loaded. Editing is paused to protect your data.${detail}`;
    setFormEnabled(false);
  }
}

function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Tasks could not be saved. Editing is paused until browser storage is available.${detail}`;
    setFormEnabled(false);
    return false;
  }
}

function getProjectKey(name) {
  return name.trim().toLocaleLowerCase();
}

function hasProject(name) {
  const key = getProjectKey(name);
  return projects.some((project) => getProjectKey(project) === key);
}

function getOwnerKey(name) {
  return name.trim().toLocaleLowerCase();
}

function hasOwner(name) {
  const key = getOwnerKey(name);
  return owners.some((owner) => getOwnerKey(owner) === key);
}

function addUniqueOwner(name) {
  const trimmedName = name.trim();
  if (!hasOwner(trimmedName)) {
    owners.push(trimmedName);
    return true;
  }
  return false;
}

function addUniqueProject(name) {
  const trimmedName = name.trim();
  if (!hasProject(trimmedName)) {
    projects.push(trimmedName);
    return true;
  }
  return false;
}

function saveProjects() {
  try {
    window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projects));
    return true;
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Projects could not be saved. Editing is paused until browser storage is available.${detail}`;
    setFormEnabled(false);
    return false;
  }
}

function saveOwners() {
  try {
    window.localStorage.setItem(OWNER_STORAGE_KEY, JSON.stringify(owners));
    return true;
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Owners could not be saved. Editing is paused until browser storage is available.${detail}`;
    setFormEnabled(false);
    return false;
  }
}

function loadProjects() {
  if (!storageAvailable) {
    return;
  }

  try {
    const savedProjects = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    let shouldSave = savedProjects === null;

    if (savedProjects !== null) {
      const parsedProjects = JSON.parse(savedProjects);
      if (!Array.isArray(parsedProjects)
        || !parsedProjects.every((project) => typeof project === 'string' && project.trim().length > 0)) {
        throw new Error('Saved project data has an unexpected format.');
      }
      parsedProjects.forEach(addUniqueProject);
      shouldSave = projects.length !== parsedProjects.length;
    }

    const projectCount = projects.length;
    tasks.forEach((task) => addUniqueProject(task.project));
    shouldSave = shouldSave || projects.length !== projectCount;

    if (shouldSave && !saveProjects()) {
      return;
    }

    populateProjectOptions();
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Saved projects could not be loaded. Editing is paused to protect your data.${detail}`;
    setFormEnabled(false);
  }
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDisplayStatus(task) {
  if (task.status === 'Completed') {
    return 'Completed';
  }
  if (task.dueDate < localDateString(new Date())) {
    return 'Delayed';
  }
  return 'In Progress';
}

function isPotentialDelay(task) {
  if (task.status !== 'In Progress' || getDisplayStatus(task) === 'Delayed') {
    return false;
  }

  const limit = new Date();
  limit.setHours(0, 0, 0, 0);
  limit.setDate(limit.getDate() + POTENTIAL_DELAY_DAYS);
  return task.dueDate <= localDateString(limit);
}

function getStatusClass(task) {
  const displayedStatus = getDisplayStatus(task);
  if (displayedStatus === 'Completed') {
    return 'status-completed';
  }
  if (displayedStatus === 'Delayed') {
    return 'status-delayed';
  }
  return isPotentialDelay(task) ? 'status-potential' : 'status-on-track';
}

function populateProjectSelect(select, selectedValue) {
  select.replaceChildren();

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose a project';
  select.appendChild(placeholder);

  Array.from(projects)
    .sort((left, right) => left.localeCompare(right))
    .forEach((project) => {
      const option = document.createElement('option');
      option.value = project;
      option.textContent = project;
      select.appendChild(option);
    });

  select.value = projects.includes(selectedValue) ? selectedValue : '';
}

function populateProjectOptions() {
  populateProjectSelect(projectInput, projectInput.value);
}

function saveNewProject(event) {
  event.preventDefault();
  if (!storageAvailable) {
    return;
  }

  const projectName = newProjectInput.value.trim();
  if (!projectName) {
    newProjectInput.setCustomValidity('Enter a project name.');
    newProjectInput.reportValidity();
    return;
  }
  if (hasProject(projectName)) {
    newProjectInput.setCustomValidity('A project with this name already exists.');
    newProjectInput.reportValidity();
    return;
  }

  projects.push(projectName);
  if (!saveProjects()) {
    projects.pop();
    return;
  }

  populateProjectOptions();
  projectInput.value = projectName;
  projectForm.reset();
  projectForm.hidden = true;
  statusLine.textContent = 'Project added and saved on this computer.';
}

function cancelProjectCreation() {
  newProjectInput.setCustomValidity('');
  projectForm.reset();
  projectForm.hidden = true;
}

function resetTaskEdit() {
  editingTask = null;
  taskForm.querySelectorAll('input, select').forEach((input) => {
    input.setCustomValidity('');
  });
  taskForm.reset();
  taskSubmitButton.textContent = 'Add task';
  cancelTaskEditButton.hidden = true;
}

function startTaskEdit(task) {
  if (!storageAvailable) {
    return;
  }

  editingTask = task;
  taskForm.querySelectorAll('input, select').forEach((input) => {
    input.setCustomValidity('');
  });
  taskNameInput.value = task.name;
  projectInput.value = task.project;
  ownerInput.value = task.owner;
  dueDateInput.value = task.dueDate;
  priorityInput.value = task.priority;
  taskSubmitButton.textContent = 'Save changes';
  cancelTaskEditButton.hidden = false;
  taskForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  taskNameInput.focus();
}

function createStatusBadge(task) {
  const badge = document.createElement('span');
  badge.className = `status-badge ${getStatusClass(task)}`;
  badge.textContent = getDisplayStatus(task);
  if (isPotentialDelay(task)) {
    badge.title = 'Potential delay: due within 2 calendar days.';
  }
  return badge;
}

function createPriorityBadge(priority) {
  const badge = document.createElement('span');
  badge.className = `priority-badge priority-${priority.toLocaleLowerCase()}`;
  badge.textContent = priority;
  return badge;
}

function addCell(row, value) {
  const cell = document.createElement('td');
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function populateFilter(select, values, allLabel) {
  const selectedValue = select.value;
  select.replaceChildren();

  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = allLabel;
  select.appendChild(allOption);

  Array.from(new Set(values))
    .sort((left, right) => left.localeCompare(right))
    .forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });

  select.value = values.includes(selectedValue) ? selectedValue : '';
}

function updateFilters() {
  populateFilter(projectFilter, tasks.map((task) => task.project), 'All projects');
  populateFilter(ownerFilter, tasks.map((task) => task.owner), 'All owners');
  populateFilter(statusFilter, tasks.map(getDisplayStatus), 'All statuses');
}

function getVisibleTasks() {
  const search = taskSearch.value.trim().toLocaleLowerCase();
  const selectedProject = projectFilter.value;
  const selectedOwner = ownerFilter.value;
  const selectedStatus = statusFilter.value;

  return tasks.filter((task) => {
    const matchesSearch = !search
      || [task.name, task.project, task.owner].some((value) => value.toLocaleLowerCase().includes(search));
    return matchesSearch
      && (!selectedProject || task.project === selectedProject)
      && (!selectedOwner || task.owner === selectedOwner)
      && (!selectedStatus || getDisplayStatus(task) === selectedStatus);
  });
}

function updateSummary() {
  const completed = tasks.filter((task) => getDisplayStatus(task) === 'Completed').length;
  const delayed = tasks.filter((task) => getDisplayStatus(task) === 'Delayed').length;
  const inProgress = tasks.length - completed - delayed;
  const progress = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  totalCount.textContent = String(tasks.length);
  completedCount.textContent = String(completed);
  inProgressCount.textContent = String(inProgress);
  delayedCount.textContent = String(delayed);
  progressText.textContent = `${progress}%`;
  progressFill.style.width = `${progress}%`;
  progressBar.setAttribute('aria-valuenow', String(progress));
}

function createQuickCompleteButton(task) {
  if (task.status === 'Completed') {
    return null;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary quick-complete';
  button.textContent = 'Mark complete';
  button.disabled = !storageAvailable;
  button.addEventListener('click', () => completeTaskQuickly(task));
  return button;
}

function createEditButton(task) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary edit-task';
  button.textContent = 'Edit';
  button.disabled = !storageAvailable;
  button.addEventListener('click', () => startTaskEdit(task));
  return button;
}

function createDeleteButton(task) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'link danger delete-task';
  button.textContent = 'Delete';
  button.disabled = !storageAvailable;
  button.addEventListener('click', () => deleteTask(task));
  return button;
}

function deleteTask(task) {
  if (!storageAvailable || !window.confirm(`Delete "${task.name}"? This cannot be undone.`)) {
    return;
  }

  const taskIndex = tasks.indexOf(task);
  if (taskIndex === -1) {
    return;
  }

  tasks.splice(taskIndex, 1);
  if (!saveTasks()) {
    tasks.splice(taskIndex, 0, task);
    renderApp();
    return;
  }

  if (editingTask === task) {
    resetTaskEdit();
  }
  if (undoState && undoState.task === task) {
    hideUndo();
  }
  renderApp();
  statusLine.textContent = 'Task deleted and removed from this computer.';
}

function createStatusCell(task, row) {
  const cell = document.createElement('td');
  const statusCell = document.createElement('div');
  statusCell.className = 'status-cell';

  const displayedStatus = getDisplayStatus(task);
  statusCell.appendChild(createStatusBadge(task));
  if (isPotentialDelay(task)) {
    const riskNote = document.createElement('span');
    riskNote.className = 'risk-note';
    riskNote.textContent = 'Potential delay';
    statusCell.appendChild(riskNote);
  }

  if (displayedStatus === 'Completed') {
    row.classList.add('completed-row');
  } else if (displayedStatus === 'Delayed') {
    row.classList.add('delayed-row');
  } else if (isPotentialDelay(task)) {
    row.classList.add('potential-row');
  }

  cell.appendChild(statusCell);
  return cell;
}

function createStatusSelectCell(task) {
  const cell = document.createElement('td');
  const statusSelect = document.createElement('select');
  statusSelect.className = 'task-status-select';
  statusSelect.setAttribute('aria-label', `Change status for ${task.name}`);
  statusSelect.disabled = !storageAvailable;
  MANUAL_STATUSES.forEach((status) => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status;
    statusSelect.appendChild(option);
  });
  statusSelect.value = task.status;
  statusSelect.addEventListener('change', () => {
    const previousStatus = task.status;
    task.status = statusSelect.value;
    if (!saveTasks()) {
      task.status = previousStatus;
      renderApp();
      return;
    }
    hideUndo();
    renderApp();
    statusLine.textContent = 'Task status updated and saved on this computer.';
  });
  cell.appendChild(statusSelect);
  return cell;
}

function createQuickCompleteCell(task) {
  const cell = document.createElement('td');
  const quickCompleteButton = createQuickCompleteButton(task);
  if (quickCompleteButton) {
    cell.appendChild(quickCompleteButton);
  } else {
    cell.textContent = 'Completed';
  }
  return cell;
}

function renderTasks() {
  updateFilters();
  updateSummary();
  taskList.replaceChildren();

  const visibleTasks = getVisibleTasks().sort(compareTaskOrder);
  visibleTasks.forEach((task) => {
    const row = document.createElement('tr');
    addCell(row, task.name);
    addCell(row, task.project);
    addCell(row, task.owner);
    addCell(row, task.dueDate);
    row.appendChild(createPriorityBadgeCell(task.priority));
    row.appendChild(createStatusCell(task, row));
    row.appendChild(createStatusSelectCell(task));
    row.appendChild(createQuickCompleteCell(task));
    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    actions.appendChild(createEditButton(task));
    actions.appendChild(createDeleteButton(task));
    actionsCell.appendChild(actions);
    row.appendChild(actionsCell);
    taskList.appendChild(row);
  });

  const hasTasks = tasks.length > 0;
  const hasVisibleTasks = visibleTasks.length > 0;
  taskCount.textContent = hasTasks
    ? `Showing ${visibleTasks.length} of ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`
    : '0 tasks';
  emptyState.textContent = hasTasks
    ? 'No tasks match your search or filters.'
    : 'No tasks yet. Add a task above to get started.';
  emptyState.hidden = hasVisibleTasks;
  taskTableContainer.hidden = !hasVisibleTasks;
}

function compareTaskOrder(left, right) {
  return left.dueDate.localeCompare(right.dueDate)
    || PRIORITIES.indexOf(left.priority) - PRIORITIES.indexOf(right.priority)
    || left.name.localeCompare(right.name);
}

function createPriorityBadgeCell(priority) {
  const cell = document.createElement('td');
  cell.appendChild(createPriorityBadge(priority));
  return cell;
}

function compareUrgency(left, right) {
  const rank = (task) => {
    if (getDisplayStatus(task) === 'Delayed') {
      return 0;
    }
    return isPotentialDelay(task) ? 1 : 2;
  };
  return rank(left) - rank(right)
    || left.dueDate.localeCompare(right.dueDate)
    || left.name.localeCompare(right.name);
}

function createManagerTaskItem(task, includeCompleteButton) {
  const item = document.createElement('li');
  item.className = 'manager-list-item';
  const details = document.createElement('div');
  details.className = 'manager-item-details';

  const title = document.createElement('strong');
  title.textContent = task.name;
  details.appendChild(title);

  const subline = document.createElement('span');
  subline.className = 'manager-item-subline';
  subline.textContent = `${task.project} | ${task.owner} | Due ${task.dueDate}`;
  details.appendChild(subline);
  details.appendChild(createPriorityBadge(task.priority));
  details.appendChild(createStatusBadge(task));
  item.appendChild(details);

  if (includeCompleteButton) {
    const button = createQuickCompleteButton(task);
    if (button) {
      item.appendChild(button);
    }
  }
  return item;
}

function renderNeedsAttention() {
  attentionList.replaceChildren();
  const tasksNeedingAttention = tasks
    .filter((task) => getDisplayStatus(task) === 'Delayed' || isPotentialDelay(task))
    .sort(compareUrgency);

  attentionEmpty.hidden = tasksNeedingAttention.length > 0;
  tasksNeedingAttention.forEach((task) => {
    attentionList.appendChild(createManagerTaskItem(task, true));
  });
}

function updateMyTasksOwners() {
  populateFilter(myTasksOwner, tasks.map((task) => task.owner), 'Select an owner');
}

function renderMyTasks() {
  updateMyTasksOwners();
  myTasksList.replaceChildren();
  const selectedOwner = myTasksOwner.value;

  if (!selectedOwner) {
    myTasksEmpty.textContent = tasks.length
      ? 'Select an owner to see their tasks.'
      : 'Add tasks with an owner to use My Tasks.';
    myTasksEmpty.hidden = false;
    return;
  }

  const ownerTasks = tasks
    .filter((task) => task.owner === selectedOwner)
    .sort(compareUrgency);
  myTasksEmpty.textContent = `No tasks are assigned to ${selectedOwner}.`;
  myTasksEmpty.hidden = ownerTasks.length > 0;
  ownerTasks.forEach((task) => {
    myTasksList.appendChild(createManagerTaskItem(task, true));
  });
}

function addProjectHealthRow(project, projectTasks) {
  const row = document.createElement('tr');
  const completed = projectTasks.filter((task) => getDisplayStatus(task) === 'Completed').length;
  const delayed = projectTasks.filter((task) => getDisplayStatus(task) === 'Delayed').length;
  const inProgress = projectTasks.length - completed - delayed;
  const progress = Math.round((completed / projectTasks.length) * 100);

  addCell(row, project);
  addCell(row, String(projectTasks.length));
  addCell(row, String(completed));
  addCell(row, String(inProgress));
  addCell(row, String(delayed));
  addCell(row, `${progress}%`);

  const actionCell = document.createElement('td');
  const viewButton = document.createElement('button');
  viewButton.type = 'button';
  viewButton.className = 'secondary';
  viewButton.textContent = 'View tasks';
  viewButton.addEventListener('click', () => {
    taskSearch.value = '';
    ownerFilter.value = '';
    statusFilter.value = '';
    projectFilter.value = project;
    renderTasks();
    document.getElementById('dashboard-heading').scrollIntoView({ behavior: 'smooth' });
  });
  actionCell.appendChild(viewButton);
  row.appendChild(actionCell);
  projectHealthList.appendChild(row);
}

function renderProjectHealth() {
  projectHealthList.replaceChildren();
  const projectNames = Array.from(new Set(tasks.map((task) => task.project)))
    .sort((left, right) => left.localeCompare(right));

  projectHealthEmpty.hidden = projectNames.length > 0;
  projectHealthContainer.hidden = projectNames.length === 0;
  projectNames.forEach((project) => {
    const projectTasks = tasks.filter((task) => task.project === project);
    addProjectHealthRow(project, projectTasks);
  });
}

function renderApp() {
  populateProjectOptions();
  renderTasks();
  renderNeedsAttention();
  renderMyTasks();
  renderProjectHealth();
}

function hideUndo() {
  if (undoTimer !== null) {
    window.clearTimeout(undoTimer);
  }
  undoTimer = null;
  undoState = null;
  undoMessage.hidden = true;
}

function showUndo(task, previousStatus) {
  if (undoTimer !== null) {
    window.clearTimeout(undoTimer);
  }
  undoState = { task, previousStatus };
  undoText.textContent = `${task.name} marked complete. Undo is available for five seconds.`;
  undoButton.disabled = false;
  undoMessage.hidden = false;
  undoTimer = window.setTimeout(hideUndo, COMPLETION_UNDO_MS);
}

function completeTaskQuickly(task) {
  if (!storageAvailable || task.status === 'Completed') {
    return;
  }

  const previousStatus = task.status;
  task.status = 'Completed';
  if (!saveTasks()) {
    task.status = previousStatus;
    renderApp();
    return;
  }
  showUndo(task, previousStatus);
  renderApp();
  statusLine.textContent = 'Task marked complete and saved on this computer.';
}

function undoQuickCompletion() {
  if (!undoState || !storageAvailable) {
    return;
  }

  const { task, previousStatus } = undoState;
  task.status = previousStatus;
  if (!saveTasks()) {
    task.status = 'Completed';
    hideUndo();
    renderApp();
    return;
  }
  hideUndo();
  renderApp();
  statusLine.textContent = 'Completion undone and saved on this computer.';
}

function populateOwnerOptions(selectedValue) {
  ownerInput.replaceChildren();

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose an owner';
  ownerInput.appendChild(placeholder);

  Array.from(owners)
    .sort((left, right) => left.localeCompare(right))
    .forEach((owner) => {
      const option = document.createElement('option');
      option.value = owner;
      option.textContent = owner;
      ownerInput.appendChild(option);
    });

  ownerInput.value = owners.includes(selectedValue) ? selectedValue : '';
}

function loadOwners() {
  if (!storageAvailable) {
    return;
  }

  try {
    const savedOwners = window.localStorage.getItem(OWNER_STORAGE_KEY);
    let shouldSave = savedOwners === null;

    if (savedOwners !== null) {
      const parsedOwners = JSON.parse(savedOwners);
      if (!Array.isArray(parsedOwners)
        || !parsedOwners.every((owner) => typeof owner === 'string' && owner.trim().length > 0)) {
        throw new Error('Saved owner data has an unexpected format.');
      }
      parsedOwners.forEach(addUniqueOwner);
      shouldSave = owners.length !== parsedOwners.length;
    }

    const ownerCount = owners.length;
    tasks.forEach((task) => addUniqueOwner(task.owner));
    shouldSave = shouldSave || owners.length !== ownerCount;

    if (shouldSave && !saveOwners()) {
      return;
    }

    populateOwnerOptions(ownerInput.value);
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Saved owners could not be loaded. Editing is paused to protect your data.${detail}`;
    setFormEnabled(false);
  }
}

function saveNewOwner(event) {
  event.preventDefault();
  if (!storageAvailable) {
    return;
  }

  const ownerName = newOwnerInput.value.trim();
  if (!ownerName) {
    newOwnerInput.setCustomValidity('Enter an owner name.');
    newOwnerInput.reportValidity();
    return;
  }
  if (hasOwner(ownerName)) {
    newOwnerInput.setCustomValidity('This owner is already in the list.');
    newOwnerInput.reportValidity();
    return;
  }

  owners.push(ownerName);
  if (!saveOwners()) {
    owners.pop();
    return;
  }

  populateOwnerOptions(ownerName);
  ownerForm.reset();
  ownerForm.hidden = true;
  statusLine.textContent = 'Owner added and saved on this computer.';
}

function cancelOwnerCreation() {
  newOwnerInput.setCustomValidity('');
  ownerForm.reset();
  ownerForm.hidden = true;
}

function setFormEnabled(enabled) {
  taskForm.querySelectorAll('input, select, button').forEach((element) => {
    element.disabled = !enabled;
  });
  projectForm.querySelectorAll('input, button').forEach((element) => {
    element.disabled = !enabled;
  });
  ownerForm.querySelectorAll('input, button').forEach((element) => {
    element.disabled = !enabled;
  });
  taskList.querySelectorAll('select, button').forEach((element) => {
    element.disabled = !enabled;
  });
  attentionList.querySelectorAll('button').forEach((element) => {
    element.disabled = !enabled;
  });
  myTasksList.querySelectorAll('button').forEach((element) => {
    element.disabled = !enabled;
  });
  projectHealthList.querySelectorAll('button').forEach((element) => {
    element.disabled = !enabled;
  });
  undoButton.disabled = !enabled;
}

loadTasks();
loadProjects();
loadOwners();
renderApp();

