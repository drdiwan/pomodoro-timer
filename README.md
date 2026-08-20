# Pomodoro Timer

Um timer Pomodoro simples, feito em HTML, CSS e JavaScript puro (sem dependências ou build step).

## Funcionalidades

- Ciclos de foco, pausa curta e pausa longa configuráveis (em minutos)
- Anel de progresso visual e contagem regressiva no título da aba
- Alternância automática entre foco e pausas, com pausa longa a cada 4 ciclos
- Beep sonoro ao final de cada ciclo
- Contagem de ciclos concluídos no dia, salva no `localStorage`

## Como rodar

Basta abrir o `index.html` diretamente no navegador, ou usar o servidor local incluso:

```powershell
./serve.ps1
```

Isso inicia um servidor em `http://localhost:8734/`.

## Estrutura

- `index.html` — marcação da interface
- `style.css` — estilos e temas de foco/pausa
- `app.js` — lógica do timer
- `serve.ps1` — servidor HTTP local simples para desenvolvimento
