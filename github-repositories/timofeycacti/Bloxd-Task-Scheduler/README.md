# Bloxd-Task-Scheduler
This is a task queuer for bloxd.io. I will try to make it readable and easy to use. Stay tuned.

## Current abilities:
### Methods
The object, that this script is adding is csch.

 - .schedule(function) - schedules the function you entered
 - .scheduleLoop(times,function) - schedules your function repeatedly with an argument. E.g.: csch.scheduleTask(3,(index)=>{api.log("Current number "+index)}) will log:
   Current number 0
   Current number 1
   Current number 2
- .millis - you do not have to use it, shows the current time in ticks
- .pause - Sets the pause between each queue call

- Schedules - global variable, contains all scheduled tasks.
