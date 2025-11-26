// /* --------------------------------------------------------
//    🔧 FUNCIONES PARA ARREGLAR EL PROBLEMA DE LAS FECHAS
//    -------------------------------------------------------- */

// // Formatea fechas en YYYY-MM-DD sin usar UTC
// function formatDateLocal(date) {
//     const y = date.getFullYear();
//     const m = String(date.getMonth() + 1).padStart(2, "0");
//     const d = String(date.getDate()).padStart(2, "0");
//     return `${y}-${m}-${d}`;
// }

// // Convierte YYYY-MM-DD → DD-MM-YYYY
// function formatDateDisplay(isoDate) {
//     const [y, m, d] = isoDate.split("-");
//     return `${d}-${m}-${y}`;
// }

// function formatDateForAPI(displayDate) {
//     const [d, m, y] = displayDate.split("-");
//     return `${y}-${m}-${d}`;
// }

// function getShiftDisplay(name) {
//     const n = name.toLowerCase();

//     if (n.includes("mañana")) {
//         return {
//             text: "M",
//             colorClasses: "",
//             customStyle: "background:#FFF699; color:#71685C;"
//         };
//     }

//     if (n.includes("tarde")) {
//         return {
//             text: "T",
//             colorClasses: "",
//             customStyle: "background:#F499C2; color:#6A0A34;"
//         };
//     }

//     if (n.includes("noche")) {
//         return {
//             text: "N",
//             colorClasses: "",
//             customStyle: "background:#7DCCC9; color:#096263;"
//         };
//     }

//     if (n.includes("central")) {
//         return {
//             text: "C",
//             colorClasses: "",
//             customStyle: "background:#6ECFF6; color:#393578;"
//         };
//     }

//     if (n.includes("libre")) {
//         return {
//             text: "Libre",
//             colorClasses: "",
//             customStyle: "background:#999999; color:#F8F8F8;"
//         };
//     }

//     if (n.includes("vacaciones")) {
//         return {
//             text: "Vac",
//             colorClasses: "",
//             customStyle: "background:#F6977A; color:#7D210F;"
//         };
//     }

//     // fallback
//     return {
//         text: name,
//         colorClasses: "bg-gray-300 text-black",
//         customStyle: ""
//     };
// }

// /* ---------- CONFIG ------------- */
// const API_BASE = "https://gestor-de-turnos-kp3t.onrender.com";
// const API_URL = `${API_BASE}/shifts`;

// /* ---------- Estado y DOM ---------- */
// let allShifts = [];
// let currentDate = new Date();
// let globalDaysInMonth = 0;

// // IMPORTANTE: Al estar en un archivo externo, aseguramos que el DOM cargue antes
// // moviendo la selección de elementos dentro de initApp o asegurando que el script cargue al final.
// // De momento, lo mantenemos aquí pero el script en HTML debe ir al final del body.
// const monthYearDisplay = document.getElementById('monthYear');
// const calendarGrid = document.getElementById('calendarGrid');
// const modal = document.getElementById('shiftModal');
// const modalTitle = document.getElementById('modalTitle');
// const shiftForm = document.getElementById('shiftForm');
// const shiftDateInput = document.getElementById('shiftDate');
// const shiftOptionsContainer = document.getElementById('shiftOptionsContainer');
// const deleteButton = document.getElementById('deleteButton');
// const loadingSpinner = document.getElementById('loadingSpinner');
// const appContent = document.getElementById('appContent');

// document.addEventListener('DOMContentLoaded', initApp);

// function showApp() {
//     loadingSpinner.classList.add('hidden');
//     appContent.classList.remove('hidden');
// }

// async function initApp() {
//     try {
//         document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
//         document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
//         document.getElementById('closeModal').addEventListener('click', closeModal);
//         document.getElementById('cancelButton').addEventListener('click', closeModal);
//         shiftForm.addEventListener('submit', saveShift);
//         deleteButton.addEventListener('click', deleteDayShifts);
//         setupOptionButtons();

//         applyShiftColorsToButtons();

//         // Evitar interacción accidental con el campo de fecha
//         shiftDateInput.addEventListener('focus', (e) => { e.preventDefault(); shiftDateInput.blur(); });
//         shiftDateInput.addEventListener('mousedown', (e) => { e.preventDefault(); });
//         shiftDateInput.addEventListener('touchstart', (e) => { e.preventDefault(); });
//         shiftDateInput.addEventListener('click', (e) => { e.preventDefault(); });

//         await loadShifts();
//         showApp();
//         renderCalendar();

//         setInterval(loadShifts, 5000);

//     } catch (err) {
//         console.error("Init error:", err);
//         loadingSpinner.innerText =
//             "Error al cargar la app. Revisa consola. Asegúrate que el backend está corriendo en " + API_BASE;
//     }
// }

// async function loadShifts() {
//     try {
//         const res = await fetch(API_URL);

//         if (!res.ok) {
//             throw new Error(`Fallo al cargar la API: ${res.status} ${res.statusText}`);
//         }

//         const data = await res.json();
//         allShifts = data.items.map(i => ({
//             id: i.id,
//             date: i.date,
//             name: i.name
//         }));

//         renderCalendar();
//     } catch (err) {
//         console.error("Error al cargar datos del servidor:", err);
//         throw err;
//     }
// }

// async function createShift(record) {
//     const res = await fetch(API_URL, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(record)
//     });

//     if (!res.ok) throw new Error("Fallo al crear turno");
//     return res.json();
// }

// async function deleteShift(id) {
//     const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
//     if (!res.ok) throw new Error("Fallo al borrar turno");
//     return true;
// }

// /* --------------------------------------------------------
//     🔥 CALENDARIO
//    -------------------------------------------------------- */

// function renderCalendar() {
//     const year = currentDate.getFullYear();
//     const month = currentDate.getMonth();

//     monthYearDisplay.textContent = new Date(year, month).toLocaleDateString('es-ES', {
//         month: 'long',
//         year: 'numeric'
//     });

//     calendarGrid.innerHTML = '';

//     /* 1) Cabecera */
//     const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
//     weekDays.forEach(day => {
//         const cell = document.createElement('div');
//         cell.className = "text-center font-semibold text-gray-600 text-sm";
//         cell.textContent = day;
//         calendarGrid.appendChild(cell);
//     });

//     /* 2) Cálculo de días */
//     const firstDay = new Date(year, month, 1);
//     let wd = firstDay.getDay();
//     const startOffset = wd === 0 ? 6 : wd - 1;
//     const daysInMonth = new Date(year, month + 1, 0).getDate();

//     const prevMonth = new Date(year, month, 0);
//     const daysInPrevMonth = prevMonth.getDate();
//     const prevYear = prevMonth.getFullYear();
//     const prevMonthNum = prevMonth.getMonth();

//     const nextMonth = new Date(year, month + 1, 1);
//     const nextYear = nextMonth.getFullYear();
//     const nextMonthNum = nextMonth.getMonth();

//     /* 3) Renderizado */
//     let realIndex = 7;

//     // Días mes anterior
//     for (let i = 0; i < startOffset; i++) {
//         const day = daysInPrevMonth - startOffset + 1 + i;
//         calendarGrid.appendChild(createDayCell(prevYear, prevMonthNum, day, true, -1));
//     }

//     // Días mes actual
//     for (let day = 1; day <= daysInMonth; day++) {
//         const cell = createDayCell(year, month, day, false, realIndex);
//         calendarGrid.appendChild(cell);
//         realIndex++;
//     }

//     // Días mes siguiente
//     const totalUsed = startOffset + daysInMonth;
//     const remaining = 42 - totalUsed;
//     for (let day = 1; day <= remaining; day++) {
//         calendarGrid.appendChild(createDayCell(nextYear, nextMonthNum, day, true, -1));
//     }
// }

// function createDayCell(year, month, day, isOtherMonth = false, realIndex = null) {
//     const cell = document.createElement('div');
//     const date = new Date(year, month, day);
//     const dateString = formatDateLocal(date);

//     cell.classList.add(
//         "border", "border-gray-200", "relative", "hover:bg-blue-50",
//         "cursor-pointer", "transition-colors", "flex", "flex-col"
//     );

//     if (isOtherMonth) {
//         cell.classList.add("bg-gray-100", "opacity-40");
//     } else {
//         cell.classList.add("bg-white");

//         // 🔥 LÓGICA DE BORDES MEJORADA
//         if (realIndex !== null && realIndex !== -1) {
//             const daysInMonth = new Date(year, month + 1, 0).getDate();
//             const row = Math.floor(realIndex / 7);
//             const col = realIndex % 7;

//             // Calcular días adyacentes en la cuadrícula
//             const firstDay = new Date(year, month, 1);
//             let firstDayWeekday = firstDay.getDay();
//             const startOffset = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1;

//             // Posición en la cuadrícula (0-41)
//             const gridPosition = startOffset + (day - 1);
//             const gridRow = Math.floor(gridPosition / 7);
//             const gridCol = gridPosition % 7;

//             // Día anterior (izquierda)
//             const hasLeftDay = day > 1;
//             const leftDayGridPos = gridPosition - 1;
//             const leftDayIsSameMonth = hasLeftDay && leftDayGridPos >= startOffset && leftDayGridPos < startOffset + daysInMonth;

//             // Día siguiente (derecha)
//             const hasRightDay = day < daysInMonth;
//             const rightDayGridPos = gridPosition + 1;
//             const rightDayIsSameMonth = hasRightDay && rightDayGridPos >= startOffset && rightDayGridPos < startOffset + daysInMonth;

//             // Día superior
//             const topDayGridPos = gridPosition - 7;
//             const topDayIsSameMonth = topDayGridPos >= startOffset && topDayGridPos < startOffset + daysInMonth;

//             // Día inferior
//             const bottomDayGridPos = gridPosition + 7;
//             const bottomDayIsSameMonth = bottomDayGridPos >= startOffset && bottomDayGridPos < startOffset + daysInMonth;

//             // APLICAR BORDES SEGÚN LA LÓGICA ESPECÍFICA

//             // BORDE IZQUIERDO:
//             // - Si es lunes (columna 0) O
//             // - Si es primer día del mes O
//             // - Si el día a la izquierda NO es del mismo mes
//             if (gridCol === 0 || day === 1 || !leftDayIsSameMonth) {
//                 cell.style.borderLeft = "3px solid black";
//             }

//             // BORDE DERECHO:
//             // - Si es domingo (columna 6) O
//             // - Si es último día del mes O
//             // - Si el día a la derecha NO es del mismo mes
//             if (gridCol === 6 || day === daysInMonth || !rightDayIsSameMonth) {
//                 cell.style.borderRight = "3px solid black";
//             }

//             // BORDE SUPERIOR:
//             // - Si el día de arriba NO es del mismo mes
//             if (!topDayIsSameMonth) {
//                 cell.style.borderTop = "3px solid black";
//             }

//             // BORDE INFERIOR:
//             // - Si el día de abajo NO es del mismo mes
//             if (!bottomDayIsSameMonth) {
//                 cell.style.borderBottom = "3px solid black";
//             }
//         }
//     }

//     const today = new Date();
//     const isToday =
//         year === today.getFullYear() &&
//         month === today.getMonth() &&
//         day === today.getDate();

//     const dayNum = document.createElement('span');
//     dayNum.className = "font-medium text-sm";
//     dayNum.textContent = day;

//     if (isToday && !isOtherMonth) dayNum.classList.add("today-number");

//     const wrapper = document.createElement('div');
//     wrapper.className = "day-number-wrapper";
//     wrapper.appendChild(dayNum);

//     const shiftsContainer = document.createElement('div');
//     shiftsContainer.className = "flex-1 flex flex-col";

//     const dayShifts = allShifts.filter(s => s.date === dateString);

//     // Para un solo turno
//     if (dayShifts.length === 1) {
//         const disp = getShiftDisplay(dayShifts[0].name);
//         const el = document.createElement('div');
//         el.className = `w-full h-full flex items-center justify-center font-bold shift-single`;
//         el.setAttribute("style", disp.customStyle);
//         el.textContent = disp.text;
//         shiftsContainer.appendChild(el);

//     } else if (dayShifts.length === 2) {
//         dayShifts.forEach(shift => {
//             const disp = getShiftDisplay(shift.name);
//             const el = document.createElement('div');
//             el.className = `w-full h-1/2 flex items-center justify-center font-bold shift-double`;
//             el.setAttribute("style", disp.customStyle);
//             el.textContent = disp.text;
//             shiftsContainer.appendChild(el);
//         });

//     } else if (dayShifts.length > 2) {
//         shiftsContainer.className = "flex-1 overflow-y-auto p-1 space-y-1 shift-multiple-container";
//         dayShifts.forEach(shift => {
//             const disp = getShiftDisplay(shift.name);
//             const el = document.createElement('div');
//             el.className = `rounded p-1 text-center font-medium shift-multiple`;
//             el.setAttribute("style", disp.customStyle);
//             el.textContent = disp.text;
//             shiftsContainer.appendChild(el);
//         });
//     }

//     cell.appendChild(wrapper);
//     cell.appendChild(shiftsContainer);

//     cell.addEventListener('click', () => openModal(dateString, dayShifts));
//     return cell;
// }

// // Función auxiliar para verificar si un índice corresponde a un día del mes actual
// function isCurrentMonthDay(realIndex, year, month, daysInMonth) {
//     const firstDay = new Date(year, month, 1);
//     let firstDayWeekday = firstDay.getDay();
//     const startOffset = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1;

//     // El índice debe estar entre startOffset y startOffset + daysInMonth - 1
//     // Pero como realIndex empieza en 7 (después de los headers), ajustamos
//     const adjustedIndex = realIndex - 7; // Restamos los 7 headers

//     return adjustedIndex >= startOffset && adjustedIndex < startOffset + daysInMonth;
// }

// function openModal(dateString, dayShifts = []) {
//     modal.classList.remove('hidden');
//     shiftForm.reset();
//     shiftDateInput.value = formatDateDisplay(dateString);
//     const ids = dayShifts.map(s => s.id);
//     shiftForm.dataset.existingIds = JSON.stringify(ids);
//     document.querySelectorAll('#shiftOptionsContainer button')
//         .forEach(b => b.classList.remove('selected-shift'));
//     dayShifts.forEach(s => {
//         const btn = document.querySelector(`#shiftOptionsContainer button[data-name="${s.name}"]`);
//         if (btn) btn.classList.add('selected-shift');
//     });
//     deleteButton.classList.toggle('hidden', ids.length === 0);
// }

// function closeModal() {
//     modal.classList.add('hidden');
//     shiftForm.reset();
// }

// function setupOptionButtons() {
//     shiftOptionsContainer.addEventListener('click', (e) => {
//         const btn = e.target.closest('button');
//         if (btn) btn.classList.toggle('selected-shift');
//     });
// }

// function applyShiftColorsToButtons() {
//     document.querySelectorAll(".shift-btn").forEach(btn => {
//         const name = btn.dataset.name;
//         const disp = getShiftDisplay(name);
//         btn.setAttribute("style", disp.customStyle);
//     });
// }

// async function saveShift(e) {
//     e.preventDefault();
//     const date = formatDateForAPI(shiftDateInput.value);
//     const oldIds = JSON.parse(shiftForm.dataset.existingIds || "[]");
//     for (const id of oldIds) {
//         try { await deleteShift(id); } catch (e) { }
//     }
//     const selected = document.querySelectorAll('#shiftOptionsContainer button.selected-shift');
//     for (const b of selected) {
//         try {
//             await createShift({ date, name: b.dataset.name });
//         } catch (e) { }
//     }
//     await loadShifts();
//     closeModal();
// }

// async function deleteDayShifts() {
//     const ids = JSON.parse(shiftForm.dataset.existingIds || "[]");
//     for (const id of ids) {
//         try { await deleteShift(id); } catch (e) { }
//     }
//     await loadShifts();
//     closeModal();
// }

// function changeMonth(offset) {
//     currentDate.setMonth(currentDate.getMonth() + offset);
//     renderCalendar();
// }

/* --------------------------------------------------------
   🔧 FUNCIONES PARA ARREGLAR EL PROBLEMA DE LAS FECHAS
   -------------------------------------------------------- */

// Formatea fechas en YYYY-MM-DD sin usar UTC
function formatDateLocal(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

// Convierte YYYY-MM-DD → DD-MM-YYYY
function formatDateDisplay(isoDate) {
    const [y, m, d] = isoDate.split("-");
    return `${d}-${m}-${y}`;
}

function formatDateForAPI(displayDate) {
    const [d, m, y] = displayDate.split("-");
    return `${y}-${m}-${d}`;
}

function getShiftDisplay(name) {
    const n = name.toLowerCase();

    if (n.includes("mañana")) {
        return {
            text: "M",
            colorClasses: "",
            customStyle: "background:#FFF699; color:#71685C;"
        };
    }

    if (n.includes("tarde")) {
        return {
            text: "T",
            colorClasses: "",
            customStyle: "background:#F499C2; color:#6A0A34;"
        };
    }

    if (n.includes("noche")) {
        return {
            text: "N",
            colorClasses: "",
            customStyle: "background:#7DCCC9; color:#096263;"
        };
    }

    if (n.includes("central")) {
        return {
            text: "C",
            colorClasses: "",
            customStyle: "background:#6ECFF6; color:#393578;"
        };
    }

    if (n.includes("libre")) {
        return {
            text: "Libre",
            colorClasses: "",
            customStyle: "background:#999999; color:#F8F8F8;"
        };
    }

    if (n.includes("vacaciones")) {
        return {
            text: "Vac",
            colorClasses: "",
            customStyle: "background:#F6977A; color:#7D210F;"
        };
    }

    // fallback
    return {
        text: name,
        colorClasses: "bg-gray-300 text-black",
        customStyle: ""
    };
}

/* ---------- CONFIG ------------- */
// const API_BASE = "https://gestor-de-turnos-kp3t.onrender.com";
const API_BASE = "https://gestor-de-turnos-nine.vercel.app";
const API_URL = `${API_BASE}/api/shifts`;

/* ---------- Estado y DOM ---------- */
let allShifts = [];
let currentDate = new Date();
let globalDaysInMonth = 0;
let selectedShiftsOrder = []; // Array para guardar el orden de selección
let isProcessing = false;

// IMPORTANTE: Al estar en un archivo externo, aseguramos que el DOM cargue antes 
// moviendo la selección de elementos dentro de initApp o asegurando que el script cargue al final.
// De momento, lo mantenemos aquí pero el script en HTML debe ir al final del body.
const monthYearDisplay = document.getElementById('monthYear');
const calendarGrid = document.getElementById('calendarGrid');
const modal = document.getElementById('shiftModal');
const modalTitle = document.getElementById('modalTitle');
const shiftForm = document.getElementById('shiftForm');
const shiftDateInput = document.getElementById('shiftDate');
const shiftOptionsContainer = document.getElementById('shiftOptionsContainer');
const deleteButton = document.getElementById('deleteButton');
const loadingSpinner = document.getElementById('loadingSpinner');
const appContent = document.getElementById('appContent');

document.addEventListener('DOMContentLoaded', initApp);

function showApp() {
    loadingSpinner.classList.add('hidden');
    appContent.classList.remove('hidden');
}

async function initApp() {
    try {
        document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
        document.getElementById('closeModal').addEventListener('click', closeModal);
        document.getElementById('cancelButton').addEventListener('click', closeModal);
        shiftForm.addEventListener('submit', saveShift);
        deleteButton.addEventListener('click', deleteDayShifts);
        setupOptionButtons();

        applyShiftColorsToButtons();

        // Evitar interacción accidental con el campo de fecha
        shiftDateInput.addEventListener('focus', (e) => { e.preventDefault(); shiftDateInput.blur(); });
        shiftDateInput.addEventListener('mousedown', (e) => { e.preventDefault(); });
        shiftDateInput.addEventListener('touchstart', (e) => { e.preventDefault(); });
        shiftDateInput.addEventListener('click', (e) => { e.preventDefault(); });

        await loadShifts();
        showApp();
        renderCalendar();

        setInterval(loadShifts, 5000);

    } catch (err) {
        console.error("Init error:", err);
        loadingSpinner.innerText =
            "Error al cargar la app. Revisa consola. Asegúrate que el backend está corriendo en " + API_BASE;
    }
}

async function loadShifts() {
    try {
        const res = await fetch(API_URL);

        if (!res.ok) {
            throw new Error(`Fallo al cargar la API: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        allShifts = data.items.map(i => ({
            id: i.id,
            date: i.date,
            name: i.name
        }));

        renderCalendar();
    } catch (err) {
        console.error("Error al cargar datos del servidor:", err);
        throw err;
    }
}

async function createShift(record) {
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
    });

    if (!res.ok) throw new Error("Fallo al crear turno");
    return res.json();
}

async function deleteShift(id) {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error("Fallo al borrar turno");
    return true;
}

/* --------------------------------------------------------
    🔥 CALENDARIO
   -------------------------------------------------------- */

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYearDisplay.textContent = new Date(year, month).toLocaleDateString('es-ES', {
        month: 'long',
        year: 'numeric'
    });

    calendarGrid.innerHTML = '';

    /* 1) Cabecera */
    const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    weekDays.forEach(day => {
        const cell = document.createElement('div');
        cell.className = "text-center font-semibold text-gray-600 text-sm";
        cell.textContent = day;
        calendarGrid.appendChild(cell);
    });

    /* 2) Cálculo de días */
    const firstDay = new Date(year, month, 1);
    let wd = firstDay.getDay();
    const startOffset = wd === 0 ? 6 : wd - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const prevMonth = new Date(year, month, 0);
    const daysInPrevMonth = prevMonth.getDate();
    const prevYear = prevMonth.getFullYear();
    const prevMonthNum = prevMonth.getMonth();

    const nextMonth = new Date(year, month + 1, 1);
    const nextYear = nextMonth.getFullYear();
    const nextMonthNum = nextMonth.getMonth();

    /* 3) Renderizado */
    let realIndex = 7;

    // Días mes anterior
    for (let i = 0; i < startOffset; i++) {
        const day = daysInPrevMonth - startOffset + 1 + i;
        calendarGrid.appendChild(createDayCell(prevYear, prevMonthNum, day, true, -1));
    }

    // Días mes actual
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = createDayCell(year, month, day, false, realIndex);
        calendarGrid.appendChild(cell);
        realIndex++;
    }

    // Días mes siguiente
    const totalUsed = startOffset + daysInMonth;
    const remaining = 42 - totalUsed;
    for (let day = 1; day <= remaining; day++) {
        calendarGrid.appendChild(createDayCell(nextYear, nextMonthNum, day, true, -1));
    }
}

function createDayCell(year, month, day, isOtherMonth = false, realIndex = null) {
    const cell = document.createElement('div');
    const date = new Date(year, month, day);
    const dateString = formatDateLocal(date);

    cell.classList.add(
        "border", "border-gray-200", "relative", "hover:bg-blue-50",
        "cursor-pointer", "transition-colors", "flex", "flex-col"
    );

    if (isOtherMonth) {
        cell.classList.add("bg-gray-100", "opacity-40");
    } else {
        cell.classList.add("bg-white");

        // 🔥 LÓGICA DE BORDES MEJORADA
        if (realIndex !== null && realIndex !== -1) {
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const row = Math.floor(realIndex / 7);
            const col = realIndex % 7;

            // Calcular días adyacentes en la cuadrícula
            const firstDay = new Date(year, month, 1);
            let firstDayWeekday = firstDay.getDay();
            const startOffset = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1;

            // Posición en la cuadrícula (0-41)
            const gridPosition = startOffset + (day - 1);
            const gridRow = Math.floor(gridPosition / 7);
            const gridCol = gridPosition % 7;

            // Día anterior (izquierda)
            const hasLeftDay = day > 1;
            const leftDayGridPos = gridPosition - 1;
            const leftDayIsSameMonth = hasLeftDay && leftDayGridPos >= startOffset && leftDayGridPos < startOffset + daysInMonth;

            // Día siguiente (derecha)
            const hasRightDay = day < daysInMonth;
            const rightDayGridPos = gridPosition + 1;
            const rightDayIsSameMonth = hasRightDay && rightDayGridPos >= startOffset && rightDayGridPos < startOffset + daysInMonth;

            // Día superior
            const topDayGridPos = gridPosition - 7;
            const topDayIsSameMonth = topDayGridPos >= startOffset && topDayGridPos < startOffset + daysInMonth;

            // Día inferior
            const bottomDayGridPos = gridPosition + 7;
            const bottomDayIsSameMonth = bottomDayGridPos >= startOffset && bottomDayGridPos < startOffset + daysInMonth;

            // APLICAR BORDES SEGÚN LA LÓGICA ESPECÍFICA

            // BORDE IZQUIERDO:
            // - Si es lunes (columna 0) O 
            // - Si es primer día del mes O
            // - Si el día a la izquierda NO es del mismo mes
            if (gridCol === 0 || day === 1 || !leftDayIsSameMonth) {
                cell.style.borderLeft = "3px solid black";
            }

            // BORDE DERECHO:
            // - Si es domingo (columna 6) O
            // - Si es último día del mes O
            // - Si el día a la derecha NO es del mismo mes
            if (gridCol === 6 || day === daysInMonth || !rightDayIsSameMonth) {
                cell.style.borderRight = "3px solid black";
            }

            // BORDE SUPERIOR:
            // - Si el día de arriba NO es del mismo mes
            if (!topDayIsSameMonth) {
                cell.style.borderTop = "3px solid black";
            }

            // BORDE INFERIOR:
            // - Si el día de abajo NO es del mismo mes
            if (!bottomDayIsSameMonth) {
                cell.style.borderBottom = "3px solid black";
            }
        }
    }

    const today = new Date();
    const isToday =
        year === today.getFullYear() &&
        month === today.getMonth() &&
        day === today.getDate();

    const dayNum = document.createElement('span');
    dayNum.className = "font-medium text-sm";
    dayNum.textContent = day;

    if (isToday && !isOtherMonth) dayNum.classList.add("today-number");

    const wrapper = document.createElement('div');
    wrapper.className = "day-number-wrapper";
    wrapper.appendChild(dayNum);

    const shiftsContainer = document.createElement('div');
    shiftsContainer.className = "flex-1 flex flex-col";

    const dayShifts = allShifts.filter(s => s.date === dateString);

    // 🔥 CORRECCIÓN: Asegurar que los turnos se rendericen en el orden correcto
    // Para un solo turno
    if (dayShifts.length === 1) {
        const disp = getShiftDisplay(dayShifts[0].name);
        const el = document.createElement('div');
        el.className = `w-full h-full flex items-center justify-center font-bold shift-single`;
        el.setAttribute("style", disp.customStyle);
        el.textContent = disp.text;
        shiftsContainer.appendChild(el);

    } else if (dayShifts.length === 2) {
        // 🔥 IMPORTANTE: Renderizar en el orden en que están en el array
        dayShifts.forEach(shift => {
            const disp = getShiftDisplay(shift.name);
            const el = document.createElement('div');
            el.className = `w-full h-1/2 flex items-center justify-center font-bold shift-double`;
            el.setAttribute("style", disp.customStyle);
            el.textContent = disp.text;
            shiftsContainer.appendChild(el);
        });

    } else if (dayShifts.length > 2) {
        shiftsContainer.className = "flex-1 overflow-y-auto p-1 space-y-1 shift-multiple-container";
        // 🔥 IMPORTANTE: Renderizar en el orden en que están en el array
        dayShifts.forEach(shift => {
            const disp = getShiftDisplay(shift.name);
            const el = document.createElement('div');
            el.className = `rounded p-1 text-center font-medium shift-multiple`;
            el.setAttribute("style", disp.customStyle);
            el.textContent = disp.text;
            shiftsContainer.appendChild(el);
        });
    }

    cell.appendChild(wrapper);
    cell.appendChild(shiftsContainer);

    cell.addEventListener('click', () => openModal(dateString, dayShifts));
    return cell;
}

// Función auxiliar para verificar si un índice corresponde a un día del mes actual
function isCurrentMonthDay(realIndex, year, month, daysInMonth) {
    const firstDay = new Date(year, month, 1);
    let firstDayWeekday = firstDay.getDay();
    const startOffset = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1;

    // El índice debe estar entre startOffset y startOffset + daysInMonth - 1
    // Pero como realIndex empieza en 7 (después de los headers), ajustamos
    const adjustedIndex = realIndex - 7; // Restamos los 7 headers

    return adjustedIndex >= startOffset && adjustedIndex < startOffset + daysInMonth;
}

function openModal(dateString, dayShifts = []) {
    modal.classList.remove('hidden');
    shiftForm.reset();
    shiftDateInput.value = formatDateDisplay(dateString);
    const ids = dayShifts.map(s => s.id);
    shiftForm.dataset.existingIds = JSON.stringify(ids);

    // Inicializar el orden de selección con los turnos existentes
    selectedShiftsOrder = dayShifts.map(s => s.name);

    console.log("📱 Abriendo modal - Fecha:", dateString);
    console.log("📱 Turnos existentes:", dayShifts.map(s => s.name));

    // 🔥 LIMPIAR COMPLETAMENTE todos los botones primero
    document.querySelectorAll('#shiftOptionsContainer button').forEach(btn => {
        btn.classList.remove('selected-shift');

        // 🔥 RESTAURAR COLORES ORIGINALES de cada botón
        const name = btn.dataset.name;
        const disp = getShiftDisplay(name);
        btn.setAttribute("style", disp.customStyle);
    });

    // 🔥 SOLO DESPUÉS marcar como seleccionados los turnos existentes de ESTE día
    dayShifts.forEach(s => {
        const btn = document.querySelector(`#shiftOptionsContainer button[data-name="${s.name}"]`);
        if (btn) {
            btn.classList.add('selected-shift');
            // 🔥 APLICAR ESTILOS DE SELECCIÓN solo a los que corresponden a este día
            btn.style.setProperty('background-color', '#3b82f6', 'important');
            btn.style.setProperty('color', 'white', 'important');
            btn.style.setProperty('border-color', '#2563eb', 'important');
        }
    });

    deleteButton.classList.toggle('hidden', ids.length === 0);

    // Actualizar título del modal según si hay turnos existentes
    modalTitle.textContent = ids.length > 0 ? "Editar Turnos" : "Añadir Turnos";
}

function closeModal() {
    modal.classList.add('hidden');
    shiftForm.reset();
    selectedShiftsOrder = []; // Limpiar el orden al cerrar
    delete shiftForm.dataset.existingIds; // Limpiar datos existentes

    // 🔥 OPCIONAL: Limpiar también los estilos visuales al cerrar
    document.querySelectorAll('#shiftOptionsContainer button').forEach(btn => {
        btn.classList.remove('selected-shift');
        const name = btn.dataset.name;
        const disp = getShiftDisplay(name);
        btn.setAttribute("style", disp.customStyle);
    });
}

function setupOptionButtons() {
    shiftOptionsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (btn) {
            const shiftName = btn.dataset.name;
            const disp = getShiftDisplay(shiftName);

            if (btn.classList.contains('selected-shift')) {
                // Si ya está seleccionado, quitarlo del orden y restaurar colores
                btn.classList.remove('selected-shift');
                selectedShiftsOrder = selectedShiftsOrder.filter(name => name !== shiftName);

                // 🔥 RESTAURAR COLORES ORIGINALES
                btn.setAttribute("style", disp.customStyle);

            } else {
                // Si no está seleccionado, agregarlo al FINAL del orden
                btn.classList.add('selected-shift');
                selectedShiftsOrder.push(shiftName);

                // 🔥 APLICAR ESTILOS DE SELECCIÓN
                btn.style.setProperty('background-color', '#3b82f6', 'important');
                btn.style.setProperty('color', 'white', 'important');
                btn.style.setProperty('border-color', '#2563eb', 'important');
            }

            console.log("🔄 Orden actual:", selectedShiftsOrder);
        }
    });
}

function applyShiftColorsToButtons() {
    document.querySelectorAll(".shift-btn").forEach(btn => {
        const name = btn.dataset.name;
        const disp = getShiftDisplay(name);

        // 🔥 SOLO aplicar colores base, NO manejar selección aquí
        btn.setAttribute("style", disp.customStyle);
    });
}

async function saveShift(e) {
    e.preventDefault();

    // 🔥 Verificar si ya hay una petición en proceso
    if (isProcessing) {
        console.log("⏳ Ya hay una petición en proceso, esperando...");
        return;
    }

    console.log("🔧 Iniciando guardado de turnos...");

    const date = formatDateForAPI(shiftDateInput.value);
    const oldIds = JSON.parse(shiftForm.dataset.existingIds || "[]");
    const selectedShifts = [...selectedShiftsOrder];

    console.log("📅 Fecha:", date);
    console.log("🗑️ IDs a eliminar:", oldIds);
    console.log("📋 Turnos seleccionados:", selectedShifts);

    // 🔥 Marcar como procesando
    isProcessing = true;

    try {
        // ACTUALIZACIÓN OPTIMISTA: Actualizar el UI inmediatamente
        updateUIOptimistically(date, selectedShifts, oldIds);

        // Cerrar el modal inmediatamente
        closeModal();

        // PROCESAR EN SEGUNDO PLANO: Hacer las peticiones a la API
        await processBackgroundRequests(date, selectedShifts, oldIds);

    } finally {
        // 🔥 Siempre liberar el flag, incluso si hay error
        isProcessing = false;
        console.log("✅ Procesamiento completado, flag liberado");
    }
}

// 🔥 NUEVA FUNCIÓN: Actualizar el UI inmediatamente sin esperar al servidor
function updateUIOptimistically(date, selectedShifts, oldIds) {
    // Convertir fecha al formato YYYY-MM-DD para buscar en allShifts
    const dateString = date; // Ya está en formato YYYY-MM-DD

    // Eliminar turnos existentes del array allShifts
    allShifts = allShifts.filter(shift => !oldIds.includes(shift.id));

    // Agregar nuevos turnos al array allShifts
    selectedShifts.forEach(shiftName => {
        // Crear un ID temporal (negativo) para los nuevos turnos
        const tempId = -Math.random(); // ID temporal único
        allShifts.push({
            id: tempId,
            date: dateString,
            name: shiftName
        });
    });

    // Re-renderizar el calendario inmediatamente
    renderCalendar();

    console.log("✅ UI actualizado optimistamente");
}

// 🔥 NUEVA FUNCIÓN: Procesar peticiones en segundo plano
async function processBackgroundRequests(date, selectedShifts, oldIds) {
    try {
        // 1. Eliminar turnos existentes
        for (const id of oldIds) {
            try {
                console.log("❌ Eliminando turno ID:", id);
                await deleteShift(id);
            } catch (e) {
                console.error("Error eliminando turno:", e);
            }
        }

        // 2. Crear nuevos turnos
        for (const shiftName of selectedShifts) {
            try {
                console.log("✅ Creando turno:", shiftName, "para fecha:", date);
                await createShift({ date, name: shiftName });
            } catch (e) {
                console.error("Error creando turno:", e);
            }
        }

        // 3. Sincronizar con el servidor (opcional, para asegurar consistencia)
        console.log("🔄 Sincronizando con servidor...");
        await loadShifts(); // Esto actualizará el estado con los IDs reales del servidor

        console.log("✅ Procesamiento en segundo plano completado");
    } catch (error) {
        console.error("❌ Error en procesamiento en segundo plano:", error);
        // Podrías mostrar una notificación al usuario aquí si falla
    }
}

// 🔥 NUEVA FUNCIÓN: Procesar eliminaciones en segundo plano
async function processDeleteBackgroundRequests(ids) {
    try {
        for (const id of ids) {
            try {
                await deleteShift(id);
            } catch (e) {
                console.error("Error eliminando turno:", e);
            }
        }
        console.log("✅ Eliminación en segundo plano completada");
    } catch (error) {
        console.error("❌ Error en eliminación en segundo plano:", error);
    }
}

async function deleteDayShifts() {
    // 🔥 Verificar si ya hay una petición en proceso
    if (isProcessing) {
        console.log("⏳ Ya hay una petición en proceso, esperando...");
        return;
    }

    const ids = JSON.parse(shiftForm.dataset.existingIds || "[]");
    const date = formatDateForAPI(shiftDateInput.value);

    console.log("🗑️ Eliminando turnos del día:", date, "IDs:", ids);

    // 🔥 Marcar como procesando
    isProcessing = true;

    try {
        // ACTUALIZACIÓN OPTIMISTA: Eliminar inmediatamente del UI
        allShifts = allShifts.filter(shift => !ids.includes(shift.id));
        renderCalendar();

        // Cerrar el modal inmediatamente
        closeModal();

        // PROCESAR EN SEGUNDO PLANO: Eliminar de la base de datos
        await processDeleteBackgroundRequests(ids);

    } finally {
        // 🔥 Siempre liberar el flag
        isProcessing = false;
    }
}

// 🔥 NUEVA FUNCIÓN: Procesar eliminaciones en segundo plano
async function processDeleteBackgroundRequests(ids) {
    try {
        for (const id of ids) {
            try {
                await deleteShift(id);
            } catch (e) {
                console.error("Error eliminando turno:", e);
            }
        }
        console.log("✅ Eliminación en segundo plano completada");
    } catch (error) {
        console.error("❌ Error en eliminación en segundo plano:", error);
    }
}

function changeMonth(offset) {
    currentDate.setMonth(currentDate.getMonth() + offset);
    renderCalendar();
}