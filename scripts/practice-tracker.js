(() => {
  const root = document.querySelector('[data-practice-tracker]');
  if (!root) return;

  const key = 'jade-practice-tracker-v1';
  const priorities = ['High', 'Normal', 'Low'];
  const priorityFor = task => priorities.includes(task?.priority) ? task.priority : 'Normal';
  const seed = [
    ['Book project check-in', 'Coordinator', -1, 2, 'Awaiting reply', 'Normal', 'Follow up with the project lead to confirm one of the proposed meeting times.'],
    ['Prepare meeting agenda', 'Coordinator', 0, 0, 'In progress', 'High', 'Collect agenda items and flag decisions needed.'],
    ['Draft review', 'Project lead', 2, 3, 'Blocked', 'High', 'Assign a reviewer so work can begin.'],
    ['Organize shared documents', 'Coordinator', -2, -1, 'In progress', 'Normal', 'Confirm the latest file versions before sharing the index.'],
    ['Record check-in actions', 'Coordinator', -2, -1, 'Done', 'Low', 'Action owners and dates were recorded in the meeting notes.'],
    ['Send weekly handoff', 'Coordinator', 4, 5, 'Scheduled', 'Normal', 'Summarize open items and request approval before circulation.']
  ];
  const $ = (selector) => root.querySelector(selector);
  const body = $('[data-task-list]');
  const dialog = $('[data-task-dialog]');
  const form = $('[data-task-form]');
  const status = $('[data-tracker-status]');
  const search = $('[data-task-search]');
  const statusFilter = $('[data-task-filter]');
  const sort = $('[data-task-sort]');
  const addTask = $('[data-add-task]');
  const clearFilters = $('[data-clear-filters]');
  const tableToggle = $('[data-table-toggle]');
  const viewButtons = [...root.querySelectorAll('[data-task-view]')];
  let currentView = 'all';
  const dateAt = (offset) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const newSamples = () => seed.map(([title, owner, follow, due, state, priority, next], index) => ({
    id: `sample-${index + 1}`, title, owner, follow: dateAt(follow), due: dateAt(due), state, priority, next
  }));
  let tasks;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    tasks = Array.isArray(saved) && saved.every(item => item && typeof item.id === 'string') ? saved : newSamples();
  } catch { tasks = newSamples(); }

  function save(message = '') {
    try {
      localStorage.setItem(key, JSON.stringify(tasks));
      status.textContent = message;
    } catch {
      status.textContent = `${message} Changes will be lost when you reload. Browser storage is unavailable.`.trim();
    }
  }
  let generatedId = 0;
  const newTaskId = () => crypto.randomUUID?.() || `task-${Date.now()}-${generatedId++}`;
  const savedIds = new Set(tasks.map(task => task.id));
  const seenIds = new Set();
  let repairedIds = false;
  for (const task of tasks) {
    if (!task.id || seenIds.has(task.id)) {
      do { task.id = newTaskId(); } while (savedIds.has(task.id));
      savedIds.add(task.id);
      repairedIds = true;
    }
    seenIds.add(task.id);
  }

  const oldSample = tasks.find(task => task.id === 'sample-3');
  if (oldSample?.title === 'Confirm draft review owner' &&
      oldSample.next === 'Ask the project lead to assign a review owner.') {
    oldSample.title = 'Draft review';
    oldSample.next = 'Assign a reviewer so work can begin.';
    repairedIds = true;
  }
  if (repairedIds) save();
  const cell = (row, text, tag = 'td') => {
    const element = document.createElement(tag);
    element.textContent = text;
    row.append(element);
    return element;
  };
  const formatDate = (value) => {
    if (!value) return '—';
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };
  function summarizeTask(task, today) {
    const active = task.state !== 'Done';
    const followDue = active && Boolean(task.follow) && task.follow <= today;
    const deadlineDue = active && Boolean(task.due) && task.due <= today;
    return {
      task, active, followDue, deadlineDue,
      needsAttention: followDue || deadlineDue || task.state === 'Blocked'
    };
  }
  const views = {
    all: () => true,
    attention: item => item.needsAttention,
    follow: item => item.followDue,
    deadline: item => item.deadlineDue
  };
  const dateKey = date => date || '9999-12-31';
  const byDeadline = (a, b) => dateKey(a.due).localeCompare(dateKey(b.due));
  const sorters = {
    deadline: byDeadline,
    follow: (a, b) => dateKey(a.follow).localeCompare(dateKey(b.follow)) || byDeadline(a, b),
    priority: (a, b) => priorities.indexOf(priorityFor(a)) - priorities.indexOf(priorityFor(b)) || byDeadline(a, b)
  };
  function appendNote(parent, text, className) {
    const note = document.createElement('span');
    note.textContent = text;
    note.className = className;
    parent.append(note);
  }

  function resetFilters() {
    currentView = 'all';
    search.value = '';
    statusFilter.value = 'all';
  }

  function render() {
    const term = search.value.trim().toLowerCase();
    const statusValue = statusFilter.value;
    const today = dateAt(0);
    const items = tasks.map(task => summarizeTask(task, today));
    const matching = items.filter(item => {
      const { task } = item;
      return (statusValue === 'all' || task.state === statusValue) &&
        [task.title, task.owner, task.next, task.state, priorityFor(task)].some(value => String(value ?? '').toLowerCase().includes(term));
    });
    const compare = sorters[sort.value];
    const visible = matching.filter(views[currentView])
      .sort((a, b) => Number(b.active) - Number(a.active) || compare(a.task, b.task));
    for (const button of viewButtons) {
      const view = button.dataset.taskView;
      button.setAttribute('aria-pressed', String(view === currentView));
      button.querySelector('strong').textContent = matching.filter(views[view]).length;
    }
    const rows = document.createDocumentFragment();
    visible.forEach(({ task, followDue, deadlineDue }) => {
      const row = document.createElement('tr');
      const name = cell(row, task.title, 'th'); name.scope = 'row';
      const priority = priorityFor(task);
      appendNote(name, `${priority} priority`, `tracker-task-note tracker-priority--${priority.toLowerCase()}`);
      appendNote(name, task.next, 'tracker-compact-only tracker-compact-next');
      cell(row, task.owner);
      const follow = cell(row, formatDate(task.follow));
      if (followDue) {
        appendNote(follow, task.follow === today ? 'Today' : 'Overdue', 'tracker-task-note tracker-date-alert');
      }
      const due = cell(row, formatDate(task.due));
      if (deadlineDue) {
        appendNote(due, task.due === today ? 'Today' : 'Overdue', 'tracker-task-note tracker-date-alert');
      }
      const state = cell(row, '');
      const badge = document.createElement('span');
      badge.className = `tracker-state tracker-state--${task.state.toLowerCase().replaceAll(' ', '-')}`;
      badge.textContent = task.state;
      state.append(badge);
      cell(row, task.next);
      const actions = cell(row, '');
      const edit = document.createElement('button');
      edit.type = 'button'; edit.textContent = 'Edit'; edit.dataset.edit = task.id;
      edit.setAttribute('aria-label', `Edit ${task.title}`);
      actions.append(edit);
      const compactEdit = edit.cloneNode(true);
      compactEdit.className = 'tracker-compact-only tracker-compact-edit';
      state.append(compactEdit);
      rows.append(row);
    });
    body.replaceChildren(rows);
    $('[data-tracker-count]').textContent = `${visible.length} of ${tasks.length} tasks shown`;
    $('[data-empty]').hidden = visible.length !== 0;
    clearFilters.hidden = currentView === 'all' && !term && statusValue === 'all';
  }
  function open(task) {
    form.reset();
    form.elements.follow.setCustomValidity('');
    form.elements.id.value = task?.id || '';
    for (const name of ['title', 'owner', 'follow', 'due', 'state', 'next']) {
      form.elements[name].value = task?.[name] || (name === 'state' ? 'Scheduled' : '');
    }
    form.elements.priority.value = priorityFor(task);
    $('[data-dialog-title]').textContent = task ? 'Edit task' : 'Add task';
    $('[data-delete-task]').hidden = !task;
    dialog.showModal();
    form.elements.title.focus();
  }
  addTask.addEventListener('click', () => open());
  tableToggle.addEventListener('click', () => {
    const fullTable = root.toggleAttribute('data-full-table');
    tableToggle.textContent = fullTable ? 'Show compact table' : 'Show full table';
    $('#tracker-table-region').scrollLeft = 0;
  });
  body.addEventListener('click', event => {
    const button = event.target.closest('[data-edit]');
    if (button) open(tasks.find(task => task.id === button.dataset.edit));
  });
  $('[data-cancel-task]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.follow > data.due) {
      form.elements.follow.setCustomValidity('Follow-up must be on or before the deadline.');
      form.elements.follow.reportValidity();
      return;
    }
    const task = { ...data, id: data.id || newTaskId() };
    const index = tasks.findIndex(item => item.id === task.id);
    if (index < 0) tasks.push(task); else tasks[index] = task;
    dialog.close();
    render();
    const edit = [...body.querySelectorAll('[data-edit]')].find(button => (
      button.dataset.edit === task.id && button.getClientRects().length > 0
    ));
    const message = index < 0 ? 'Task added.' : 'Task updated.';
    save(edit ? message : `${message} It is hidden by the current filters.`);
    if (index >= 0) (edit || addTask).focus({ preventScroll: true });
  });
  for (const name of ['follow', 'due']) {
    form.elements[name].addEventListener('input', () => form.elements.follow.setCustomValidity(''));
  }
  $('[data-delete-task]').addEventListener('click', () => {
    const task = tasks.find(item => item.id === form.elements.id.value);
    if (!task || !confirm(`Delete “${task.title}”?`)) return;
    tasks = tasks.filter(item => item.id !== task.id);
    save('Task deleted.'); dialog.close(); render();
    addTask.focus({ preventScroll: true });
  });
  for (const button of viewButtons) {
    button.addEventListener('click', () => {
      currentView = button.dataset.taskView;
      render();
    });
  }
  for (const control of [search, statusFilter, sort]) {
    control.addEventListener('input', render);
  }
  clearFilters.addEventListener('click', () => {
    resetFilters();
    render();
    search.focus();
  });
  $('[data-reset-sample]').addEventListener('click', () => {
    if (!confirm('Replace all current tasks with the six practice tasks?')) return;
    tasks = newSamples(); resetFilters(); save('Practice tasks restored.'); render();
  });
  render();
})();
