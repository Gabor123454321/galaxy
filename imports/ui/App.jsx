import { Counter } from "./Counter.jsx";
import { Header } from "./Header.jsx";
import { Info } from "./Info.jsx";
import { Task } from './Task.jsx';
import { TasksCollection } from "/imports/api/TasksCollection";
import { useTracker, useSubscribe } from "meteor/react-meteor-data";
import { TaskForm } from "./TaskForm.jsx";
import React, { useState, Fragment } from 'react';
import { LoginForm } from "./login/LoginForm.jsx";
import { Meteor } from "meteor/meteor";

export const App = () => {
  const isLoading = useSubscribe("tasks");  
  const [hideCompleted, setHideCompleted] = useState(false);
  const hideCompletedFilter = { isChecked: { $ne: true } };
  const user = useTracker(() => Meteor.user());
  const tasks = useTracker(() => {

      if (!user) {
        return [];
      }

      return TasksCollection.find(hideCompleted ? hideCompletedFilter : {},
      { 
        sort: { createdAt: -1 } 
      }
      ).fetch();
  });

  const pendingTasksCount = useTracker(() =>{
      if (!user) {
        return 0;
      }
      return TasksCollection.find(hideCompletedFilter).count();
    }
  );

  const handleToggleChecked = ({ _id, isChecked }) =>
  Meteor.callAsync("tasks.toggleChecked", { _id, isChecked });

  const deleteTask = ({ _id }) =>
  Meteor.callAsync("tasks.delete", { _id});
  // Every render must call all hooks in the exact same order before any return
  if (isLoading()) {
    return <div>Loading...</div>;
  }
  const pendingTasksTitle = pendingTasksCount ? ` (${pendingTasksCount})` : '';

  const logout = () => Meteor.logout();
 return (
  <div className="app">
    <Header />
      <main className="main">
        { user ? (
            <Fragment>
                <div className="user" onClick={logout}>
                  {user.username} 🚪
                </div>
                <div>
                  <h1>📝️ To Do List
                    {pendingTasksTitle}
                  </h1>

                  <TaskForm />
                  <div className="filter">
                    <button onClick={() => setHideCompleted(!hideCompleted)}>
                      {hideCompleted ? 'Show All' : 'Hide Completed'}
                    </button>
                  </div>

                  <ul className="tasks">
                    { tasks.map(task => <Task key={ task._id } task={ task }
                    onCheckboxClick={handleToggleChecked}
                    deleteTask={deleteTask} />) }
                  </ul>
                </div>
                <Counter />
                <Info />
            </Fragment>
          ) : (
            <LoginForm />)
        }
       </main>
  </div>
  )
};
