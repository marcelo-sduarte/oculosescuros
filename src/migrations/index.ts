import * as migration_20261029_214922_initial from './20261029_214922_initial';
import * as migration_20261204_170150_members from './20261204_170150_members';
import * as migration_20261204_171619_booking_phone from './20261204_171619_booking_phone';
import * as migration_20261204_182000_hero_lede from './20261204_182000_hero_lede';
import * as migration_20261204_183424_portaria_tickets from './20261204_183424_portaria_tickets';
import * as migration_20261204_190203_dois_fatores from './20261204_190203_dois_fatores';

import * as migration_20261204_193500_member_names from './20261204_193500_member_names';
import * as migration_20261204_212700_member_name_herik from './20261204_212700_member_name_herik';
export const migrations = [
  {
    up: migration_20261029_214922_initial.up,
    down: migration_20261029_214922_initial.down,
    name: '20261029_214922_initial',
  },
  {
    up: migration_20261204_170150_members.up,
    down: migration_20261204_170150_members.down,
    name: '20261204_170150_members',
  },
  {
    up: migration_20261204_171619_booking_phone.up,
    down: migration_20261204_171619_booking_phone.down,
    name: '20261204_171619_booking_phone',
  },
  {
    up: migration_20261204_182000_hero_lede.up,
    down: migration_20261204_182000_hero_lede.down,
    name: '20261204_182000_hero_lede',
  },
  {
    up: migration_20261204_183424_portaria_tickets.up,
    down: migration_20261204_183424_portaria_tickets.down,
    name: '20261204_183424_portaria_tickets',
  },
  {
    up: migration_20261204_190203_dois_fatores.up,
    down: migration_20261204_190203_dois_fatores.down,
    name: '20261204_190203_dois_fatores'
  },
  {
    up: migration_20261204_193500_member_names.up,
    down: migration_20261204_193500_member_names.down,
    name: '20261204_193500_member_names'
  },
  {
    up: migration_20261204_212700_member_name_herik.up,
    down: migration_20261204_212700_member_name_herik.down,
    name: '20261204_212700_member_name_herik'
  },
];
