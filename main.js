// ===== الخطوة 2: الكلاس مع التغليف =====
class Student {
  #name;
  #grade1 = 0;
  #grade2 = 0;
  #grade3 = 0;
  #attendance = 0;

  constructor(name, g1, g2, g3, attendance) {
    this.name = name;
    this.grade1 = g1;
    this.grade2 = g2;
    this.grade3 = g3;
    this.attendance = attendance;
  }

  // حارس الأمان: يتحقق من أي رقم (0 - 100)
  static validate(value, label) {
    if (value === "" || value === null || value === undefined || Number.isNaN(Number(value))) {
      throw new Error(`حقل "${label}" فارغ أو غير صالح.`);
    }
    const n = Number(value);
    if (n < 0 || n > 100) {
      throw new Error(`"${label}" يجب أن تكون بين 0 و 100.`);
    }
    return n;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب مطلوب.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.validate(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.validate(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.validate(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.validate(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== الخطوة 3: الشاشة =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const g1Input = document.getElementById("grade1");
const g2Input = document.getElementById("grade2");
const g3Input = document.getElementById("grade3");
const attInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
}
function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}
function renderStudents() {
  if (studentsList.length === 0) {
    studentsBox.textContent = "لا يوجد طلاب بعد، ابدأ بإضافة أول طالب.";
    return;
  }
  studentsBox.innerHTML = studentsList.map(s => `
    <div class="student-item">
      <span class="student-avatar">${s.name.charAt(0)}</span>
      <span class="student-name">${s.name}</span>
    </div>`).join("");
}

addBtn.onclick = function () {
  try {
    clearError();
    const student = new Student(
      nameInput.value,
      g1Input.value,
      g2Input.value,
      g3Input.value,
      attInput.value
    );
    studentsList.push(student);
    renderStudents();
    [nameInput, g1Input, g2Input, g3Input, attInput].forEach(i => (i.value = ""));
  } catch (error) {
    showError(error.message);
  }
};

// ===== الخطوة 4: لجنة الرأفة =====
mercyBtn.onclick = function () {
  clearError();

  // Filter: المتعثرون (المتوسط بين 40 و 49)
  const struggling = studentsList.filter(s => s.average >= 40 && s.average <= 49);

  // Map: إضافة 5 درجات رأفة للمتوسط
  const adjusted = struggling.map(s => ({ name: s.name, newAvg: s.average + 5 }));

  // Reduce: مجموع المتوسطات الجديدة ثم القسمة على العدد (مع منع القسمة على صفر)
  const total = adjusted.reduce((sum, s) => sum + s.newAvg, 0);
  const overallAvg = adjusted.length > 0 ? total / adjusted.length : 0;

  // Template literals: التقرير النهائي
  if (adjusted.length === 0) {
    reportBox.innerHTML = `<div class="empty-state">لا يوجد طلاب متعثرون. عدد المتعثرين: 0</div>`;
    return;
  }
  reportBox.innerHTML = `
    <div class="report-stats">
      <div class="stat"><span class="stat-value">${adjusted.length}</span><span class="stat-label">عدد المتعثرين</span></div>
      <div class="stat"><span class="stat-value">${overallAvg.toFixed(2)}</span><span class="stat-label">المتوسط العام بعد الرأفة</span></div>
    </div>
    ${adjusted.map(s => `
      <div class="report-row">
        <span>${s.name}</span>
        <span class="report-avg">${s.newAvg.toFixed(2)}</span>
      </div>`).join("")}
  `;
};
