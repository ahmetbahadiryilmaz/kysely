import type { InsertQueryBuilder } from '../query-builder/insert-query-builder.js'
import type { InsertResult } from '../query-builder/insert-result.js'
import type { ShallowRecord } from '../util/type-utils.js'
import type { ExtractTableAlias, SimpleTableReference } from './table-parser.js'

export type InsertInto<DB, TE extends SimpleTableReference<DB>> = [TE] extends [
  keyof DB,
]
  ? // This branch creates a good-looking type for the most common case:
    // insertInto('person') --> InsertQueryBuilder<DB, 'person', InsertResult>.
    // ExtractTableAlias is needed for the case where DB == any. Without it:
    // insertInto('person as p') --> InsertQueryBuilder<DB, 'person as p', InsertResult>
    InsertQueryBuilder<DB, ExtractTableAlias<DB, TE>, InsertResult>
  : // This branch creates a good-looking type for the aliased case:
    // insertInto('person as p') --> InsertQueryBuilder<DB & { p: Person }, 'p', InsertResult>.
    [TE] extends [`${infer T} as ${infer A}`]
    ? T extends keyof DB
      ? InsertQueryBuilder<DB & ShallowRecord<A, DB[T]>, A, InsertResult>
      : never
    : never
