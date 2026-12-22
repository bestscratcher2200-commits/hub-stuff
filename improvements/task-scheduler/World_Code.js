
globalThis.Schedules=[]

csch={
schedule(task){
Schedules.push([0,task])
}, 
scheduleLoop(times,task){
for (let i = 0; i<times;i++){
Schedules.push([1,task,i])
}
},
millis:0,
pause:30
}

function tick(){
if (!(++csch.millis%csch.pause == 0)) return
if (Schedules.length!=0){
curTask=Schedules.shift()
switch(curTask[0]){
case 0:
curTask[1]()
break
case 1:
curTask[1](curTask[2])
}
}
}


csch.scheduleLoop(5,(index)=>{api.log(index)})


//Enjoy!
