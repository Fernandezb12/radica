import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const pub=process.argv.includes('--public'),url=pub?JSON.parse(fs.readFileSync('package.json')).homepage:'http://127.0.0.1:4193/radica/'
const folder='output/playwright/5/'
fs.mkdirSync(folder,{recursive:true})
const b=await chromium.launch({channel:'msedge'})
try{
for(const width of [320,1366]){
const p=await (await b.newContext({viewport:{width,height:870},reducedMotion:'reduce'})).newPage()
p.setDefaultTimeout(10000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(r.method()==='POST')errors.push('POST')})
const click=n=>p.getByRole('button',{name:n,exact:true}).first().click()
const verify=async n=>{
 await p.waitForTimeout(360)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n)
 await p.screenshot({path:folder+(pub?'web':'dev')+width+n+'.png'})
 const result=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()
 for(const v of result.violations)console.log(n,v.id,v.nodes[0].target[0])
}
try{
await p.goto(url+'?prueba=1')
await p.getByRole('button',{name:'Empezar',exact:true}).waitFor()
console.log('inicio',width,await p.evaluate(()=>Math.round(performance.now())))
await click('Empezar')
await p.locator('.editor select').first().selectOption(width===320?'1':'0')
await click('Usar solo en este dispositivo')
await click('Entendido')
if(width===320)await click('Oscuro')
await click('Simulacros')
await click('Iniciar profundo')
await p.locator('.sheet .option').filter({hasText:'0419 físico y 0420'}).first().click()
await click('Siguiente')
await click('Alta')
await p.locator('.sheet .option').filter({hasText:'plano común'}).click()
await click('Entregar')
await click('Confirmar entrega')
const result=await p.locator('.result42').innerText()
for(const t of ['1 acierto de 15 preguntas','1 error','13 sin responder','7 % sobre el total','50 % de precisión en 2 respondidas','Sin evaluar'])assert.ok(result.includes(t),t)
await verify('balance')
await click('Estudiar el tema')
await p.getByText('Contrasta los dos ingresos').waitFor()
await p.getByRole('button',{name:/Registrar la factura/}).click()
await p.getByText(/Correcto. Separaste/).waitFor()
await verify('contraste')
await click('Volver al intento')
await p.locator('#decision-1[open]').waitFor()
await click('Progreso')
await p.getByText('Cuaderno de errores').scrollIntoViewIfNeeded()
await p.locator('.note5 summary').first().click()
await p.locator('.note5 summary').last().click()
await p.getByLabel('Días del paso 2').selectOption('4')
await p.reload()
await p.getByText(/1 · 4 · 7 · 14 · 30/).waitFor()
await p.locator('.note5 summary').first().click()
await p.locator('.note5').scrollIntoViewIfNeeded()
await verify('cuaderno')
await p.getByRole('button',{name:/Profundo.*1.*15/}).first().click()
await click('Completar práctica')
await p.getByText(/1 de 13/).first().waitFor()
await click('Entregar')
await click('Confirmar entrega')
await click('Simulacros')
await p.locator('.focus5 summary').click()
await p.getByLabel('Dificultad',{exact:true}).selectOption('4')
await verify('filtros')
await p.locator('.focus5 button').click()
await p.locator('.sheet .option').first().click()
await p.getByText('Ver por qué').first().waitFor()
assert.deepEqual(errors,[])
console.log(width,'OK informe, caso 301, cuaderno, intervalos, completar y filtro')
} catch(e){console.error((await p.locator('body').innerText()).slice(-350),errors);throw e}finally{await p.close()}
}
}finally{await b.close()}