import {init} from '../state.ts'
import {migrate,profile,backup,imports,history,stats,day} from '../academy/model.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
test('migración, copia y separación',()=>{
const v=init()
assert.equal(migrate(v).length,0)
v.people.forEach((p,i)=>{p.chosen=true;p.job=i;p.history.push({id:1,answer:0,job:i,time:45,mode:'Caso',sure:false})})
v.people[0].history.push({id:45,answer:1,job:1,time:48,mode:'Caso',sure:true})
const original=structuredClone(v)
for(let n=0;n<2;n++){
const entries=migrate(v)
assert.equal(entries.length,3)
assert.equal(history(entries[0].data).length,2)
assert.equal(stats(entries[2].data,0).rows.length,0)
assert.equal(stats(entries[2].data,2).rows.length,1)
const p=profile(entries[0].data,true)
assert.equal(backup(p).includes(p.operation),false)
assert.deepEqual(imports(JSON.parse(backup(p)))[0],entries[0].data)
assert.deepEqual(original,v)
}
assert.equal(day(Date.parse('2026-04-02T04:59Z')),'2026-04-01')
})

test("Porcentajes por tema sin omisiones ni intentos duplicados", async () => {
  const { accuracyByTopic } = await import("../academy/model.ts");
  const { pool, grade } = await import("../bank.ts");
  const rows = pool(0)
    .filter((q) => q.unit === 0)
    .slice(0, 5)
    .map(({ id }) => ({ id, answer: [0, 1, 2].find((a) => grade(id, a)) }));
  const wrong = { id: rows[0].id, answer: (rows[0].answer + 1) % 3 };
  assert.equal(accuracyByTopic([...rows.slice(0, 4), wrong], 0).percent, null);
  assert.equal(
    accuracyByTopic([...rows, wrong, { ...wrong, answer: -1 }], 0).percent,
    80,
  );
  assert.equal(accuracyByTopic([wrong, ...rows], 0).percent, 100);
  assert.equal(accuracyByTopic(rows, 1).total, 0);
});
