const API_URL = "https://0ioqixg962.execute-api.ap-southeast-2.amazonaws.com/detect-labels";

const fileInput = document.getElementById('fileInput');
const preview = document.getElementById('preview');
const uploadBtn = document.getElementById('uploadBtn');
const resultBox = document.getElementById('result');
const labelsBox = document.getElementById('labels');

let selectedFile;

fileInput.addEventListener('change', (e) => {
  selectedFile = e.target.files[0];
  if (selectedFile) {
    const reader = new FileReader();
    reader.onload = function (evt) {
      preview.src = evt.target.result;
      preview.hidden = false;
    };
    reader.readAsDataURL(selectedFile);
  }
});

uploadBtn.addEventListener('click', async () => {
  if (!selectedFile) {
    alert('Vui lòng chọn một ảnh trước!');
    return;
  }

  resultBox.hidden = true;
  labelsBox.innerHTML = 'Đang phân tích...';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bucket: 'rekog-demo-hoangson',
        key: 'dog.jpg'
      })
    });

    const data = await response.json();

    // API trả về là mảng JSON
    if (Array.isArray(data)) {
      resultBox.hidden = false;
      labelsBox.innerHTML = data.map(
        l => `
          <div class="label">
            🐾 <b>${l.name}</b> — ${l.confidence.toFixed(2)}%
            <div class="bar">
              <div class="fill" style="width:${l.confidence}%;"></div>
            </div>
          </div>
        `
      ).join('');
    } else {
      labelsBox.innerHTML = "Không nhận được kết quả hợp lệ từ API.";
    }
  } catch (err) {
    console.error(err);
    alert('Lỗi khi gọi API, vui lòng kiểm tra log Lambda.');
  }
});
