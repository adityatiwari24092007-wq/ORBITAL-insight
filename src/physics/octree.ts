import { Vec3, OrbitalObject } from './types';

export class OctreeNode {
  bounds: { min: Vec3; max: Vec3 };
  objects: OrbitalObject[];
  children: OctreeNode[] | null;
  maxObjects: number;
  maxDepth: number;
  depth: number;

  constructor(bounds: { min: Vec3; max: Vec3 }, depth: number = 0, maxObjects: number = 10, maxDepth: number = 8) {
    this.bounds = bounds;
    this.objects = [];
    this.children = null;
    this.maxObjects = maxObjects;
    this.maxDepth = maxDepth;
    this.depth = depth;
  }

  insert(obj: OrbitalObject): boolean {
    if (!this.contains(obj.state.position)) {
      return false;
    }

    if (this.children === null) {
      if (this.objects.length < this.maxObjects || this.depth >= this.maxDepth) {
        this.objects.push(obj);
        return true;
      }
      this.subdivide();
    }

    for (const child of this.children!) {
      if (child.insert(obj)) {
        return true;
      }
    }

    return false;
  }

  subdivide() {
    const { min, max } = this.bounds;
    const mid = {
      x: (min.x + max.x) / 2,
      y: (min.y + max.y) / 2,
      z: (min.z + max.z) / 2,
    };

    this.children = [
      new OctreeNode({ min: { x: min.x, y: min.y, z: min.z }, max: { x: mid.x, y: mid.y, z: mid.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: mid.x, y: min.y, z: min.z }, max: { x: max.x, y: mid.y, z: mid.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: min.x, y: mid.y, z: min.z }, max: { x: mid.x, y: max.y, z: mid.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: mid.x, y: mid.y, z: min.z }, max: { x: max.x, y: max.y, z: mid.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: min.x, y: min.y, z: mid.z }, max: { x: mid.x, y: mid.y, z: max.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: mid.x, y: min.y, z: mid.z }, max: { x: max.x, y: mid.y, z: max.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: min.x, y: mid.y, z: mid.z }, max: { x: mid.x, y: max.y, z: max.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
      new OctreeNode({ min: { x: mid.x, y: mid.y, z: mid.z }, max: { x: max.x, y: max.y, z: max.z } }, this.depth + 1, this.maxObjects, this.maxDepth),
    ];

    for (const obj of this.objects) {
      for (const child of this.children) {
        if (child.insert(obj)) {
          break;
        }
      }
    }
    this.objects = [];
  }

  contains(p: Vec3): boolean {
    return (
      p.x >= this.bounds.min.x && p.x <= this.bounds.max.x &&
      p.y >= this.bounds.min.y && p.y <= this.bounds.max.y &&
      p.z >= this.bounds.min.z && p.z <= this.bounds.max.z
    );
  }

  intersectsSphere(center: Vec3, radius: number): boolean {
    const x = Math.max(this.bounds.min.x, Math.min(center.x, this.bounds.max.x));
    const y = Math.max(this.bounds.min.y, Math.min(center.y, this.bounds.max.y));
    const z = Math.max(this.bounds.min.z, Math.min(center.z, this.bounds.max.z));

    const dx = x - center.x;
    const dy = y - center.y;
    const dz = z - center.z;

    return (dx * dx + dy * dy + dz * dz) <= (radius * radius);
  }

  queryRange(center: Vec3, radius: number, found: OrbitalObject[] = []): OrbitalObject[] {
    if (!this.intersectsSphere(center, radius)) {
      return found;
    }

    for (const obj of this.objects) {
      const dx = obj.state.position.x - center.x;
      const dy = obj.state.position.y - center.y;
      const dz = obj.state.position.z - center.z;
      if ((dx * dx + dy * dy + dz * dz) <= (radius * radius)) {
        found.push(obj);
      }
    }

    if (this.children !== null) {
      for (const child of this.children) {
        child.queryRange(center, radius, found);
      }
    }

    return found;
  }
}
