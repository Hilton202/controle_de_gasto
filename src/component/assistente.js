// assistente.js — regras de economia (camada 1, sem IA)
const NECESSIDADES = ['moradia', 'aluguel', 'mercado', 'alimentação',
  'transporte', 'contas', 'saúde', 'educação', 'internet', 'telefone'];

const ehNecessidade = (categoria) =>
  NECESSIDADES.some(n => (categoria || '').toLowerCase().includes(n));

export function analisarFinancas(salario, gastos) {
  const sal = parseFloat(salario) || 0;
  const conselhos = [];
  if (sal <= 0) return [{ tipo: 'info', texto: 'Informe seu salário para o assistente analisar.' }];

  const total = gastos.reduce((acc, g) => acc + parseFloat(g.valor || 0), 0);
  const sobra = sal - total;

  const necessidades = gastos.filter(g => ehNecessidade(g.categoria))
    .reduce((acc, g) => acc + parseFloat(g.valor), 0);
  const desejos = total - necessidades;
  const pctNec = (necessidades / sal) * 100;
  const pctDes = (desejos / sal) * 100;
  const pctPoupanca = (sobra / sal) * 100;

  if (pctNec > 50) conselhos.push({ tipo: 'alerta',
    texto: `Necessidades em ${pctNec.toFixed(0)}% do salário (ideal: até 50%). Reveja moradia, contas e mercado.` });
  if (pctDes > 30) conselhos.push({ tipo: 'alerta',
    texto: `Desejos em ${pctDes.toFixed(0)}% do salário (ideal: até 30%). É aqui que o corte dói menos.` });
  if (sobra < 0) conselhos.push({ tipo: 'perigo',
    texto: `Você gastou R$ ${Math.abs(sobra).toFixed(2)} a mais do que ganha. Corte imediato necessário.` });
  else if (pctPoupanca < 20) conselhos.push({ tipo: 'info',
    texto: `Você poupa ${pctPoupanca.toFixed(0)}% (meta: 20% = R$ ${(sal * 0.2).toFixed(2)}). Faltam R$ ${(sal * 0.2 - sobra).toFixed(2)}.` });

  const porCategoria = {};
  gastos.forEach(g => { porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + parseFloat(g.valor); });
  const [maiorCat, maiorValor] = Object.entries(porCategoria)
    .sort((a, b) => b[1] - a[1])[0] || [null, 0];
  if (maiorCat && maiorValor / sal > 0.15) {
    const corte30 = maiorValor * 0.3;
    conselhos.push({ tipo: 'corte',
      texto: `"${maiorCat}" consome ${((maiorValor / sal) * 100).toFixed(0)}% do salário. Cortar 30% libera R$ ${corte30.toFixed(2)}/mês = R$ ${(corte30 * 12).toFixed(2)}/ano.` });
  }

  const formigas = gastos.filter(g => parseFloat(g.valor) <= 30);
  const somaFormigas = formigas.reduce((acc, g) => acc + parseFloat(g.valor), 0);
  if (formigas.length >= 5) conselhos.push({ tipo: 'corte',
    texto: `${formigas.length} gastos pequenos (até R$ 30) somam R$ ${somaFormigas.toFixed(2)}. Gasto formiga é o corte mais fácil.` });

  if (sobra > 0 && total > 0) {
    const meta = total * 6;
    const meses = Math.ceil(meta / sobra);
    conselhos.push({ tipo: 'meta',
      texto: `Reserva de emergência: meta de R$ ${meta.toFixed(2)} (6 meses). Guardando a sobra atual, você chega lá em ${meses} meses.` });
  }

  if (conselhos.length === 0) conselhos.push({ tipo: 'ok',
    texto: 'Finanças equilibradas: necessidades, desejos e poupança dentro do ideal. Continue assim!' });

  return conselhos;
}
