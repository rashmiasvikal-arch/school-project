
import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [editTaskId, setEditTaskId] = useState(null);

  const fetchTasks = () => {
    fetch('http://localhost:5000/api/tasks')
      .then(response => response.json())
      .then(data => setTasks(data))
      .catch(error => console.error(error));
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();

    const newTask = {
      title,
      description,
      dueDate,
      priority,
      status: 'Pending'
    };

    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });

      if (!response.ok) throw new Error('Failed to add task');

      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('Medium');
      fetchTasks();
      alert('Task added successfully!');
    } catch (error) {
      console.error(error);
      alert('Unable to add task');
    }
  };

  const updateTaskStatus = async (task) => {
    const updatedTask = {
      ...task,
      status: task.status === 'Pending' ? 'Completed' : 'Pending'
    };

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${task._id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedTask)
        }
      );

      if (!response.ok) throw new Error('Failed to update task');

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert('Unable to update task');
    }
  };

const deleteTask = async (taskId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this task?'
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(
      `http://localhost:5000/api/tasks/${taskId}`,
      {
        method: 'DELETE'
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete task');
    }

    fetchTasks();
    alert('Task deleted successfully!');
  } catch (error) {
    console.error(error);
    alert('Unable to delete task');
  }
};

const editTask = (task) => {
  setEditTaskId(task._id);
  setTitle(task.title);
  setDescription(task.description || '');
  setDueDate(task.dueDate.slice(0, 10));
  setPriority(task.priority);
};

const updateTask = async (e) => {
  e.preventDefault();

  const updatedTask = {
    title,
    description,
    dueDate,
    priority
  };

  try {
    const response = await fetch(
      `http://localhost:5000/api/tasks/${editTaskId}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask)
      }
    );

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    setEditTaskId(null);
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('Medium');

    fetchTasks();
    alert('Task updated successfully!');
  } catch (error) {
    console.error(error);
    alert('Unable to update task');
  }
};

  return (
    <div className="app">
      <h1>Student Task Manager</h1>
      <p>Manage your assignments and daily tasks</p>

      <div className="dashboard">
        <div className="card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="card">
          <h3>Pending Tasks</h3>
          <h2>{tasks.filter(task => task.status === 'Pending').length}</h2>
        </div>

        <div className="card">
          <h3>Completed Tasks</h3>
          <h2>{tasks.filter(task => task.status === 'Completed').length}</h2>
        </div>
      </div>

       <h2>{editTaskId ? 'Edit Task' : 'Add New Task'}</h2>

      <form onSubmit={editTaskId ? updateTask : addTask}>
        <input
          type="text"
          placeholder="Task Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Task Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <label>Due Date</label>
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          required
        />

        <label>Priority</label>
        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

         <button type="submit">
  {editTaskId ? 'Update Task' : 'Add Task'}
</button>
      </form>

      <h2>My Tasks</h2>

      {tasks.length === 0 ? (
        <p>No tasks available. Add your first task!</p>
      ) : (
        tasks.map(task => (
          <div className="task-item" key={task._id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>Due Date: {task.dueDate?.slice(0, 10)}</p>
            <p>Priority: {task.priority}</p>
            <p>Status: {task.status}</p>
<button onClick={() => editTask(task)}>
  Edit
</button>
            <button onClick={() => updateTaskStatus(task)}>
              {task.status === 'Pending'
                ? 'Mark as Completed'
                : 'Mark as Pending'}
            </button>
            <button
  onClick={() => deleteTask(task._id)}
  style={{ backgroundColor: 'red', marginLeft: '10px' }}
>
  Delete
</button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
