import * as migration_20261202_173025_initial from './20261202_173025_initial';
import * as migration_20261202_175925_roles_and_admin from './20261202_175925_roles_and_admin';

export const migrations = [
  {
    up: migration_20261202_173025_initial.up,
    down: migration_20261202_173025_initial.down,
    name: '20261202_173025_initial',
  },
  {
    up: migration_20261202_175925_roles_and_admin.up,
    down: migration_20261202_175925_roles_and_admin.down,
    name: '20261202_175925_roles_and_admin'
  },
];
