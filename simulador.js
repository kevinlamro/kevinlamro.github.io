document.getElementById('paramA').addEventListener('input', function() {
    document.getElementById('valueA').textContent = this.value;
});

document.getElementById('paramB').addEventListener('input', function() {
    document.getElementById('valueB').textContent = this.value;
});

document.getElementById('paramC').addEventListener('input', function() {
    document.getElementById('valueC').textContent = this.value;
});

function potencia(t, a, b, c) {
    return a * t * t + b * t + c;
}

function calcularEnergia(T, a, b, c) {
    return (a / 3) * Math.pow(T, 3) + (b / 2) * Math.pow(T, 2) + c * T;
}

function cargarPreset(tipo) {
    let a, b, c;
    
    switch(tipo) {
        case 'documento':
            a = -0.43;
            b = 11.54;
            c = 20.35;
            break;
        case 'eficiente':
            a = -0.25;
            b = 8.0;
            c = 15;
            break;
        case 'intensivo':
            a = -0.60;
            b = 15.0;
            c = 30;
            break;
    }

    document.getElementById('paramA').value = a;
    document.getElementById('paramB').value = b;
    document.getElementById('paramC').value = c;
    document.getElementById('valueA').textContent = a;
    document.getElementById('valueB').textContent = b;
    document.getElementById('valueC').textContent = c;

    calcular();
}

function calcular() {
    const a = parseFloat(document.getElementById('paramA').value);
    const b = parseFloat(document.getElementById('paramB').value);
    const c = parseFloat(document.getElementById('paramC').value);
    const periodo = parseFloat(document.getElementById('periodo').value);
    const tarifa = parseFloat(document.getElementById('tarifa').value);

    document.getElementById('formulaA').textContent = a.toFixed(2);
    document.getElementById('formulaB').textContent = b.toFixed(2);
    document.getElementById('formulaC').textContent = c.toFixed(2);

    const numPuntos = Math.min(periodo * 10, 500);
    const tiempo = [];
    const potenciaValores = [];
    let potenciaMaxima = 0;
    let sumaPotencia = 0;
    let tMaximo = 0;

    for (let i = 0; i <= numPuntos; i++) {
        const t = (periodo * i) / numPuntos;
        const p = potencia(t, a, b, c);
        tiempo.push(t);
        potenciaValores.push(Math.max(0, p));
        if (p > potenciaMaxima) {
            potenciaMaxima = p;
            tMaximo = t;
        }
        sumaPotencia += Math.max(0, p);
    }

    const potenciaPromedio = sumaPotencia / (numPuntos + 1);
    const energiaWh = calcularEnergia(periodo, a, b, c);
    const energiaKWh = energiaWh / 1000;
    const costo = energiaKWh * tarifa;

    document.getElementById('energiaTotal').textContent = energiaKWh.toFixed(3);
    document.getElementById('costoTotal').textContent = '$' + costo.toFixed(2);
    document.getElementById('potenciaProm').textContent = Math.max(0, potenciaPromedio).toFixed(1);
    document.getElementById('potenciaMax').textContent = Math.max(0, potenciaMaxima).toFixed(1);

    // Tabla de costos
    const periodos = [
        { nombre: 'Día (24h)', horas: 24 },
        { nombre: 'Semana (168h)', horas: 168 },
        { nombre: 'Mes (720h)', horas: 720 },
        { nombre: 'Año (8760h)', horas: 8760 }
    ];

    let tablaHTML = '';
    periodos.forEach(p => {
        const energiaP = (calcularEnergia(24, a, b, c) / 1000) * (p.horas / 24);
        const costoP = energiaP * tarifa;
        tablaHTML += `
            <tr>
                <td>${p.nombre}</td>
                <td>${p.horas}</td>
                <td>${energiaP.toFixed(2)}</td>
                <td>$${costoP.toFixed(2)}</td>
            </tr>
        `;
    });
    document.getElementById('tablaCostos').innerHTML = tablaHTML;

    // Gráfica
    const trace1 = {
        x: tiempo,
        y: potenciaValores,
        type: 'scatter',
        mode: 'lines',
        name: 'Potencia P(t)',
        line: {
            color: '#34495e',
            width: 3
        },
        fill: 'tozeroy',
        fillcolor: 'rgba(52, 73, 94, 0.2)'
    };

    const layout = {
        title: {
            text: `Consumo de Potencia durante ${periodo} horas`,
            font: { size: 16, color: '#2c3e50', family: 'Segoe UI' }
        },
        xaxis: {
            title: 'Tiempo (horas)',
            gridcolor: '#e0e0e0',
            showline: true,
            linecolor: '#bbb'
        },
        yaxis: {
            title: 'Potencia (W)',
            gridcolor: '#e0e0e0',
            showline: true,
            linecolor: '#bbb'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: 'white',
        margin: { t: 50, r: 30, b: 50, l: 60 },
        showlegend: false
    };

    Plotly.newPlot('grafica', [trace1], layout, {responsive: true});
}

window.onload = function() {
    calcular();
};
