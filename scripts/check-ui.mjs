import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.REVISAO_PLAYWRIGHT || 'playwright')
const browser = await chromium.launch({executablePath:process.env.REVISAO_BROWSER})
const errors=[]
try {
  for(const viewport of [{width:1440,height:950},{width:390,height:844}]) {
    const page=await browser.newPage({viewport})
    page.setDefaultTimeout(10000)
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(process.env.REVISAO_URL || 'http://127.0.0.1:5173/')
    await page.getByRole('heading',{name:'Visão geral'}).waitFor()
    await page.getByRole('button',{name:'Demonstração',exact:true}).click()
    await page.getByText('Demonstração com dados fictícios.',{exact:false}).waitFor()
    await page.getByRole('button',{name:'Conhecimentos',exact:true}).click()
    await page.getByRole('heading',{name:'Conhecimentos',exact:true}).waitFor()
    await page.getByRole('button',{name:'Revisões',exact:true}).click()
    await page.getByRole('heading',{name:'Revisões',exact:true}).waitFor()
    await page.getByRole('button',{name:'Registrar',exact:true}).last().click()
    await page.getByRole('heading',{name:/registr/i}).first().waitFor()
    await page.getByLabel('Unidade de aprendizagem').first().selectOption('demo-5')
    await page.getByLabel(/^Progresso/).first().selectOption('Completo')
    await page.getByRole('button',{name:'Adicionar outro assunto'}).click()
    await page.getByLabel('Unidade de aprendizagem').last().selectOption('demo-1')
    await page.getByLabel(/^Progresso/).last().selectOption('Parcial')
    await page.getByRole('button',{name:'Revisar antes de salvar'}).click()
    await page.getByRole('heading',{name:'Conferir lançamento'}).waitFor()
    await page.getByRole('button',{name:'Confirmar registro'}).click()
    await page.getByRole('heading',{name:'Registro salvo na demonstração'}).waitFor()
    await page.getByRole('button',{name:'Histórico',exact:true}).click()
    await page.getByText('Driving pressure e complacência',{exact:true}).first().waitFor()
    await page.getByText('Indicações de ECMO',{exact:true}).first().waitFor()
    await page.getByRole('button',{name:'Estatísticas',exact:true}).click()
    await page.getByRole('button',{name:'Gerar auditoria'}).click()
    await page.locator('.audit-text').waitFor()
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true,'Rolagem horizontal inesperada')
    console.log('Navegação, registro múltiplo, histórico e auditoria: '+viewport.width+' × '+viewport.height)
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
