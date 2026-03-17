#!/usr/bin/env node

import type { promises } from 'node:dns';
import fs from 'node:fs/promises';

//process.argv has path to node in 0, path of the file in 1, and the extra string is in 2.
const instruction:string[]  = process.argv;
console.log(instruction);
const action:string = instruction[2];
// instructions[3] will be "task or tasks ,we wont use it"
enum status{
    Todo = "todo",
    InProgress = "inprogress",
    Completed = "completed"
}


const STATUS:string = process.argv[4];

interface task{
id:number,
description:string,
status: status, //user defined enum
createdAt: Date,
updatedAt: Date
};

async function main()
{
    switch(action)
{
    case "add": {
    
        var  task_arr  = await LoadTasks();
        const Task: task = {
            id: task_arr.length == 0 ?1:task_arr[task_arr.length-1].id  +1,
            
            description: instruction[3],

            status: instruction[4] as status,

            createdAt: new Date(),

            updatedAt:  new Date()
        }

        task_arr.push(Task);
        await SaveTasks(task_arr);

        break;
    }
    case "show": {
        
        const task_arr = await LoadTasks();
        
        for(let i=0;i<task_arr.length;i++)
        {
            console.log("task-id: "+ task_arr[i].id);
            console.log("description: "+ task_arr[i].description);
            console.log("status: "+ task_arr[i].status);
            console.log("created at: "+ task_arr[i].createdAt);
            console.log("updated at: "+ task_arr[i].updatedAt);
            console.log("--------------------------------------------")
        }

        break;
    }

    case "delete": {
        
        var task_arr = await LoadTasks();
        
        const d_id = parseInt(instruction[3]);

        var task_arr = task_arr.filter((task)=>task.id!=d_id);
        
        await SaveTasks(task_arr);
        break;
    }
    case "edit": {
        
        var task_arr = await LoadTasks();

       const e_id = parseInt(instruction[3]);
       
       const new_description = instruction[4] , new_progress = instruction[5];

       for(let i =0;i<task_arr.length;i++)
       {
            if(task_arr[i].id == e_id)
            {
                task_arr[i].description = new_description;
                task_arr[i].status = new_progress as status;
                task_arr[i].updatedAt = new Date();
                break;
            }
       }

       await SaveTasks(task_arr);
       break;
    }
}

}

main();
async function LoadTasks(): Promise<task[]>
{
    try
    {
        const data = await fs.readFile('Task_Data.json','utf8');
        const tasks = JSON.parse(data);
        return tasks;
    }
    catch(err: any)
    {
        if(err.code === "ENOENT")
        {
            return [];
        }
        else
        {
            throw err;
        }
            
    }
   
}

async function SaveTasks(tasks:task[]){

    try
    {
        const data = JSON.stringify(tasks,null,2);
        await fs.writeFile('Task_Data.json',data,'utf8');
    }
    catch(err)
    {
        throw err;
    }
}