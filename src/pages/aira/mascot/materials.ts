import * as THREE from 'three'

/** Polished gold, shared by the glasses frame and the cap's trim. */
export const gold = new THREE.MeshStandardMaterial({
  color: '#d9ae55',
  metalness: 1,
  roughness: 0.28,
  envMapIntensity: 1.8,
})
