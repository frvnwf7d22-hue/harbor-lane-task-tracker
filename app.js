const STORAGE_KEY = 'harbor-lane-tasks';
const PROJECT_STORAGE_KEY = 'harbor-lane-projects';
const MANUAL_STATUSES = ['In Progress', 'Completed'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const POTENTIAL_DELAY_DAYS = 2;
const COMPLETION_UNDO_MS = 5000;
const EVENT_TEMPLATES = {
  'standard-event': [
    'Confirm venue setup',
    'Prepare attendee materials',
    'Check audio and presentation equipment',
    'Coordinate event-day schedule',
    'Collect post-event feedback'
  ]
};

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
const templateSelect = document.getElementById('event-template');
const loadTemplateButton = document.getElementById('load-template');
const templateDraftForm = document.getElementById('template-drafts-form');
const templateDraftList = document.getElementById('template-drafts-list');
const cancelTemplateButton = document.getElementById('cancel-template');
const undoMessage = document.getElementById('undo-message');
const undoText = document.getElementById('undo-text');
const undoButton = document.getElementById('undo-completion');
const tasks = [];
const projects = [];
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
addProjectToggleButton.addEventListener('click', () => {
  projectForm.hidden = false;
  newProjectInput.focus();
});
cancelProjectButton.addEventListener('click', cancelProjectCreation);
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
loadTemplateButton.addEventListener('click', loadTemplateDrafts);
cancelTemplateButton.addEventListener('click', clearTemplateDrafts);
templateDraftForm.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
    event.target.setCustomValidity('');
  }
});
templateDraftForm.addEventListener('submit', saveTemplateDrafts);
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

    if (migratedPriority && saveTasks()) {
      statusLine.textContent = 'Existing tasks were kept and assigned Medium priority.';
    }
  } catch (error) {
    storageAvailable = false;
    const detail = error instanceof Error ? ` ${error.message}` : '';
    statusLine.textContent = `Saved tasks could not be loaded. Editing is paused to protect your data.${detail}`;
    setFormEnabled(false);
  }
}

function getProjectKey(name) {
  return name.trim().toLocaleLowerCase();
}

function hasProject(name) {
  const key = getProjectKey(name);
  return projects.some((project) => getProjectKey(project) === key);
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

function setFormEnabled(enabled) {
  taskForm.querySelectorAll('input, select, button').forEach((element) => {
    element.disabled = !enabled;
  });
  projectForm.querySelectorAll('input, button').forEach((element) => {
    element.disabled = !enabled;
  });
  templateDraftForm.querySelectorAll('input, select, button').forEach((element) => {
    element.disabled = !enabled;
  });
  addProjectToggleButton.disabled = !enabled;
  templateSelect.disabled = !enabled;
  loadTemplateButton.disabled = !enabled;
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

  const statusSelect = document.createElement('select');
  statusSelect.className = 'task-status-select';
  statusSelect.setAttribute('aria-label', `Update status for ${task.name}`);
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
  statusCell.appendChild(statusSelect);

  const quickCompleteButton = createQuickCompleteButton(task);
  if (quickCompleteButton) {
    statusCell.appendChild(quickCompleteButton);
  }
  if (displayedStatus === 'Completed') {
    row.classList.add('completed-row');
  } else if (displayedStatus === 'Delayed') {
    row.classList.add('delayed-row');
  }

  cell.appendChild(statusCell);
  return cell;
}

function renderTasks() {
  updateFilters();
  updateSummary();
  taskList.replaceChildren();

  const visibleTasks = getVisibleTasks();
  visibleTasks.forEach((task) => {
    const row = document.createElement('tr');
    addCell(row, task.name);
    addCell(row, task.project);
    addCell(row, task.owner);
    addCell(row, task.dueDate);
    row.appendChild(createPriorityBadgeCell(task.priority));
    row.appendChild(createStatusCell(task, row));
    const actionsCell = document.createElement('td');
    actionsCell.appendChild(createEditButton(task));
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

function createDraftField(row, index, fieldName, labelText, inputType, value) {
  const label = document.createElement('label');
  const inputId = `template-${fieldName}-${index}`;
  label.setAttribute('for', inputId);
  label.textContent = labelText;

  const input = document.createElement('input');
  input.id = inputId;
  input.name = fieldName;
  input.type = inputType;
  input.required = true;
  input.value = value;
  label.appendChild(input);
  row.appendChild(label);
}

function createTemplateDraft(taskName, index) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'template-draft';
  const legend = document.createElement('legend');
  legend.textContent = `Draft task ${index + 1}`;
  fieldset.appendChild(legend);

  const fields = document.createElement('div');
  fields.className = 'grid';
  createDraftField(fields, index, 'task-name', 'Task name', 'text', taskName);
  createProjectDraftField(fields, index);
  createDraftField(fields, index, 'owner', 'Owner', 'text', '');
  createDraftField(fields, index, 'due-date', 'Due date', 'date', '');
  createPriorityDraftField(fields, index);
  fieldset.appendChild(fields);
  return fieldset;
}

function createProjectDraftField(row, index) {
  const label = document.createElement('label');
  const inputId = `template-project-${index}`;
  label.setAttribute('for', inputId);
  label.textContent = 'Project';

  const select = document.createElement('select');
  select.id = inputId;
  select.name = 'project';
  select.required = true;
  populateProjectSelect(select, '');
  label.appendChild(select);
  row.appendChild(label);
}

function createPriorityDraftField(row, index) {
  const label = document.createElement('label');
  const inputId = `template-priority-${index}`;
  label.setAttribute('for', inputId);
  label.textContent = 'Priority';

  const select = document.createElement('select');
  select.id = inputId;
  select.name = 'priority';
  select.required = true;
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose priority';
  select.appendChild(placeholder);
  PRIORITIES.forEach((priority) => {
    const option = document.createElement('option');
    option.value = priority;
    option.textContent = priority;
    select.appendChild(option);
  });
  label.appendChild(select);
  row.appendChild(label);
}

function loadTemplateDrafts() {
  if (!storageAvailable) {
    return;
  }

  const templateTasks = EVENT_TEMPLATES[templateSelect.value];
  if (!templateTasks) {
    statusLine.textContent = 'Choose an available event checklist.';
    return;
  }

  templateDraftList.replaceChildren();
  templateTasks.forEach((taskName, index) => {
    templateDraftList.appendChild(createTemplateDraft(taskName, index));
  });
  templateDraftForm.hidden = false;
}

function clearTemplateDrafts() {
  templateDraftList.replaceChildren();
  templateDraftForm.hidden = true;
}

function saveTemplateDrafts(event) {
  event.preventDefault();
  if (!storageAvailable) {
    return;
  }

  const draftInputs = Array.from(templateDraftForm.querySelectorAll('input, select'));
  const emptyInput = draftInputs.find((input) => !input.value.trim());
  if (emptyInput) {
    emptyInput.setCustomValidity('Please fill out this field.');
    emptyInput.reportValidity();
    return;
  }

  const draftRows = Array.from(templateDraftList.querySelectorAll('.template-draft'));
  const draftTasks = draftRows.map((row) => ({
    name: row.querySelector('input[name="task-name"]').value.trim(),
    project: row.querySelector('select[name="project"]').value,
    owner: row.querySelector('input[name="owner"]').value.trim(),
    dueDate: row.querySelector('input[name="due-date"]').value,
    priority: row.querySelector('select[name="priority"]').value,
    status: 'In Progress'
  }));
  const originalCount = tasks.length;
  tasks.push(...draftTasks);

  if (!saveTasks()) {
    tasks.splice(originalCount, draftTasks.length);
    return;
  }

  clearTemplateDrafts();
  renderApp();
  statusLine.textContent = `${draftTasks.length} tasks added from the event checklist.`;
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

function setFormEnabled(enabled) {
  taskForm.querySelectorAll('input, button').forEach((element) => {
    element.disabled = !enabled;
  });
  templateDraftForm.querySelectorAll('input, button').forEach((element) => {
    element.disabled = !enabled;
  });
  loadTemplateButton.disabled = !enabled;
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
renderApp();
