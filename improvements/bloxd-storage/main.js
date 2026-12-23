/*
Basic physical limits,
DO NOT CHANGE THESE CONSTANTS after the code has gone into production,
ESPECIALLY DON'T CHANGE THE MAXIMUM X/Z EXPANSION, as changing it changes the hash value
changing the max Y expansion wouldn't immediately break anything, but decreasing it will
worsen collision resistance and increasing it will worsen performance
*/
const BASE_STORAGE_LOCATION = [-3e5,-3e5,-3e5];
const MAXIMUM_X_DIRECTION_EXPANSION = 65536;
const MAXIMUM_Y_DIRECTION_EXPANSION = 32;
const MAXIMUM_Z_DIRECTION_EXPANSION = 65536;

//game mechanical limits. You shouldn't change these values under any circumstances (unless bloxd.io updates its chest slot count)
const MAX_SLOT_COUNT = 36-1; //need 1 slot for key storage
const MAX_DESCRIPTION_LENGTH = 1976; //argument length limit for api.setStandardChestItemSlot

//restricts how many lookups the database can perform before throwing all operations to the next tick
//will be multiplied by the current number of players online
//should be higher than MAXIMUM_Y_DIRECTION_EXPANSION, but also as low as possible
const DATABASE_LOOKUP_PER_TICK_LIMIT = MAXIMUM_Y_DIRECTION_EXPANSION;

//item used for storage, preferably not stackable
const STORAGE_ITEM = "Stick"

//interruption-safe linked list with function APIs
class LinkedList {
    //whether this node should have been deleted
    //has to be modifiable by an external measure without function calls
    is_node_deleted=false;
    //whether this is the first node
    isFirst
    //last/next node
    last;next;
    //value stored
    val;
    InsertAfter(val) {
        let nextNode = new LinkedList(false);
        nextNode.val = val;
        nextNode.next = this.next;
        nextNode.last = this;
        this.next.last = nextNode;
        this.next = nextNode;
    }
    InsertBefore(val) {
        let lastName = new LinkedList(false);
        lastName.val = val;
        lastName.last = this.last;
        lastName.next = this;
        this.last.next = lastName;
        this.last = lastName;
    }
    Delete() {
        this.is_node_deleted=true;
        this.last.next=this.next;
        this.next.last=this.last;
    }
    Next() {
        let nextNode = this.next;
        if(!nextNode)return undefined;
        if(nextNode.is_node_deleted) {
            nextNode.Delete();
            return nextNode.Next();
        }
        if(nextNode.isFirst)return undefined;
        return nextNode;
    }
    Last() {
        let lastNode = this.last;
        if(!lastNode)return undefined;
        if(lastNode.is_node_deleted) {
            lastNode.Delete();
            return lastNode.Last();
        }
        return lastNode;
    }
    constructor(IsFirst=true) {
        if(IsFirst) {
            this.isFirst=true;
            this.last=this;
            this.next=this;
        }
    }
}


//linked list for pending read/write operations
//assuming racing conditions don't exist... use a lock if ur use case depends on it
/*
the IO operation objects should have the following structure:
{
    key:string
    slot:number
    newValue:string|undefined, new value for write operation
    operation:number, READ_OPERATION or WRITE_OPERATION
    callback:function
}
*/
let IO_operation_list=new LinkedList();
const READ_OPERATION = -1;
const WRITE_OPERATION = -2;

function vector_add(v1,v2) {
	return [
		v1[0]+v2[0],
		v1[1]+v2[1],
		v1[2]+v2[2],
	]
}

// Process requests in arrival order. A scan cursor is retained across ticks;
// exhausting this tick's budget is not evidence that the bucket is full.
let hash_table_tick=()=>{
    let iteration_count = 0;
    let iteration_limit = DATABASE_LOOKUP_PER_TICK_LIMIT;
    while (iteration_count < iteration_limit) {
        let node = IO_operation_list.Next();
        if (!node) return;
        let request = node.val;
        let {key,slot,newValue,callback,operation} = request;
        let raw_hash = FastHash(key);
        let hashed_key_x = raw_hash%MAXIMUM_X_DIRECTION_EXPANSION;
        let hashed_key_z = Math.floor(raw_hash/MAXIMUM_X_DIRECTION_EXPANSION)%MAXIMUM_Z_DIRECTION_EXPANSION;
        let i = request.cursor || 0;
        if (i >= MAXIMUM_Y_DIRECTION_EXPANSION) {
            node.Delete();
            safeCall(callback,undefined,operation===READ_OPERATION ? null : new Error("out of space for hash collision"));
            continue;
        }
        let position = vector_add(BASE_STORAGE_LOCATION,[hashed_key_x,i,hashed_key_z]);
        let raw_data;
        try {
            raw_data = api.getStandardChestItems(position);
            iteration_count++;
        } catch {
            // Preserve the upstream chunk-loading retry behavior. An unloaded
            // chunk and another chest-read error cannot be distinguished here.
            try { api.getBlock(position); } catch (e) {}
            return;
        }
        try {
            let chest_key = raw_data[0]?.attributes?.customDescription;
            if (chest_key!==key && chest_key!==undefined) {
                request.cursor=i+1;
                continue;
            }
            let real_slot=slot+1;
            // Defer before making any writes if this tick cannot cover them.
            let cost=operation===WRITE_OPERATION ? (chest_key===undefined ? 3 : 1) : 0;
            if (iteration_count+cost>iteration_limit) return;
            if (chest_key===undefined && operation===WRITE_OPERATION) {
                api.setBlock(position,"Chest");
                api.setStandardChestItemSlot(position,0,STORAGE_ITEM,null,undefined,{customDescription:key});
                iteration_count+=2;
            }
            if (operation===WRITE_OPERATION) {
                api.setStandardChestItemSlot(position,real_slot,STORAGE_ITEM,null,undefined,{customDescription:newValue});
                iteration_count++;
            }
            let previous=raw_data[real_slot]?.attributes?.customDescription;
            node.Delete();
            safeCall(callback,previous,null);
        } catch (err) {
            node.Delete();
            safeCall(callback,undefined,new Error("unexpected failure: "+err));
        }
    }
}

/*
Fast JS Hash function from stack overflow https://stackoverflow.com/a/7616484
*/
function FastHash(string) {
    let hash = 0;
    for (const char of string) {
        hash = (hash << 5) - hash + char.charCodeAt(0);
        hash |= 0; // Constrain to 32bit integer
    }
    return hash;
}

function safeCall(func,...param) {
    try{
    if(typeof func==="function")(0,func)(...param);
    }catch{}
}

globalThis.BloxdStorage = {
    Get:function(key,callback,slot=0) {
        key=key+"";
        if(!Number.isInteger(slot) || slot<0 || slot>=MAX_SLOT_COUNT) {
            safeCall(callback,undefined,new Error("invalid slot number"));
            return ;
        }
        IO_operation_list.InsertBefore({key,slot,callback,operation:READ_OPERATION});
    },
    Set:function(key,value,callback,slot=0) {
        key=key+"";
        value=value+"";
        if(value.length>MAX_DESCRIPTION_LENGTH) {
            safeCall(callback,undefined,new Error("value string too long"));
            return;
        }
        if(key.length>MAX_DESCRIPTION_LENGTH) {
            safeCall(callback,undefined,new Error("key string too long"));
            return;
        }
        if(!Number.isInteger(slot) || slot<0 || slot>=MAX_SLOT_COUNT) {
            safeCall(callback,undefined,new Error("invalid slot number"));
            return ;
        }
        IO_operation_list.InsertBefore({key,slot,callback,newValue:value, operation:WRITE_OPERATION});
    }
}
Object.freeze(BloxdStorage);

/*
In production, you will likely want the tick function to do more than one thing,
so just call the hash_table_tick callback at the start
function tick() {
    hash_table_tick()
    //your code here
}
*/
tick=hash_table_tick;
