import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
// Test adapter: exercise the real SQLite statements, with D1's atomic batch contract.
export function testDatabase(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const db={
  prepare(sql){return {bind(...args){
   const statement=sqlite.prepare(sql);
   const runSync=()=>({meta:{changes:Number(statement.run(...args).changes)}});
   return {async first(){return statement.get(...args)||null},async all(){return {results:statement.all(...args)}},async run(){return runSync()},runSync};
  }}},
  async batch(commands){sqlite.exec('BEGIN');try{const results=commands.map(c=>c.runSync());sqlite.exec('COMMIT');return results}catch(error){sqlite.exec('ROLLBACK');throw error}}
 };
 return {db,sqlite};
}
