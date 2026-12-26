import * as migration_20261202_173025_initial from './20261202_173025_initial';
import * as migration_20261202_175925_roles_and_admin from './20261202_175925_roles_and_admin';
import * as migration_20261203_170000_redesign_schema from './20261203_170000_redesign_schema';
import * as migration_20261203_175000_gallery_schema from './20261203_175000_gallery_schema';
import * as migration_20261203_180000_chapter_pages from './20261203_180000_chapter_pages';
import * as migration_20261222_120000_redesign_content from './20261222_120000_redesign_content';
import * as migration_20261226_100000_gallery_content from './20261226_100000_gallery_content';

export const migrations = [
  {
    up: migration_20261202_173025_initial.up,
    down: migration_20261202_173025_initial.down,
    name: '20261202_173025_initial',
  },
  {
    up: migration_20261202_175925_roles_and_admin.up,
    down: migration_20261202_175925_roles_and_admin.down,
    name: '20261202_175925_roles_and_admin',
  },
  {
    up: migration_20261203_170000_redesign_schema.up,
    down: migration_20261203_170000_redesign_schema.down,
    name: '20261203_170000_redesign_schema',
  },
  {
    up: migration_20261203_175000_gallery_schema.up,
    down: migration_20261203_175000_gallery_schema.down,
    name: '20261203_175000_gallery_schema',
  },
  {
    up: migration_20261203_180000_chapter_pages.up,
    down: migration_20261203_180000_chapter_pages.down,
    name: '20261203_180000_chapter_pages',
  },
  {
    up: migration_20261222_120000_redesign_content.up,
    down: migration_20261222_120000_redesign_content.down,
    name: '20261222_120000_redesign_content',
  },
  {
    up: migration_20261226_100000_gallery_content.up,
    down: migration_20261226_100000_gallery_content.down,
    name: '20261226_100000_gallery_content',
  },
];
