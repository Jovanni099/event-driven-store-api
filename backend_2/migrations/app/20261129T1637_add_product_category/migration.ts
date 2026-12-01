#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5c1a066632f7ae5faf57e8ed70e982587044477b061ff3386073fdae2e161ed2/contract';
import endContract from '../../snapshots/5c1a066632f7ae5faf57e8ed70e982587044477b061ff3386073fdae2e161ed2/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a03fd12620b159e7c46ce497d2d3b0a1dc5c2b6282efbb781d7f0f05be338e39/contract';
import startContract from '../../snapshots/a03fd12620b159e7c46ce497d2d3b0a1dc5c2b6282efbb781d7f0f05be338e39/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Category',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: 'pg/timestamptz-date@1',
              typeParams: { precision: 3 },
            },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('slug', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: 'pg/timestamptz-date@1',
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Product',
        columns: [
          col('categoryId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: 'pg/timestamptz-date@1',
              typeParams: { precision: 3 },
            },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('price', 'int4', {
            notNull: true,
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('sku', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stock', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: 'pg/timestamptz-date@1',
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Product_status_check_92417741',
            sql`"status" IN ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'INACTIVE', 'DISCONTINUED', 'ARCHIVED')`,
          ),
        ],
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Order',
        column: 'createdAt',
        type: 'timestamptz(3)',
        using: sql`${col('createdAt')} AT TIME ZONE 'UTC'`,
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Order',
        column: 'updatedAt',
        type: 'timestamptz(3)',
        using: sql`${col('updatedAt')} AT TIME ZONE 'UTC'`,
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'OrderItem',
        column: 'createdAt',
        type: 'timestamptz(3)',
        using: sql`${col('createdAt')} AT TIME ZONE 'UTC'`,
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'OrderStatusHistory',
        column: 'changedAt',
        type: 'timestamptz(3)',
        using: sql`${col('changedAt')} AT TIME ZONE 'UTC'`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Category',
        constraint: 'Category_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Product',
        constraint: 'Product_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Product',
        constraint: 'Product_sku_key',
        columns: ['sku'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Category',
        index: 'Category_isActive_createdAt_idx_e8525251',
        columns: ['isActive', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Category',
        index: 'Category_name_idx_ce87e6ba',
        columns: ['name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Product',
        index: 'Product_categoryId_idx_15c304f2',
        columns: ['categoryId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Product',
        index: 'Product_name_idx_ce87e6ba',
        columns: ['name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Product',
        index: 'Product_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Product',
        foreignKey: {
          name: 'Product_categoryId_fkey',
          columns: ['categoryId'],
          references: { schema: 'public', table: 'Category', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrderItem',
        foreignKey: {
          name: 'OrderItem_productId_fkey',
          columns: ['productId'],
          references: { schema: 'public', table: 'Product', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
