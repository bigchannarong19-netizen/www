// ตั้งค่า IndexedDB ผ่าน Dexie.js
const db = new Dexie("WorkDB");
db.version(1).stores({
    works: "++id, subject, dueDate, details, createdAt"
});

const form = document.getElementById("workForm");
const list = document.getElementById("workList");
const searchInput = document.getElementById("searchInput");

// ฟังก์ชันแสดงงาน
async function renderWorks(filter = "") {
    let works = await db.works.orderBy("createdAt").reverse().toArray();

    if (filter) {
        filter = filter.toLowerCase();
        works = works.filter(w =>
            w.subject.toLowerCase().includes(filter) ||
            w.details.toLowerCase().includes(filter)
        );
    }

    list.innerHTML = "";
    for (const w of works) {
        const div = document.createElement("div");
        div.className = "work";

        // แปลง blob → object URL
        let imgTag = "";
        if (w.image) {
            const url = URL.createObjectURL(w.image);
            imgTag = `<img src="${url}" alt="รูปงาน">`;
        }

        div.innerHTML = `
      <h3>${w.subject}</h3>
      <p>📅 ${w.dueDate}</p>
      <p>${w.details}</p>
      ${imgTag}
      <button onclick="deleteWork(${w.id})">ลบ</button>
    `;
        list.appendChild(div);
    }
}

// ฟังก์ชันบันทึกงาน
form.addEventListener("submit", async e => {
    e.preventDefault();

    const subject = document.getElementById("subject").value;
    const dueDate = document.getElementById("dueDate").value;
    const details = document.getElementById("details").value;
    const file = document.getElementById("image").files[0];

    let imageBlob = null;
    if (file) imageBlob = file;

    await db.works.add({
        subject,
        dueDate,
        details,
        image: imageBlob,
        createdAt: new Date()
    });

    form.reset();
    renderWorks();
});

// ฟังก์ชันลบงาน
async function deleteWork(id) {
    await db.works.delete(id);
    renderWorks(searchInput.value);
}

// ค้นหา
searchInput.addEventListener("input", () => {
    renderWorks(searchInput.value);
});

// โหลดตอนแรก
renderWorks();