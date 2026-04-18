<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Round Robin Scheduler</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .container {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            max-width: 1200px;
            width: 100%;
            backdrop-filter: blur(10px);
        }

        h1 {
            text-align: center;
            color: #667eea;
            margin-bottom: 10px;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
        }

        .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 30px;
            font-size: 1.1em;
        }

        .input-section {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            padding: 30px;
            border-radius: 15px;
            margin-bottom: 30px;
        }

        .form-group {
            margin-bottom: 20px;
        }

        label {
            display: block;
            margin-bottom: 8px;
            color: #333;
            font-weight: 600;
        }

        input[type="number"] {
            width: 100%;
            padding: 12px;
            border: 2px solid #ddd;
            border-radius: 8px;
            font-size: 16px;
            transition: all 0.3s;
        }

        input[type="number"]:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .process-inputs {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }

        .process-card {
            background: white;
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .process-card h3 {
            color: #667eea;
            margin-bottom: 10px;
            font-size: 1.1em;
        }

        .process-card input {
            margin-bottom: 10px;
        }

        .btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 40px;
            border: none;
            border-radius: 10px;
            font-size: 18px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            display: block;
            margin: 20px auto;
        }

        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .btn:active {
            transform: translateY(0);
        }

        .results {
            display: none;
        }

        .results.show {
            display: block;
        }

        .gantt-chart {
            background: white;
            padding: 20px;
            border-radius: 15px;
            margin-bottom: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .gantt-chart h2 {
            color: #667eea;
            margin-bottom: 20px;
        }

        .gantt-timeline {
            display: flex;
            margin-bottom: 10px;
            overflow-x: auto;
        }

        .gantt-block {
            padding: 15px;
            text-align: center;
            color: white;
            font-weight: 600;
            border-right: 2px solid white;
            min-width: 60px;
            transition: all 0.3s;
        }

        .gantt-block:hover {
            transform: scale(1.05);
            z-index: 10;
        }

        .time-labels {
            display: flex;
            margin-top: 5px;
        }

        .time-label {
            min-width: 60px;
            text-align: center;
            font-size: 12px;
            color: #666;
            font-weight: 600;
        }

        .results-table {
            background: white;
            padding: 20px;
            border-radius: 15px;
            margin-bottom: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 15px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            font-weight: 600;
        }

        tr:hover {
            background: #f5f7fa;
        }

        .averages {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            padding: 30px;
            border-radius: 15px;
            color: white;
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
        }

        .avg-box {
            text-align: center;
        }

        .avg-box h3 {
            font-size: 1.2em;
            margin-bottom: 10px;
            opacity: 0.9;
        }

        .avg-box p {
            font-size: 2.5em;
            font-weight: 700;
        }

        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .results.show > * {
            animation: fadeIn 0.5s ease-out;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>⚙️ Round Robin Scheduler</h1>
        <p class="subtitle">CPU Scheduling Simulator with Time Quantum</p>

        <div class="input-section">
            <div class="form-group">
                <label for="numProcesses">Number of Processes:</label>
                <input type="number" id="numProcesses" min="1" max="10" value="4" placeholder="Enter number of processes (1-10)">
            </div>

            <div class="form-group">
                <label for="timeQuantum">Time Quantum:</label>
                <input type="number" id="timeQuantum" min="1" value="2" placeholder="Enter time quantum">
            </div>

            <button class="btn" onclick="generateProcessInputs()">Generate Process Inputs</button>

            <div id="processInputs" class="process-inputs"></div>

            <button class="btn" id="calculateBtn" style="display: none;" onclick="calculate()">Calculate Schedule</button>
        </div>

        <div class="results" id="results">
            <div class="gantt-chart">
                <h2>📊 Gantt Chart</h2>
                <div class="gantt-timeline" id="ganttTimeline"></div>
                <div class="time-labels" id="timeLabels"></div>
            </div>

            <div class="results-table">
                <h2 style="color: #667eea; margin-bottom: 20px;">📋 Process Details</h2>
                <table id="resultsTable">
                    <thead>
                        <tr>
                            <th>Process</th>
                            <th>Arrival Time</th>
                            <th>Burst Time</th>
                            <th>Completion Time</th>
                            <th>Turnaround Time</th>
                            <th>Waiting Time</th>
                        </tr>
                    </thead>
                    <tbody id="tableBody"></tbody>
                </table>
            </div>

            <div class="averages">
                <div class="avg-box">
                    <h3>Average Turnaround Time</h3>
                    <p id="avgTAT">0</p>
                </div>
                <div class="avg-box">
                    <h3>Average Waiting Time</h3>
                    <p id="avgWT">0</p>
                </div>
            </div>
        </div>
    </div>

    <script>
        const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#a8edea'];

        function generateProcessInputs() {
            const num = parseInt(document.getElementById('numProcesses').value);
            const container = document.getElementById('processInputs');
            container.innerHTML = '';

            if (num < 1 || num > 10) {
                alert('Please enter a number between 1 and 10');
                return;
            }

            for (let i = 0; i < num; i++) {
                const card = document.createElement('div');
                card.className = 'process-card';
                card.innerHTML = `
                    <h3>Process P${i + 1}</h3>
                    <input type="number" id="arrival${i}" placeholder="Arrival Time" min="0" value="${i}">
                    <input type="number" id="burst${i}" placeholder="Burst Time" min="1" value="${Math.floor(Math.random() * 8) + 2}">
                `;
                container.appendChild(card);
            }

            document.getElementById('calculateBtn').style.display = 'block';
        }

        function calculate() {
            const num = parseInt(document.getElementById('numProcesses').value);
            const quantum = parseInt(document.getElementById('timeQuantum').value);

            if (quantum < 1) {
                alert('Time quantum must be at least 1');
                return;
            }

            const processes = [];
            for (let i = 0; i < num; i++) {
                const arrival = parseInt(document.getElementById(`arrival${i}`).value);
                const burst = parseInt(document.getElementById(`burst${i}`).value);
                
                if (isNaN(arrival) || isNaN(burst) || burst < 1) {
                    alert(`Please enter valid values for Process P${i + 1}`);
                    return;
                }

                processes.push({
                    id: `P${i + 1}`,
                    arrival,
                    burst,
                    remaining: burst,
                    completion: 0,
                    turnaround: 0,
                    waiting: 0,
                    color: colors[i % colors.length]
                });
            }

            // Sort by arrival time
            processes.sort((a, b) => a.arrival - b.arrival);

            const queue = [];
            const gantt = [];
            let currentTime = 0;
            let completed = 0;
            let idx = 0;

            // Add first process to queue
            while (idx < processes.length && processes[idx].arrival <= currentTime) {
                queue.push(processes[idx]);
                idx++;
            }

            while (completed < num) {
                if (queue.length === 0) {
                    // No process available, jump to next arrival
                    if (idx < processes.length) {
                        currentTime = processes[idx].arrival;
                        queue.push(processes[idx]);
                        idx++;
                    }
                    continue;
                }

                const process = queue.shift();
                const execTime = Math.min(quantum, process.remaining);
                
                gantt.push({
                    process: process.id,
                    start: currentTime,
                    end: currentTime + execTime,
                    color: process.color
                });

                currentTime += execTime;
                process.remaining -= execTime;

                // Add newly arrived processes
                while (idx < processes.length && processes[idx].arrival <= currentTime) {
                    queue.push(processes[idx]);
                    idx++;
                }

                if (process.remaining > 0) {
                    queue.push(process);
                } else {
                    process.completion = currentTime;
                    process.turnaround = process.completion - process.arrival;
                    process.waiting = process.turnaround - process.burst;
                    completed++;
                }
            }

            displayResults(processes, gantt);
        }

        function displayResults(processes, gantt) {
            // Sort by process ID for display
            processes.sort((a, b) => a.id.localeCompare(b.id));

            // Gantt Chart
            const timeline = document.getElementById('ganttTimeline');
            const labels = document.getElementById('timeLabels');
            timeline.innerHTML = '';
            labels.innerHTML = '';

            gantt.forEach(block => {
                const div = document.createElement('div');
                div.className = 'gantt-block';
                div.style.background = block.color;
                div.textContent = block.process;
                div.style.flex = block.end - block.start;
                timeline.appendChild(div);
            });

            // Time labels
            const times = [gantt[0].start];
            gantt.forEach(block => times.push(block.end));
            times.forEach(time => {
                const label = document.createElement('div');
                label.className = 'time-label';
                label.textContent = time;
                label.style.flex = 1;
                labels.appendChild(label);
            });

            // Table
            const tbody = document.getElementById('tableBody');
            tbody.innerHTML = '';
            
            let totalTAT = 0;
            let totalWT = 0;

            processes.forEach(p => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td><strong>${p.id}</strong></td>
                    <td>${p.arrival}</td>
                    <td>${p.burst}</td>
                    <td>${p.completion}</td>
                    <td>${p.turnaround}</td>
                    <td>${p.waiting}</td>
                `;
                totalTAT += p.turnaround;
                totalWT += p.waiting;
            });

            // Averages
            document.getElementById('avgTAT').textContent = (totalTAT / processes.length).toFixed(2);
            document.getElementById('avgWT').textContent = (totalWT / processes.length).toFixed(2);

            document.getElementById('results').classList.add('show');
        }

        // Initialize with default values
        window.onload = () => generateProcessInputs();
    </script>
</body>
</html>