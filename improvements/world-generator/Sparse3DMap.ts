// Partial MIT derivative: string coordinates avoid the upstream 20-bit packed-key wrap.
// Internal storage and enumeration order differ from upstream; see README.
interface Sparse3DMapEntry<T> { x: number; y: number; z: number; val: T }

export class Sparse3DMap<T> {
  private storage = new Map<string, Sparse3DMapEntry<T>>()
  private version = 0

  private key(x: number, y: number, z: number): string {
    if (![x,y,z].every(Number.isSafeInteger)) throw new RangeError('Coordinates must be safe integers')
    return `${x},${y},${z}`
  }

  set(x: number, y: number, z: number, value: T): T | undefined {
    const key = this.key(x,y,z)
    const old = this.storage.get(key)
    this.storage.set(key, {x,y,z,val:value})
    this.version++
    return old?.val
  }

  get(x: number, y: number, z: number): T | undefined {
    return this.storage.get(this.key(x,y,z))?.val
  }

  remove(x: number, y: number, z: number): void {
    const key = this.key(x,y,z)
    this.storage.delete(key)
    this.version++
  }

  removeBy(predicate: (x:number,y:number,z:number,value:T) => boolean): void {
    for (const {x,y,z,val} of this.iterate(true)) if (predicate(x,y,z,val)) this.remove(x,y,z)
  }

  *iterate(allowMutation = false): Generator<Sparse3DMapEntry<T>> {
    const version = this.version
    for (const entry of this.storage.values()) {
      // Return a copy so consumers cannot silently corrupt a stored coordinate.
      yield {...entry}
      if (!allowMutation && version !== this.version) throw new Error('Sparse3DMap has been mutated during iteration')
    }
  }

  entries(): Sparse3DMapEntry<T>[] { return Array.from(this.iterate(true)) }
  [Symbol.iterator](): Generator<Sparse3DMapEntry<T>> { return this.iterate(false) }
  getNumItems(): number { return this.storage.size }
  getNumItemsVerySlowly(): number { let n=0; for (const _ of this.storage) n++; return n }
}
