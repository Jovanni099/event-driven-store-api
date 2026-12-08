#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6eab0181417aa6cda2889f48b8b056c09b2f655e55759452c4e9809f55747afe/contract';
import startContract from '../../snapshots/6eab0181417aa6cda2889f48b8b056c09b2f655e55759452c4e9809f55747afe/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a03fd12620b159e7c46ce497d2d3b0a1dc5c2b6282efbb781d7f0f05be338e39/contract';
import endContract from '../../snapshots/a03fd12620b159e7c46ce497d2d3b0a1dc5c2b6282efbb781d7f0f05be338e39/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  rawSql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      rawSql({
        id: 'reconcile.status_check_constraints',
        label: 'Ensure order status check constraints exist',
        operationClass: 'widening',
        target: { id: 'postgres' },

        precheck: [
          {
            description: 'Order and OrderStatusHistory tables exist',
            sql: `
            SELECT
              to_regclass('"public"."Order"') IS NOT NULL
              AND to_regclass('"public"."OrderStatusHistory"') IS NOT NULL
              AS "result"
          `,
          },
        ],

        execute: [
          {
            description: 'Recreate Order status check',
            sql: `
            ALTER TABLE "public"."Order"
            DROP CONSTRAINT IF EXISTS "Order_status_check_90625984"
          `,
          },
          {
            description: 'Add Order status check',
            sql: `
            ALTER TABLE "public"."Order"
            ADD CONSTRAINT "Order_status_check_90625984"
            CHECK ("status" = ANY (ARRAY[
              'PENDING'::text,
              'CONFIRMED'::text,
              'PROCESSING'::text,
              'SHIPPED'::text,
              'DELIVERED'::text,
              'CANCELLED'::text
            ]))
          `,
          },
          {
            description: 'Recreate OrderStatusHistory fromStatus check',
            sql: `
            ALTER TABLE "public"."OrderStatusHistory"
            DROP CONSTRAINT IF EXISTS "OrderStatusHistory_fromStatus_check_2e0eb1b3"
          `,
          },
          {
            description: 'Add OrderStatusHistory fromStatus check',
            sql: `
            ALTER TABLE "public"."OrderStatusHistory"
            ADD CONSTRAINT "OrderStatusHistory_fromStatus_check_2e0eb1b3"
            CHECK ("fromStatus" = ANY (ARRAY[
              'PENDING'::text,
              'CONFIRMED'::text,
              'PROCESSING'::text,
              'SHIPPED'::text,
              'DELIVERED'::text,
              'CANCELLED'::text
            ]))
          `,
          },
          {
            description: 'Recreate OrderStatusHistory toStatus check',
            sql: `
            ALTER TABLE "public"."OrderStatusHistory"
            DROP CONSTRAINT IF EXISTS "OrderStatusHistory_toStatus_check_b4a330f1"
          `,
          },
          {
            description: 'Add OrderStatusHistory toStatus check',
            sql: `
            ALTER TABLE "public"."OrderStatusHistory"
            ADD CONSTRAINT "OrderStatusHistory_toStatus_check_b4a330f1"
            CHECK ("toStatus" = ANY (ARRAY[
              'PENDING'::text,
              'CONFIRMED'::text,
              'PROCESSING'::text,
              'SHIPPED'::text,
              'DELIVERED'::text,
              'CANCELLED'::text
            ]))
          `,
          },
        ],

        postcheck: [
          {
            description: 'All three status checks exist and are validated',
            sql: `
            SELECT
              EXISTS (
                SELECT 1 FROM pg_constraint
                WHERE conname = 'Order_status_check_90625984'
                  AND conrelid = '"public"."Order"'::regclass
                  AND contype = 'c'
                  AND convalidated
              )
              AND EXISTS (
                SELECT 1 FROM pg_constraint
                WHERE conname = 'OrderStatusHistory_fromStatus_check_2e0eb1b3'
                  AND conrelid = '"public"."OrderStatusHistory"'::regclass
                  AND contype = 'c'
                  AND convalidated
              )
              AND EXISTS (
                SELECT 1 FROM pg_constraint
                WHERE conname = 'OrderStatusHistory_toStatus_check_b4a330f1'
                  AND conrelid = '"public"."OrderStatusHistory"'::regclass
                  AND contype = 'c'
                  AND convalidated
              )
              AS "result"
          `,
          },
        ],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
