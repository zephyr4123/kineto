import * as THREE from "three";
import { H, W } from "../theme";

const spin = new THREE.Quaternion(), tilt = new THREE.Euler();
const eye = new THREE.Vector3(), aim = new THREE.Vector3();

/** 每一刻把机位、看向哪里、横滚与视角一次给定 */
export const makeCamera = (fov = 30, aspect = W / H) => {
  const c = new THREE.PerspectiveCamera(fov, aspect, 0.05, 260);
  const set = (p: readonly [number, number, number], t: readonly [number, number, number], roll = 0, f = fov) => {
    c.position.copy(eye.set(...p));
    c.up.set(0, 1, 0);
    c.lookAt(aim.set(...t));
    c.rotateZ(roll);
    c.fov = f;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  };
  /** 把物体放在镜头前：x、y 是那一距离上的单位，随镜头走；turn 是相对镜头的偏转 */
  const place = (o: THREE.Object3D, x: number, y: number, dist: number, turn: readonly [number, number, number] = [0, 0, 0]) => {
    o.position.set(x, y, -dist).applyMatrix4(c.matrixWorld);
    o.quaternion.copy(c.quaternion).multiply(spin.setFromEuler(tilt.set(...turn)));
  };
  return { c, set, place };
};
