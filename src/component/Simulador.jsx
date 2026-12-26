import { useState, useEffect } from 'react';

export default function Simulador({ gastos, formatarMoeda }) {
  const porCategoria = {};
  gastos.forEach(g => { porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + parseFloat(g.valor); });
  const categorias = Object.keys(porCategoria);
  const [categoria, setCategoria] = useState('');
  const [percentual, setPercentual] = useState(30);

  // Se a categoria escolhida sair da lista (filtro/exclusão), volta pra primeira
  useEffect(() => {
    if (categorias.length > 0 && !categorias.includes(categoria)) {
      setCategoria(categorias[0]);
    }
  }, [gastos]);

  const cat = categorias.includes(categoria) ? categoria : (categorias[0] || '');
  const valorCat = porCategoria[cat] || 0;
  const economiaMes = valorCat * (percentual / 100);

  if (categorias.length === 0) return (
    <div className="section-card"><h3>🎚️ Simulador de Corte</h3>
      <p>Lance gastos para simular cortes por categoria.</p></div>
  );

  return (
    <div className="section-card">
      <h3>🎚️ Simulador de Corte</h3>
      <select value={cat} onChange={e => setCategoria(e.target.value)} className="input-field">
        {categorias.map(c => <option key={c} value={c}>{c} — {formatarMoeda(porCategoria[c])}</option>)}
      </select>
      <p>Cortar <strong>{percentual}%</strong> de "{cat}" ({formatarMoeda(valorCat)})</p>
      <input type="range" min="5" max="80" step="5" value={percentual}
        onChange={e => setPercentual(parseInt(e.target.value))} style={{ width: '100%' }} />
      <p>💰 Sobra <strong>{formatarMoeda(economiaMes)}/mês</strong> = <strong>{formatarMoeda(economiaMes * 12)}/ano</strong></p>
    </div>
  );
}
