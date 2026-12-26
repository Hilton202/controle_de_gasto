import { analisarFinancas } from './assistente';

const ICONES = { alerta: '⚠️', perigo: '🚨', corte: '✂️', meta: '🎯', info: '💡', ok: '✅' };

export default function Assistente({ salario, gastos }) {
  const conselhos = analisarFinancas(salario, gastos);
  return (
    <div className="section-card assistente-card">
      <h3>🤖 Assistente de Economia</h3>
      <ul className="lista-conselhos">
        {conselhos.map((c, i) => (
          <li key={i} className={`conselho ${c.tipo}`}>
            {ICONES[c.tipo]} {c.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
