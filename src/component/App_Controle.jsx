import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import './App_Controle.css'
import Assistente from './Assistente';
import Simulador from './Simulador';
import Meta from './Meta';

const CATEGORIAS = ['Moradia','Mercado','Transporte','Contas','Saúde','Educação','Lazer','Delivery','Assinaturas','Compras','Outros'];

const COLORS = ['#4A90E2', '#50E3C2', '#F5A623', '#F8E71C', '#BD10E0', '#9013FE']; // Paleta de cores mais moderna

const App_Controle = () => {
  // ... (Sua lógica de estado e funções aqui) ...
  const [controle, setControle] = useState(() => {
    const dadosSalvos = localStorage.getItem('Gastos');
    return dadosSalvos ? JSON.parse(dadosSalvos) : [];
  });
  const [salario, setSalario] = useState(() => {
    const sal = localStorage.getItem("Salario");
    return sal ? sal : '';
  });
  const [salarioEditavel, setSalarioEditavel] = useState(true);
  const [mesFiltro, setMesFiltro] = useState('todos');
  const [editando, setEditando] = useState(null);
  const [temaEscuro, setTemaEscuro] = useState(() => localStorage.getItem('Tema') === 'escuro');
  useEffect(() => {
    document.body.classList.toggle('tema-escuro', temaEscuro);
    localStorage.setItem('Tema', temaEscuro ? 'escuro' : 'claro');
  }, [temaEscuro]);
  const [gasto, setGasto] = useState({
    descricao: '',
    valor: '',
    categoria: '',
    data: ''
  });
  useEffect(() => {
    localStorage.setItem('Gastos', JSON.stringify(controle));
  }, [controle]);
  useEffect(() => {
    localStorage.setItem('Salario', salario);
  }, [salario]);
  const enviar = (e) => {
    e.preventDefault();
    if (
      gasto.descricao.trim() === '' ||
      gasto.valor === '' ||
      gasto.categoria.trim() === '' ||
      gasto.data === '' ||
      salario.trim() === ''
    ) return;
    if (editando) {
      setControle(controle.map(g => g === editando ? gasto : g));
      setEditando(null);
    } else {
      setControle([...controle, gasto]);
    }
    setGasto({
      descricao: '',
      valor: '',
      categoria: '',
      data: ''
    });
  };
  const mesesDisponiveis = [...new Set(controle.map(g => (g.data || '').slice(0, 7)).filter(Boolean))].sort().reverse();
  const controleFiltrado = mesFiltro === 'todos' ? controle : controle.filter(g => (g.data || '').startsWith(mesFiltro));
  const totalMesAnterior = (() => {
    if (mesFiltro === 'todos') return null;
    const [ano, mes] = mesFiltro.split('-').map(Number);
    const anterior = new Date(ano, mes - 2, 1);
    const chave = `${anterior.getFullYear()}-${String(anterior.getMonth() + 1).padStart(2, '0')}`;
    const lista = controle.filter(g => (g.data || '').startsWith(chave));
    return lista.length ? lista.reduce((acc, g) => acc + parseFloat(g.valor), 0) : null;
  })();
  const exportarCSV = () => {
    const linhas = [['Descricao','Valor','Categoria','Data'],
      ...controleFiltrado.map(g => [g.descricao, String(g.valor).replace('.', ','), g.categoria, g.data])];
    const csv = '\ufeff' + linhas.map(l => l.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'gastos.csv'; a.click();
    URL.revokeObjectURL(url);
  };
  const evolucaoMensal = Object.entries(
    controle.reduce((acc, g) => {
      const mes = (g.data || '').slice(0, 7);
      if (mes) acc[mes] = (acc[mes] || 0) + parseFloat(g.valor);
      return acc;
    }, {})
  ).sort(([a], [b]) => a.localeCompare(b))
   .map(([mes, valor]) => ({ mes: mes.split('-').reverse().join('/'), valor }));
  const totalGasto = controleFiltrado.reduce((acc, item) => acc + parseFloat(item.valor), 0);
  const saldoRestante = parseFloat(salario || 0) - totalGasto;
  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };
  const gastoPorCategoria = controleFiltrado.reduce((acc, gasto) => {
    if (!acc[gasto.categoria]) {
      acc[gasto.categoria] = 0;
    }
    acc[gasto.categoria] += parseFloat(gasto.valor);
    return acc;
  }, {});
  const dataGrafico = Object.entries(gastoPorCategoria).map(([categoria, valor]) => ({
    name: categoria,
    value: valor
  }));

{/*remover valores*/}
  const editarGasto = (g) => {
    setEditando(g);
    setGasto({ descricao: g.descricao, valor: g.valor, categoria: g.categoria, data: g.data });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cancelarEdicao = () => {
    setEditando(null);
    setGasto({ descricao: '', valor: '', categoria: '', data: '' });
  };
  const baixarBackup = () => {
    const dados = { salario, gastos: controle, meta: localStorage.getItem('Meta') };
    const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'backup-controle-de-gastos.json'; a.click();
    URL.revokeObjectURL(url);
  };
  const restaurarBackup = (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    arquivo.text().then(texto => {
      try {
        const dados = JSON.parse(texto);
        if (!Array.isArray(dados.gastos)) throw new Error('formato');
        if (!window.confirm('Restaurar o backup? Os dados atuais serão substituídos.')) return;
        setControle(dados.gastos);
        if (dados.salario) setSalario(String(dados.salario));
        if (dados.meta) localStorage.setItem('Meta', dados.meta);
        alert('Backup restaurado com sucesso!');
      } catch { alert('Arquivo inválido. Selecione um backup gerado por este app.'); }
      e.target.value = '';
    });
  };
  const removeValore = (gastoRemover) => {
    setControle(controle.filter(g => g !== gastoRemover));
  }
  return (
    <div className="app-container">
      <header className="header">
        <h1>💰 Controle de Gastos Pessoais</h1>
        <button onClick={() => setTemaEscuro(!temaEscuro)} className="btn btn-edit">
          {temaEscuro ? '☀️ Modo claro' : '🌙 Modo escuro'}
        </button>
      </header>

      <div className="main-content">
        {/* Bloco do Salário */}
        <div className="section-card salario-card">
          <div className="salario-input-group">
            <input
              type="number"
              placeholder="Salário Mensal"
              value={salario}
              onChange={(e) => setSalario(e.target.value)}
              disabled={!salarioEditavel}
              className="input-field"
            />
            {salarioEditavel ? (
              <button onClick={() => setSalarioEditavel(false)} className="btn btn-save">Salvar</button>
            ) : (
              <button onClick={() => setSalarioEditavel(true)} className="btn btn-edit">Editar</button>
            )}
          </div>
          <div className="salario-info">
            <p className="info-item"><strong>Salário do Mês:</strong> <span>{formatarMoeda(salario)}</span></p>
            <p className={`info-item ${saldoRestante < 0 ? "negativo" : "positivo"}`}>
              <strong>Saldo Restante:</strong> <span>{formatarMoeda(saldoRestante)}</span>
            </p>
          </div>
        </div>

        {/* Bloco do Formulário de Gasto */}
        <div className="section-card form-card">
          <h3>{editando ? '✏️ Editar Gasto' : 'Adicionar Novo Gasto'}</h3>
          <form onSubmit={enviar} className="form-gastos">
            <input
              type="text"
              placeholder="Descrição"
              value={gasto.descricao}
              onChange={(e) => setGasto({ ...gasto, descricao: e.target.value })}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Valor"
              value={gasto.valor}
              onChange={(e) => setGasto({ ...gasto, valor: e.target.value })}
              className="input-field"
            />
            <select
              value={gasto.categoria}
              onChange={(e) => setGasto({ ...gasto, categoria: e.target.value })}
              className="input-field"
            >
              <option value="">Categoria</option>
              {gasto.categoria && !CATEGORIAS.includes(gasto.categoria) && (
                <option value={gasto.categoria}>{gasto.categoria} (antiga)</option>
              )}
              {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              type="date"
              value={gasto.data}
              onChange={(e) => setGasto({ ...gasto, data: e.target.value })}
              className="input-field"
            />
            {editando ? (
              <>
                <button type="submit" className="btn btn-add">Salvar Alterações</button>
                <button type="button" onClick={cancelarEdicao} className="btn btn-edit" style={{ width: '100%', marginTop: '10px' }}>Cancelar edição</button>
              </>
            ) : (
              <button type="submit" className="btn btn-add">Adicionar Gasto</button>
            )}
          </form>
        </div>

        {/* Bloco de Resumo e Gráfico */}
        <div className="section-card resumo-card">
          <h3>📊 Resumo de Gastos</h3>
          <div className="resumo-acoes">
            <select value={mesFiltro} onChange={(e) => setMesFiltro(e.target.value)} className="input-field">
              <option value="todos">Todos os meses</option>
              {mesesDisponiveis.map(m => <option key={m} value={m}>{m.split('-').reverse().join('/')}</option>)}
            </select>
            <button onClick={exportarCSV} className="btn btn-save">⬇️ Exportar CSV</button>
            <button onClick={baixarBackup} className="btn btn-edit">💾 Backup</button>
            <label className="btn btn-edit" style={{ display: 'inline-flex', alignItems: 'center' }}>
              📂 Restaurar
              <input type="file" accept=".json" onChange={restaurarBackup} style={{ display: 'none' }} />
            </label>
          </div>
          {totalMesAnterior !== null && (
            <p>{totalGasto <= totalMesAnterior ? '📉' : '📈'} Mês anterior: {formatarMoeda(totalMesAnterior)} — {totalGasto <= totalMesAnterior ? 'você gastou menos. Continue!' : 'você gastou mais que no mês passado.'}</p>
          )}
          <div className="resumo-content">
            <div className="lista-gastos-container">
              <h4>Gastos Lançados</h4>
              <ul className="lista-gastos">
                {controleFiltrado.map((g, index) => (
                  <li key={index} className="gasto-item">
                    <span>{g.descricao}</span>
                    <span>{formatarMoeda(g.valor)}</span>
                    <span>{g.categoria}</span>
                    <span>{g.data}</span>
                    <span>
                      <button onClick={() => editarGasto(g)} className="btn edit-button">Editar</button>
                      <button onClick={() => removeValore(g)} className="btn delete-button">Excluir</button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="total-gasto">
                <strong>Total Gasto:</strong> <span>{formatarMoeda(totalGasto)}</span>
              </div>
            </div>

            <div className="grafico-container">
              <h4 className="chart-title">Gastos por Categoria</h4>
              <div className="chart-wrapper">
                

                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dataGrafico}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      label>
                      {dataGrafico.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatarMoeda(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>

              </div>
            </div>
          </div>
        </div>

        {evolucaoMensal.length > 1 && (
          <div className="section-card evolucao-card">
            <h3>📈 Evolução de Gastos por Mês</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={evolucaoMensal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis tickFormatter={(v) => 'R$ ' + v} />
                <Tooltip formatter={(value) => formatarMoeda(value)} />
                <Bar dataKey="valor" name="Total gasto" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <Assistente salario={salario} gastos={controleFiltrado} />
        <Simulador gastos={controleFiltrado} formatarMoeda={formatarMoeda} />
        <Meta sobraMensal={saldoRestante} formatarMoeda={formatarMoeda} />
      </div>
    </div>
  );
};


export default App_Controle;
