import * as migration_20261029_214922_initial from './20261029_214922_initial';
import * as migration_20261204_170150_members from './20261204_170150_members';

export const migrations = [
  {
    up: migration_20261029_214922_initial.up,
    down: migration_20261029_214922_initial.down,
    name: '20261029_214922_initial',
  },
  {
    up: migration_20261204_170150_members.up,
    down: migration_20261204_170150_members.down,
    name: '20261204_170150_members'
  },
];
