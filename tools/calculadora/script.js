// script.js - Versão completa e corrigida
document.addEventListener('DOMContentLoaded', () => {
  const screen = document.getElementById('calc-screen');
  const numberButtons = Array.from(document.querySelectorAll('.number'));
  const operatorButtons = Array.from(document.querySelectorAll('.operador'));
  const btnClear = document.getElementById('clear');
  const btnDel = document.getElementById('del');
  const btnMult = document.getElementById('mult');
  const btnDivision = document.getElementById('division');
  const btnEqual = document.getElementById('equal');

  // Estado
  let expression = '';
  const HISTORY_LIMIT = 12;
  let history = [];

  /* ---------- UI: criar container de histórico dinâmico ---------- */
  const historyContainer = document.createElement('div');
  historyContainer.id = 'calc-history';
  Object.assign(historyContainer.style, {
    position: 'fixed',
    right: '18px',
    top: '90px',
    width: '260px',
    maxHeight: '400px',
    overflowY: 'auto',
    background: 'rgba(255,255,255,0.96)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    borderRadius: '10px',
    padding: '10px',
    fontFamily: 'system-ui, sans-serif',
    zIndex: 9999
  });

  const historyHeader = document.createElement('div');
  historyHeader.style.display = 'flex';
  historyHeader.style.justifyContent = 'space-between';
  historyHeader.style.alignItems = 'center';
  historyHeader.style.marginBottom = '8px';
  historyHeader.innerHTML = `<strong>Histórico</strong>`;
  const clearHistoryBtn = document.createElement('button');
  clearHistoryBtn.textContent = 'Limpar';
  Object.assign(clearHistoryBtn.style, {
    fontSize: '12px',
    padding: '4px 8px',
    borderRadius: '6px',
    cursor: 'pointer'
  });
  historyHeader.appendChild(clearHistoryBtn);
  historyContainer.appendChild(historyHeader);

  const historyList = document.createElement('div');
  historyContainer.appendChild(historyList);

  document.body.appendChild(historyContainer);

  clearHistoryBtn.addEventListener('click', () => {
    history = [];
    renderHistory();
  });

  function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
      const empty = document.createElement('div');
      empty.style.fontSize = '13px';
      empty.style.opacity = '0.7';
      empty.textContent = 'Nenhum cálculo ainda';
      historyList.appendChild(empty);
      return;
    }

    history.slice().reverse().forEach((item) => {
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.padding = '6px 4px';
      row.style.borderBottom = '1px solid rgba(0,0,0,0.04)';
      row.style.cursor = 'pointer';

      const text = document.createElement('div');
      text.style.fontSize = '13px';
      text.innerHTML = `<div style="opacity:.9">${item.expr}</div><div style="font-size:12px;opacity:.6">${item.result}</div>`;

      row.appendChild(text);

      // clique reutiliza resultado (ctrl reutiliza expressão original)
      row.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey) {
          expression = String(item.expr);
        } else {
          expression = String(item.result);
        }
        updateScreen();
      });

      historyList.appendChild(row);
    });
  }

  /* ---------- Animação de botão (feedback) ---------- */
  function animateButton(el) {
    if (el && el.animate) {
      el.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(0.94)' },
        { transform: 'scale(1)' }
      ], {
        duration: 160,
        easing: 'ease-out'
      });
    } else if (el) {
      el.style.transform = 'scale(0.96)';
      setTimeout(() => el.style.transform = '', 140);
    }
  }

  /* ---------- Helpers ---------- */

  function updateScreen() {
    const maxChars = 28;
    let display = expression === '' ? '0' : expression;
    if (display.length > maxChars) {
      display = '…' + display.slice(-maxChars);
    }
    screen.textContent = display;
    // opcional: dar feedback visual breve
    screen.classList.remove('pulse');
    void screen.offsetWidth;
    screen.classList.add('pulse');
    setTimeout(() => screen.classList.remove('pulse'), 350);
  }

  function getCurrentNumberSegment(expr) {
    const parts = expr.split(/(?=[+\-*/X%])|(?<=[+\-*/X%])/g);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (!/^[+\-*/X%]$/.test(p)) {
        return p;
      }
    }
    return '';
  }

  function canAppendDecimal() {
    const current = getCurrentNumberSegment(expression);
    if (current.includes('.')) return false;
    return true;
  }

  /* ---------- Função robusta de avaliação (tratamento de %) - VERSÃO FINAL ---------- */
  function evaluateExpression(expr) {
    // aceita vírgula como decimal
    expr = expr.replace(/,/g, '.');

    // converte 'X' para '*'
    expr = expr.replace(/X/g, '*');

    // Normaliza espaços
    expr = expr.replace(/\s+/g, '');

    // Substituições seguras de porcentagem:
    // - trata (algo)% como ((...)/100)
    // - trata número% como (n/100)
    // Faz isso repetidamente até não haver mais '%'
    // Usa limite de iterações para evitar loop infinito
    let safeCount = 0;
    while (expr.includes('%') && safeCount < 60) {
      safeCount++;

      // 1) Caso: parêntese seguido de % => ( ... )%  => ((...)/100)
      const parenPercentMatch = expr.match(/\([^()]*\)%/);
      if (parenPercentMatch) {
        const match = parenPercentMatch[0]; // ex: "(1+2)%"
        const inner = match.slice(1, -2);   // remove '(' e ')%'
        expr = expr.replace(match, `(${inner}/100)`);
        continue;
      }

      // 2) Caso: número com decimal ou inteiro seguido de %
      const numPercentMatch = expr.match(/(\d+(\.\d+)?)%/);
      if (numPercentMatch) {
        const full = numPercentMatch[0]; // ex: "12.5%"
        const n = numPercentMatch[1];    // "12.5"
        expr = expr.replace(full, `(${n}/100)`);
        continue;
      }

      // fallback (remove % isolado transformando em /100)
      expr = expr.replace('%', '/100');
    }

    // ---- Inserir multiplicação explícita onde havia multiplicação implícita ----
    // 1) entre uma ) e uma (   => ")("  -> ")*("
    expr = expr.replace(/\)\s*\(/g, ')*(');

    // 2) entre uma ) e um dígito => ")\d" -> ")*\d"
    expr = expr.replace(/\)\s*(?=\d)/g, ')*');

    // 3) entre um dígito e uma ( => "\d(" -> "\d*("
    expr = expr.replace(/(\d)\s*\(/g, '$1*(');

    // 4) entre um ) e uma variável/identificador (não esperado) - já sanitizaremos depois

    // Após conversões, sanitiza: permite apenas dígitos, operadores, parênteses e ponto.
    if (/[^0-9+\-*/().\s]/.test(expr)) {
      throw new Error('Expressão contém caracteres inválidos após conversão de %');
    }

    // Remove operadores finais
    expr = expr.replace(/[+\-*/.]+$/g, '');

    // Avalia de forma controlada
    const result = Function(`"use strict"; return (${expr});`)();

    let value = result;
    if (Object.is(value, -0)) value = 0;
    if (typeof value === 'number' && !Number.isInteger(value)) {
      value = parseFloat(value.toPrecision(12));
    }
    return value;
  }

  function pushHistory(expr, result) {
    history.push({ expr: String(expr), result: String(result) });
    if (history.length > HISTORY_LIMIT) history.shift();
    renderHistory();
  }

  /* ---------- Operações sobre expressão ---------- */

  function appendNumber(num, el = null) {
    if (num === ',') num = '.';

    if (num === '.') {
      if (!canAppendDecimal()) return;
      const last = expression.slice(-1);
      if (expression === '' || /[+\-*/X%]/.test(last)) {
        expression += '0';
      }
      expression += '.';
    } else {
      expression += String(num);
    }
    if (el) animateButton(el);
    updateScreen();
  }

  function appendOperator(op, el = null) {
    const lastChar = expression.slice(-1);

    if (!expression && op !== '-') {
      return;
    }

    if (/[+\-*/X%]/.test(lastChar)) {
      expression = expression.slice(0, -1) + op;
    } else {
      expression += op;
    }
    if (el) animateButton(el);
    updateScreen();
  }

  function clearAll(el = null) {
    expression = '';
    if (el) animateButton(el);
    updateScreen();
  }

  function deleteLast(el = null) {
    expression = expression.slice(0, -1);
    if (el) animateButton(el);
    updateScreen();
  }

  function calculate(el = null) {
    if (el) animateButton(el);
    if (!expression) return;
    try {
      const result = evaluateExpression(expression);
      pushHistory(expression, result);
      expression = String(result);
      updateScreen();
    } catch (err) {
      const previous = screen.textContent;
      screen.textContent = 'Erro';
      console.error('Erro ao avaliar expressão:', err);
      setTimeout(() => {
        screen.textContent = previous === '' ? '0' : previous;
      }, 900);
    }
  }

  /* ---------- Listeners: botões na interface ---------- */

  numberButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const txt = btn.textContent.trim();
      appendNumber(txt, btn);
    });
  });

  operatorButtons.forEach(btn => {
    const id = btn.id;
    if (id === 'del' || id === 'clear' || id === 'mult' || id === 'division' || id === 'equal') {
      return;
    }
    btn.addEventListener('click', () => {
      const op = btn.textContent.trim();
      appendOperator(op, btn);
    });
  });

  if (btnClear) btnClear.addEventListener('click', (e) => clearAll(e.currentTarget));
  if (btnDel) btnDel.addEventListener('click', (e) => deleteLast(e.currentTarget));
  if (btnMult) btnMult.addEventListener('click', (e) => appendOperator('X', e.currentTarget));
  if (btnDivision) btnDivision.addEventListener('click', (e) => appendOperator('/', e.currentTarget));
  if (btnEqual) btnEqual.addEventListener('click', (e) => calculate(e.currentTarget));

  /* ---------- Suporte teclado ---------- */
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (/^[0-9]$/.test(key)) {
      appendNumber(key);
      e.preventDefault();
      return;
    }

    if (key === '.' || key === ',') {
      appendNumber('.', null);
      e.preventDefault();
      return;
    }

    if (key === '+' || key === '-' || key === '/' || key === '*') {
      const opToInsert = key === '*' ? 'X' : key;
      appendOperator(opToInsert);
      e.preventDefault();
      return;
    }

    if (key === '%') {
      appendOperator('%');
      e.preventDefault();
      return;
    }

    if (key === 'Enter' || key === '=') {
      calculate();
      e.preventDefault();
      return;
    }

    if (key === 'Backspace') {
      deleteLast();
      e.preventDefault();
      return;
    }

    if (key === 'Escape') {
      clearAll();
      e.preventDefault();
      return;
    }
  });

  // Inicializar tela e histórico
  updateScreen();
  renderHistory();
});
