// ทะเบียนวิชา  เรียงตามลำดับที่แสดงบนหน้าแรก บนลงล่าง
//   id    ชื่อย่อ ตัวพิมพ์เล็กกับตัวเลขเท่านั้น ใช้ในลิงก์และชื่อโฟลเดอร์สไลด์
//   th    ชื่อที่แสดง      en  ชื่อรอง (ไม่มีก็ได้)
//   color สีไฮไลต์ประจำวิชา เขียนเป็น #rrggbb เว็บทำสีอ่อนและสีเข้มให้เอง
//   art   ภาพประจำวิชา: waves stack shield cloud net talk pills  (ไม่ใส่ = รูปหนังสือ)
//   data  ไฟล์เนื้อหาในโฟลเดอร์ data  (ไม่ใส่ = ยังไม่มีแบบฝึก)
// วิธีเพิ่มเนื้อหาวิชาอยู่ใน README.md และ data/_template.js
window.LIST = [
  {id: 'cp422012', code: 'CP422012', th: 'เครือข่ายไร้สาย มือถือ และ IoT', en: 'Introduction to Wireless and Mobile Networks with IoT', color: '#4d7cf3', art: 'waves', data: ['cp422012']},
  {id: 'cp422013', code: 'CP422013', th: 'วิศวกรรมระบบคอมพิวเตอร์', en: 'System Engineer', color: '#f58a5f', art: 'stack', data: ['cp422013', 'cp422013-calc']},
  {id: 'cp422031', code: 'CP422031', th: 'Introduction to Cybersecurity', color: '#4dbb85', art: 'shield'},
  {id: 'cp422032', code: 'CP422032', th: 'Cloud Computing', color: '#45b7c8', art: 'cloud'},
  {id: 'cp422641', code: 'CP422641', th: 'Artificial Intelligence in Cybersecurity', color: '#9a80e6', art: 'net'},
  {id: 'li101002', code: 'LI101002', th: 'English II', color: '#f7c244', art: 'talk'},
  {id: 'md660401', code: 'MD660401', th: 'Drugs in Daily Life', color: '#f0859f', art: 'pills'}
];
