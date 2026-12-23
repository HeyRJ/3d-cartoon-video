import {T} from './kit.js';
export function mergeGeometries(list){let n=0;for(const g of list)n+=g.attributes.position.count;const o=new T.BufferGeometry();for(const k of['position','normal','color']){const a=new Float32Array(n*3);let i=0;for(const g of list){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length;}o.setAttribute(k,new T.BufferAttribute(a,3));}return o;}
