import { useState, useEffect } from 'react';

export default function Meta({ sobraMensal, formatarMoeda }) {
  const [meta, setMeta] = useState(() => {
    const salva = localStorage.getItem('Meta');
    return salva ? JSON.parse(salva) : { nome: '', valor: '', guardado: '' };
  });
  useEffect(() => { localStorage.setItem('Meta', JSON.stringify(meta)); }, [meta]);

  const alvo = parseFloat(meta.valor) || 0;
  const guardado = parseFloat(meta.guardado) || 0;
  const pct = alvo > 0 ? Math.min(100, (guardado / alvo) * 100) : 0;
  const falta = Math.max(0, alvo - guardado);
  const meses = sobraMensal > 0 && falta > 0 ? Math.ceil(falta / sobraMensal) : null;

  return (
    <div className="section-card">
      <h3>🎯 Meta de Economia</h3>
      <input type="text" placeholder="Nome da meta (ex: Reserva, Viagem)"
        value={meta.nome} onChange={e => setMeta({ ...meta, nome: e.target.value })} className="input-field" />
      <input type="number" placeholder="Valor alvo (R$)"
        value={meta.valor} onChange={e => setMeta({ ...meta, valor: e.target.value })} className="input-field" />
      <input type="number" placeholder="Já guardado (R$)"
        value={meta.guardado} onChange={e => setMeta({ ...meta, guardado: e.target.value })} className="input-field" />
      {alvo > 0 && (
        <>
          <div className="barra-meta"><div className="barra-meta-preenchida" style={{ width: pct + '%' }} /></div>
          <p><strong>{meta.nome || 'Meta'}:</strong> {formatarMoeda(guardado)} de {formatarMoeda(alvo)} ({pct.toFixed(0)}%)</p>
          {falta > 0
            ? <p>Faltam {formatarMoeda(falta)}{meses ? ` — guardando a sobra atual, você chega em ${meses} meses.` : ' — sem sobra mensal no momento.'}</p>
            : <p>✅ Meta atingida!</p>}
        </>
      )}
    </div>
  );
}
