import * as THREE from "three";

// Shared, non-reactive data about the card currently pulled off the wall.
// Written by TunnelPanels, read every frame by CameraRig and FocusCard.
export const focusBus = {
    active: false, // true while a card is pulled off the wall
    instanceId: -1, // which wall panel it came from
    tile: -1, // which picture the card shows
    position: new THREE.Vector3(), // where that panel sits on the wall
    quaternion: new THREE.Quaternion(), // how that panel is rotated
    normal: new THREE.Vector3(), // horizontal direction the panel faces
    version: 0, // goes up every time a new card is picked
    onReturned: null as null | (() => void), // called when the card is back on the wall
};