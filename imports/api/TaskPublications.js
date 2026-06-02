import { Meteor } from "meteor/meteor";
import { TasksCollection } from "./TasksCollection";

// Arrow functions don't get their own this; they capture this from the surrounding scope.
Meteor.publish("tasks", function() {
  const userId = this.userId;
    if (!userId) {
    return this.ready();
  }
  return TasksCollection.find({ userId });
});