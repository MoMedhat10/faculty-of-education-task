// =====================================================
//  نظام إدارة النتائج - Results Management System
// =====================================================

// ---------- Step 2: Student class (Encapsulation) ----------
class Student {
    // Private fields
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        // Assign through the setters so the "security guard" checks every value
        this.name = name;
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // Shared validation for grades and attendance (the "security guard")
    #validateScore(value, fieldLabel) {
        if (value === "" || value === null || value === undefined) {
            throw new Error(`يرجى إدخال ${fieldLabel}، لا يمكن ترك الحقل فارغاً.`);
        }

        const number = Number(value);

        if (Number.isNaN(number)) {
            throw new Error(`${fieldLabel} يجب أن تكون رقماً صحيحاً.`);
        }

        if (number < 0 || number > 100) {
            throw new Error(`${fieldLabel} يجب أن تكون بين 0 و 100.`);
        }

        return number;
    }

    // ----- name -----
    set name(value) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب، لا يمكن ترك الحقل فارغاً.");
        }
        this.#name = value.trim();
    }

    get name() {
        return this.#name;
    }

    // ----- grades -----
    set grade1(value) {
        this.#grade1 = this.#validateScore(value, "درجة الرياضيات");
    }

    get grade1() {
        return this.#grade1;
    }

    set grade2(value) {
        this.#grade2 = this.#validateScore(value, "درجة العلوم");
    }

    get grade2() {
        return this.#grade2;
    }

    set grade3(value) {
        this.#grade3 = this.#validateScore(value, "درجة اللغة العربية");
    }

    get grade3() {
        return this.#grade3;
    }

    // ----- attendance -----
    set attendance(value) {
        this.#attendance = this.#validateScore(value, "نسبة الحضور");
    }

    get attendance() {
        return this.#attendance;
    }

    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// ---------- Step 3: DOM & Try/Catch ----------
const studentsList = [];

// Inputs
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

// Buttons
const addStudentBtn = document.getElementById("addStudentBtn");
const leniencyBtn = document.getElementById("leniencyBtn");

// Display boxes
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");
const studentsCount = document.getElementById("studentsCount");

// Escape user text before putting it inside HTML (prevents HTML injection)
function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function isStruggling(student) {
    const average = student.getAverage();
    return average >= 40 && average < 50;
}

function renderStudents() {
    studentsCount.textContent = studentsList.length;

    const items = studentsList
        .map((student, index) => `
            <li class="list-group-item student-item">
                <span class="student-name">${index + 1}. ${escapeHTML(student.name)}</span>
                <span>
                    <span class="badge bg-primary-subtle text-primary-emphasis">
                        المتوسط: ${student.getAverage().toFixed(2)}
                    </span>
                    <span class="badge bg-light text-dark border">
                        الحضور: ${student.attendance}%
                    </span>
                    ${isStruggling(student) ? '<span class="badge bg-warning text-dark">متعثر</span>' : ""}
                </span>
            </li>`)
        .join("");

    studentsBox.innerHTML = `<ul class="list-group list-group-flush">${items}</ul>`;
}

function clearInputs() {
    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
}

addStudentBtn.onclick = function () {
    try {
        errorBox.textContent = "";

        const student = new Student(
            nameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        studentsList.push(student);
        renderStudents();
        clearInputs();
    } catch (error) {
        // Show the error on screen (not in the console)
        errorBox.textContent = error.message;
    }
};

// ---------- Step 4: Leniency Committee ----------
leniencyBtn.onclick = function () {
    // Filter: students whose average is between 40 and 49
    const strugglingStudents = studentsList.filter(isStruggling);

    // Map: add 5 leniency marks to each student's average
    const boostedStudents = strugglingStudents.map((student) => ({
        name: student.name,
        oldAverage: student.getAverage(),
        newAverage: student.getAverage() + 5,
    }));

    // Reduce: sum of the new averages
    const total = boostedStudents.reduce((sum, student) => sum + student.newAverage, 0);

    // Guard against division by zero
    const count = boostedStudents.length;

    if (count === 0) {
        reportBox.innerHTML = `
            <div class="alert alert-info mb-0">
                لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49) من بين ${studentsList.length} طالب مسجّل.
            </div>`;
        return;
    }

    const overallAverage = total / count;

    const namesList = boostedStudents
        .map((student) => `
            <li class="list-group-item d-flex justify-content-between flex-wrap gap-2">
                <span class="student-name">${escapeHTML(student.name)}</span>
                <span>${student.oldAverage.toFixed(2)} ← <strong>${student.newAverage.toFixed(2)}</strong></span>
            </li>`)
        .join("");

    reportBox.innerHTML = `
        <div class="row g-3 mb-3">
            <div class="col-6">
                <div class="report-stat">
                    <div class="value">${count}</div>
                    <div class="text-muted small">عدد الطلاب المتعثرين</div>
                </div>
            </div>
            <div class="col-6">
                <div class="report-stat">
                    <div class="value">${overallAverage.toFixed(2)}</div>
                    <div class="text-muted small">المتوسط العام بعد الرأفة</div>
                </div>
            </div>
        </div>
        <h3 class="h6 mb-2">أسماء الطلاب (المتوسط قبل ← بعد الرأفة):</h3>
        <ul class="list-group">${namesList}</ul>`;
};
