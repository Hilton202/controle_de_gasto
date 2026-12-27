# 💰 Controle de Gastos Pessoais

Aplicativo web para controle de finanças pessoais com **assistente de economia**:
além de registrar gastos, ele analisa seus hábitos e sugere onde cortar para
sobrar mais dinheiro no fim do mês.

🔗 **Demo ao vivo:** https://controle-de-gastos-hilton.netlify.app

## ✨ Funcionalidades

- **Registro de gastos** com descrição, valor, categoria fixa e data
- **Editar e excluir** gastos lançados
- **Saldo em tempo real** — salário do mês e saldo restante
- **🤖 Assistente de Economia** — conselhos automáticos baseados em regras:
  - Regra 50/30/20 (necessidades / desejos / poupança)
  - Alerta de categoria que consome demais do salário, com sugestão de corte
  - Detector de "gastos formiga" (muitos gastos pequenos que somam grande)
  - Meta de reserva de emergência (6 meses) e prazo para atingi-la
- **🎚️ Simulador de Corte** — escolha uma categoria, arraste o slider e veja
  quanto sobra por mês e por ano
- **🎯 Meta de Economia** — barra de progresso e estimativa de meses até o alvo
- **📊 Resumo com filtro por mês**, comparação com o mês anterior e gráfico
  de pizza por categoria
- **📈 Gráfico de evolução** de gastos mês a mês
- **⬇️ Exportar CSV** (abre no Excel) e **💾 Backup/Restaurar** em JSON
- **🌙 Modo escuro** com preferência salva
- Dados salvos no navegador (`localStorage`) — sem cadastro e sem servidor

## 🛠️ Tecnologias

- [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Recharts](https://recharts.org/) para os gráficos
- CSS puro com variáveis (design system próprio, tema claro/escuro)
- Hospedagem: [Netlify](https://www.netlify.com/)

## 🚀 Como rodar localmente

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar no terminal (geralmente
`http://localhost:5173`).

Para gerar a versão de produção:

```bash
npm run build
```

Os arquivos finais ficam na pasta `dist/`.

## 📁 Estrutura

```
src/
  component/
    App_Controle.jsx   # tela principal e estado do app
    App_Controle.css   # design system (claro/escuro)
    assistente.js      # cérebro do assistente (regras de economia)
    Assistente.jsx     # card de conselhos
    Simulador.jsx      # simulador de corte com slider
    Meta.jsx           # meta de economia com progresso
```

A lógica do assistente fica separada da tela (`assistente.js` é JavaScript
puro, sem React): recebe salário + gastos e devolve a lista de conselhos.
Isso facilita testar e evoluir as regras.

## 🗺️ Próximos passos

- [ ] Login e sincronização entre dispositivos
- [ ] Assistente com IA (conselhos personalizados via API)
- [ ] Categorias personalizáveis
