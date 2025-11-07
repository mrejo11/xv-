let attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords')) || [];
let allNames = JSON.parse(localStorage.getItem('allNames')) || []; // لیست نام‌های ذخیره شده

function addRecord() {
    const name = document.getElementById('employeeName').value.trim();
    const id = document.getElementById('employeeId').value.trim();
    const dept = document.getElementById('department').value.trim();

    if (!name || !id || !dept) {
        alert('لطفاً تمام فیلدها را پر کنید.');
        return;
    }

    // ذخیره نام در لیست نام‌ها اگر قبلاً نبوده
    if (!allNames.includes(name)) {
        allNames.push(name);
        localStorage.setItem('allNames', JSON.stringify(allNames));
    }

    const now = new Date();
    const date = now.toLocaleDateString('fa-IR');
    const time = now.toLocaleTimeString('fa-IR');

    const record = {
        id: Date.now(),
        name,
        employeeId: id,
        department: dept,
        date,
        entryTime: time,
        exitTime: '-'
    };

    attendanceRecords.push(record);
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    renderTable();
    clearForm();
}

function clearForm() {
    document.getElementById('employeeName').value = '';
    document.getElementById('employeeId').value = '';
    document.getElementById('department').value = '';
    document.getElementById('suggestions').style.display = 'none';
}

function showSuggestions() {
    const input = document.getElementById('employeeName').value.toLowerCase();
    const suggestionsDiv = document.getElementById('suggestions');
    suggestionsDiv.innerHTML = '';

    if (input.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }

    const filtered = allNames.filter(name => name.toLowerCase().includes(input));

    if (filtered.length > 0) {
        filtered.forEach(name => {
            const div = document.createElement('div');
            div.textContent = name;
            div.onclick = () => {
                document.getElementById('employeeName').value = name;
                suggestionsDiv.style.display = 'none';
            };
            suggestionsDiv.appendChild(div);
        });
        suggestionsDiv.style.display = 'block';
    } else {
        suggestionsDiv.style.display = 'none';
    }
}

document.getElementById('employeeName').addEventListener('input', showSuggestions);

function renderTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';

    attendanceRecords.forEach(record => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${record.name}</td>
            <td>${record.employeeId}</td>
            <td>${record.department}</td>
            <td>${record.date}</td>
            <td>${record.entryTime}</td>
            <td>${record.exitTime}</td>
            <td>
                <button class="edit" onclick="markExit(${record.id})">ثبت خروج</button>
                <button class="delete" onclick="deleteRecord(${record.id})">حذف</button>
            </td>
        `;

        tbody.appendChild(row);
    });
}

function markExit(id) {
    const record = attendanceRecords.find(r => r.id === id);
    if (record && record.exitTime === '-') {
        const now = new Date();
        record.exitTime = now.toLocaleTimeString('fa-IR');
        localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
        renderTable();
    }
}

function deleteRecord(id) {
    attendanceRecords = attendanceRecords.filter(r => r.id !== id);
    localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    renderTable();
}

function searchTable() {
    const input = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#tableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(input) ? '' : 'none';
    });
}

document.getElementById('searchInput').addEventListener('input', searchTable);

function printTable() {
    const printContent = document.getElementById('attendanceTable').outerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = `
        <h1>گزارش حضور و غیاب</h1>
        ${printContent}
    `;
    window.print();
    document.body.innerHTML = originalContent;
    location.reload();
}

function exportToExcel() {
    let csv = 'نام,کد پرسنلی,بخش,تاریخ,ساعت ورود,ساعت خروج\n';
    attendanceRecords.forEach(record => {
        csv += `"${record.name}","${record.employeeId}","${record.department}","${record.date}","${record.entryTime}","${record.exitTime}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "attendance_report.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Load table on page load
renderTable();