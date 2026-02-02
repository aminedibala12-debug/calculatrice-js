document.addEventListener('DOMContentLoaded', () => {
    const expressionDiv = document.querySelector('.expression');
    const resultDiv = document.querySelector('.result');
    const buttons = document.querySelectorAll('.btn');
    const historyIcon = document.querySelector('.history-icon');
    const historyPanel = document.querySelector('.history-panel');
    const historyList = document.querySelector('.history-list');
    
    let currentExpression = '';
    let lastResult = '';
    let isEvaluated = false;

    // Initialisation de l'affichage
    resultDiv.textContent = '0';

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.textContent;

            if (value === 'AC') {
                clearAll();
            } else if (value === '⌫') {
                backspace();
            } else if (value === '=') {
                evaluate();
            } else if (value === '()') {
                handleParentheses();
            } else {
                handleInput(value);
            }
        });
    });

    function clearAll() {
        currentExpression = '';
        lastResult = '';
        isEvaluated = false;
        updateDisplay();
    }

    function backspace() {
        if (isEvaluated) {
            currentExpression = '';
            isEvaluated = false;
        } else {
            currentExpression = currentExpression.slice(0, -1);
        }
        updateDisplay();
    }

    function handleInput(value) {
        if (isEvaluated) {
            // Si on tape un chiffre après un résultat, on recommence
            if (!isNaN(value) || value === '.') {
                currentExpression = value;
            } else {
                // Si on tape un opérateur, on continue avec le résultat précédent
                currentExpression = lastResult + formatOperator(value);
            }
            isEvaluated = false;
        } else {
            currentExpression += formatOperator(value);
        }
        updateDisplay();
    }

    function formatOperator(val) {
        if (val === 'x') return '*';
        if (val === '÷') return '/';
        return val;
    }

    function handleParentheses() {
        const openCount = (currentExpression.match(/\(/g) || []).length;
        const closeCount = (currentExpression.match(/\)/g) || []).length;
        
        if (openCount > closeCount && (!isNaN(currentExpression.slice(-1)) || currentExpression.slice(-1) === ')')) {
            currentExpression += ')';
        } else {
            currentExpression += '(';
        }
        updateDisplay();
    }

    function updateDisplay() {
        // Remplacer les opérateurs pour l'affichage visuel
        let displayExpr = currentExpression
            .replace(/\*/g, ' x ')
            .replace(/\//g, ' ÷ ')
            .replace(/\+/g, ' + ')
            .replace(/-/g, ' - ');
        
        expressionDiv.textContent = displayExpr;
        if (!isEvaluated) {
            resultDiv.textContent = currentExpression === '' ? '0' : '';
        }
    }

    function evaluate() {
        if (currentExpression === '') return;
        
        try {
            // Remplacer % par /100 pour le calcul
            let calcExpr = currentExpression.replace(/%/g, '/100');
            
            // Utilisation de Function au lieu de eval pour un peu plus de sécurité
            const result = new Function('return ' + calcExpr)();
            
            lastResult = Number.isInteger(result) ? result.toString() : result.toFixed(4).replace(/\.?0+$/, '');
            
            // Sauvegarder dans l'historique avant de changer l'état
            saveToHistory(currentExpression, lastResult);
            
            resultDiv.textContent = lastResult;
            isEvaluated = true;
        } catch (error) {
            resultDiv.textContent = 'Erreur';
            setTimeout(clearAll, 1500);
        }
    }

    // --- Gestion de l'historique ---

    function saveToHistory(expr, res) {
        let history = JSON.parse(localStorage.getItem('calcHistory')) || [];
        
        // Formater l'expression pour l'historique
        let formattedExpr = expr.replace(/\*/g, 'x').replace(/\//g, '÷');
        
        const newItem = { expression: formattedExpr, result: res };
        
        // Ajouter au début
        history.unshift(newItem);
        
        // Garder seulement les 3 derniers
        history = history.slice(0, 3);
        
        localStorage.setItem('calcHistory', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        const history = JSON.parse(localStorage.getItem('calcHistory')) || [];
        historyList.innerHTML = '';
        
        history.forEach(item => {
            const li = document.createElement('li');
            li.className = 'history-item';
            li.innerHTML = `
                <div class="history-expr">${item.expression}</div>
                <div class="history-res">${item.result}</div>
            `;
            historyList.appendChild(li);
        });
    }

    historyIcon.addEventListener('click', () => {
        renderHistory();
        historyPanel.classList.add('active');
    });

    // Fermer l'historique en cliquant n'importe où sur le panel
    historyPanel.addEventListener('click', () => {
        historyPanel.classList.remove('active');
    });

    // Initialiser l'historique au chargement
    renderHistory();
});
