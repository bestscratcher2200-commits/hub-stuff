// Experimental incompatible implementation, derived from Bloxd-InfiniteMemory.
// Raw binary cells are stored as strings so NaN payloads are preserved.
IM = new class {
  constructor() {
    this.CELL_SIZE=64;
    this.MAX_CELLS=2**28; // address space, not guaranteed storage capacity
    this.MAX_LIVE_CELLS=16384;
    this.MAX_BITS_PER_OP=1048576;
    this.mem=new Map();
  }
  address(addr) {
    let n=addr;
    if (typeof n==='string') {
      if (!/^[01]{1,28}$/.test(n)) throw RangeError('invalid binary cell address');
      n=parseInt(n,2);
    }
    if (!Number.isSafeInteger(n) || n<0 || n>=this.MAX_CELLS) throw RangeError('invalid cell address');
    return n;
  }
  decode(addr) {
    const n=this.address(addr);
    return [Math.floor(n/(8192*16384)),Math.floor(n/16384)%8192,n%16384];
  }
  numToBin(value) {
    if (typeof value==='string') {
      if (!/^[01]+$/.test(value)) throw TypeError('expected binary string');
      return value.padStart(64,'0');
    }
    if (typeof value!=='number') throw TypeError('expected number or binary string');
    const b=new ArrayBuffer(8), d=new DataView(b); d.setFloat64(0,value,false);
    let out='';for(let i=0;i<8;i++)out+=d.getUint8(i).toString(2).padStart(8,'0');return out;
  }
  binToNum(value) {
    if (typeof value==='number') return value;
    if (typeof value!=='string' || !/^[01]{1,64}$/.test(value)) throw TypeError('expected up to 64 bits');
    const s=value.padStart(64,'0'),b=new ArrayBuffer(8),d=new DataView(b);
    for(let i=0;i<8;i++)d.setUint8(i,parseInt(s.slice(i*8,i*8+8),2));return d.getFloat64(0,false);
  }
  read(addr) {return this.mem.get(this.address(addr)) || '0'.repeat(64);}
  write(addr,value) {
    const n=this.address(addr), bits=this.numToBin(value);
    if(bits.length!==64) throw RangeError('cell values must fit 64 bits');
    if(bits==='0'.repeat(64))this.mem.delete(n);
    else {if(!this.mem.has(n) && this.mem.size>=this.MAX_LIVE_CELLS)throw RangeError('cell limit reached');this.mem.set(n,bits);}
    return addr;
  }
  checkRange(addr,count) {
    if (!Number.isSafeInteger(addr) || addr<0 || !Number.isSafeInteger(count) || count<0 || count>this.MAX_BITS_PER_OP || addr+count>this.MAX_CELLS*64)
      throw RangeError('invalid bit range');
  }
  bitRead(addr,count) {
    this.checkRange(addr,count);let out='';
    while(count>0){const cell=Math.floor(addr/64),offset=addr%64,n=Math.min(64-offset,count);
      out+=this.read(cell).slice(offset,offset+n);addr+=n;count-=n;}
    return out;
  }
  bitWrite(addr,count,value) {
    this.checkRange(addr,count);if(count===0)return;
    const bits=this.numToBin(value).padStart(count,'0').slice(-count), changes=[];
    let used=0;
    while(used<count){const cell=Math.floor(addr/64),offset=addr%64,n=Math.min(64-offset,count-used);
      const old=this.read(cell),fresh=old.slice(0,offset)+bits.slice(used,used+n)+old.slice(offset+n);
      changes.push([cell,fresh]);used+=n;addr+=n;}
    let size=this.mem.size,zero='0'.repeat(64);
    for(const [cell,b] of changes){if(this.mem.has(cell)&&b===zero)size--;else if(!this.mem.has(cell)&&b!==zero)size++;}
    if(size>this.MAX_LIVE_CELLS)throw RangeError('cell limit reached');
    for(const [cell,b] of changes){if(b===zero)this.mem.delete(cell);else this.mem.set(cell,b);}
  }
}
