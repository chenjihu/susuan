class ArithmeticGenerator {
    constructor() {
        this.settings = {};
        this.initEventListeners();
    }

    initEventListeners() {
        document.getElementById('generateBtn').addEventListener('click', () => this.generate());
        document.getElementById('printBtn').addEventListener('click', () => window.print());
    }

    getSettings() {
        return {
            operations: {
                add: document.getElementById('enableAdd').checked,
                subtract: document.getElementById('enableSubtract').checked,
                multiply: document.getElementById('enableMultiply').checked,
                divide: document.getElementById('enableDivide').checked
            },
            mixedAddSub: document.getElementById('mixedAddSub').checked,
            allowNegative: document.getElementById('allowNegative').checked,
            fillBlank: document.getElementById('fillBlank').checked,
            ranges: {
                add: {
                    num1: [parseInt(document.getElementById('add1Min').value), parseInt(document.getElementById('add1Max').value)],
                    num2: [parseInt(document.getElementById('add2Min').value), parseInt(document.getElementById('add2Max').value)]
                },
                subtract: {
                    minuend: [parseInt(document.getElementById('subMinuendMin').value), parseInt(document.getElementById('subMinuendMax').value)],
                    subtrahend: [parseInt(document.getElementById('subSubtrahendMin').value), parseInt(document.getElementById('subSubtrahendMax').value)]
                },
                multiply: {
                    multiplicand: [parseInt(document.getElementById('mulMultiplicandMin').value), parseInt(document.getElementById('mulMultiplicandMax').value)],
                    multiplier: [parseInt(document.getElementById('mulMultiplierMin').value), parseInt(document.getElementById('mulMultiplierMax').value)]
                },
                divide: {
                    dividend: [parseInt(document.getElementById('divDividendMin').value), parseInt(document.getElementById('divDividendMax').value)],
                    divisor: [parseInt(document.getElementById('divDivisorMin').value), parseInt(document.getElementById('divDivisorMax').value)],
                    noRemainder: document.getElementById('divNoRemainder').checked
                }
            },
            layout: {
                problemsPerPage: parseInt(document.getElementById('problemsPerPage').value),
                sectionsPerPage: parseInt(document.getElementById('sectionsPerPage').value),
                totalPages: parseInt(document.getElementById('totalPages').value)
            }
        };
    }

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    generateAddition() {
        const { num1, num2 } = this.settings.ranges.add;
        const a = this.randomInt(num1[0], num1[1]);
        const b = this.randomInt(num2[0], num2[1]);
        return { num1: a, num2: b, operator: '+', result: a + b };
    }

    generateSubtraction() {
        const { minuend, subtrahend } = this.settings.ranges.subtract;
        let a = this.randomInt(minuend[0], minuend[1]);
        let b = this.randomInt(subtrahend[0], subtrahend[1]);
        
        if (!this.settings.allowNegative && b > a) {
            [a, b] = [b, a];
        }
        
        return { num1: a, num2: b, operator: '-', result: a - b };
    }

    generateMultiplication() {
        const { multiplicand, multiplier } = this.settings.ranges.multiply;
        const a = this.randomInt(multiplicand[0], multiplicand[1]);
        const b = this.randomInt(multiplier[0], multiplier[1]);
        return { num1: a, num2: b, operator: '×', result: a * b };
    }

    generateDivision() {
        const { dividend, divisor, noRemainder } = this.settings.ranges.divide;
        
        if (noRemainder) {
            const b = this.randomInt(divisor[0], divisor[1]);
            if (b === 0) return this.generateDivision();
            
            const quotient = this.randomInt(
                Math.ceil(dividend[0] / b),
                Math.floor(dividend[1] / b)
            );
            const a = b * quotient;
            
            return { num1: a, num2: b, operator: '÷', result: quotient };
        } else {
            const a = this.randomInt(dividend[0], dividend[1]);
            const b = this.randomInt(divisor[0], divisor[1]);
            if (b === 0) return this.generateDivision();
            
            return { num1: a, num2: b, operator: '÷', result: Math.floor(a / b) };
        }
    }

    generateMixedAddSub() {
        const { num1, num2 } = this.settings.ranges.add;
        const a = this.randomInt(num1[0], num1[1]);
        const b = this.randomInt(num2[0], num2[1]);
        const c = this.randomInt(num2[0], num2[1]);
        
        const op1 = Math.random() < 0.5 ? '+' : '-';
        const op2 = Math.random() < 0.5 ? '+' : '-';
        
        let result = a;
        if (op1 === '+') result += b;
        else result -= b;
        
        if (op2 === '+') result += c;
        else result -= c;
        
        if (!this.settings.allowNegative && result < 0) {
            return this.generateMixedAddSub();
        }
        
        return {
            num1: a,
            num2: b,
            num3: c,
            operator1: op1,
            operator2: op2,
            result: result,
            isMixed: true
        };
    }

    generateProblem() {
        const availableOps = [];
        
        if (this.settings.mixedAddSub && this.settings.operations.add && this.settings.operations.subtract) {
            availableOps.push('mixed');
        } else {
            if (this.settings.operations.add) availableOps.push('add');
            if (this.settings.operations.subtract) availableOps.push('subtract');
            if (this.settings.operations.multiply) availableOps.push('multiply');
            if (this.settings.operations.divide) availableOps.push('divide');
        }
        
        const opType = availableOps[Math.floor(Math.random() * availableOps.length)];
        
        let problem;
        switch (opType) {
            case 'add': problem = this.generateAddition(); break;
            case 'subtract': problem = this.generateSubtraction(); break;
            case 'multiply': problem = this.generateMultiplication(); break;
            case 'divide': problem = this.generateDivision(); break;
            case 'mixed': problem = this.generateMixedAddSub(); break;
        }
        
        return problem;
    }

    formatProblem(problem, index) {
        if (!problem) return '';
        
        const itemClass = problem.isMixed ? 'problem-item problem-item-mixed' : 'problem-item';
        let html = `<div class="${itemClass}"><span class="problem-number">●</span> `;
        
        if (problem.isMixed) {
            if (this.settings.fillBlank) {
                const blankPos = Math.floor(Math.random() * 4);
                if (blankPos === 0) {
                    html += `<span class="blank"></span> ${problem.operator1} ${problem.num2} ${problem.operator2} ${problem.num3} = ${problem.result}`;
                } else if (blankPos === 1) {
                    html += `${problem.num1} ${problem.operator1} <span class="blank"></span> ${problem.operator2} ${problem.num3} = ${problem.result}`;
                } else if (blankPos === 2) {
                    html += `${problem.num1} ${problem.operator1} ${problem.num2} ${problem.operator2} <span class="blank"></span> = ${problem.result}`;
                } else {
                    html += `${problem.num1} ${problem.operator1} ${problem.num2} ${problem.operator2} ${problem.num3} = <span class="blank"></span>`;
                }
            } else {
                html += `${problem.num1} ${problem.operator1} ${problem.num2} ${problem.operator2} ${problem.num3} = <span class="blank"></span>`;
            }
        } else {
            if (this.settings.fillBlank) {
                const blankPos = Math.floor(Math.random() * 3);
                if (blankPos === 0) {
                    html += `<span class="blank"></span> ${problem.operator} ${problem.num2} = ${problem.result}`;
                } else if (blankPos === 1) {
                    html += `${problem.num1} ${problem.operator} <span class="blank"></span> = ${problem.result}`;
                } else {
                    html += `${problem.num1} ${problem.operator} ${problem.num2} = <span class="blank"></span>`;
                }
            } else {
                html += `${problem.num1} ${problem.operator} ${problem.num2} = <span class="blank"></span>`;
            }
        }
        
        html += '</div>';
        return html;
    }

    problemToString(problem) {
        if (problem.isMixed) {
            return `${problem.num1}${problem.operator1}${problem.num2}${problem.operator2}${problem.num3}`;
        }
        return `${problem.num1}${problem.operator}${problem.num2}`;
    }

    generateUniqueProblem(usedProblems, sameNumberSubtractionCount, maxAttempts = 50) {
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const problem = this.generateProblem();
            const problemKey = this.problemToString(problem);
            
            if (usedProblems.has(problemKey)) {
                continue;
            }
            
            if (problem.operator === '-' && problem.num1 === problem.num2) {
                if (sameNumberSubtractionCount.total >= 2) {
                    continue;
                }
                const sameSubKey = `same-${problem.num1}`;
                if (sameNumberSubtractionCount.used.has(sameSubKey)) {
                    continue;
                }
                sameNumberSubtractionCount.used.add(sameSubKey);
                sameNumberSubtractionCount.total++;
            }
            
            usedProblems.add(problemKey);
            return problem;
        }
        
        return this.generateProblem();
    }

    generate() {
        this.settings = this.getSettings();
        
        const hasOperation = this.settings.operations.add || 
                           this.settings.operations.subtract || 
                           this.settings.operations.multiply || 
                           this.settings.operations.divide;
        
        if (!hasOperation) {
            alert('请至少选择一种运算类型！');
            return;
        }
        
        const { problemsPerPage, sectionsPerPage, totalPages } = this.settings.layout;
        
        const printArea = document.getElementById('printArea');
        printArea.innerHTML = '';
        
        for (let page = 0; page < totalPages; page++) {
            const pageDiv = document.createElement('div');
            pageDiv.className = page === totalPages - 1 ? 'page page-last' : 'page';
            
            const usedProblems = new Set();
            const sameNumberSubtractionCount = { total: 0, used: new Set() };
            const problemsPerSection = Math.floor(problemsPerPage / sectionsPerPage);
            
            for (let section = 0; section < sectionsPerPage; section++) {
                const sectionDiv = document.createElement('div');
                sectionDiv.className = 'section-block';
                
                const header = document.createElement('div');
                header.className = 'section-header';
                header.innerHTML = `第 ${section + 1} 部分 &nbsp;&nbsp;&nbsp; 日期：<span class="date-blank"></span>`;
                sectionDiv.appendChild(header);
                
                const problemsGrid = document.createElement('div');
                problemsGrid.className = 'problems-grid';
                
                for (let i = 0; i < problemsPerSection; i++) {
                    const problem = this.generateUniqueProblem(usedProblems, sameNumberSubtractionCount);
                    const problemIndex = section * problemsPerSection + i + 1;
                    problemsGrid.innerHTML += this.formatProblem(problem, problemIndex);
                }
                
                sectionDiv.appendChild(problemsGrid);
                pageDiv.appendChild(sectionDiv);
            }
            
            printArea.appendChild(pageDiv);
        }
    }
}

const generator = new ArithmeticGenerator();
