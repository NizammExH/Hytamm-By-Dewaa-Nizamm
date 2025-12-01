        // API endpoint (tersembunyi di dalam script)
        const API_ENDPOINT = "https://api.ootaizumi.web.id/ai-image/hytamkan?imageUrl=";
        
        // Elemen DOM
        const fileInput = document.getElementById('fileInput');
        const uploadBox = document.getElementById('uploadBox');
        const imageUrlInput = document.getElementById('imageUrl');
        const loadUrlBtn = document.getElementById('loadUrlBtn');
        const originalImage = document.getElementById('originalImage');
        const originalPreview = document.getElementById('originalPreview');
        const processBtn = document.getElementById('processBtn');
        const loading = document.getElementById('loading');
        const resultImage = document.getElementById('resultImage');
        const resultPreview = document.getElementById('resultPreview');
        const downloadBtn = document.getElementById('downloadBtn');
        const shareBtn = document.getElementById('shareBtn');
        
        // State aplikasi
        let currentImageUrl = '';
        let processedImageUrl = '';
        let isProcessing = false;
        
        // Event Listeners
        uploadBox.addEventListener('click', () => fileInput.click());
        
        uploadBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadBox.style.borderColor = 'var(--accent-light-blue)';
            uploadBox.style.background = 'rgba(26, 95, 180, 0.15)';
        });
        
        uploadBox.addEventListener('dragleave', () => {
            uploadBox.style.borderColor = 'rgba(98, 160, 234, 0.4)';
            uploadBox.style.background = 'rgba(10, 10, 26, 0.5)';
        });
        
        uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadBox.style.borderColor = 'rgba(98, 160, 234, 0.4)';
            uploadBox.style.background = 'rgba(10, 10, 26, 0.5)';
            
            if (e.dataTransfer.files.length) {
                handleImageFile(e.dataTransfer.files[0]);
            }
        });
        
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) {
                handleImageFile(e.target.files[0]);
            }
        });
        
        loadUrlBtn.addEventListener('click', loadImageFromUrl);
        
        imageUrlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                loadImageFromUrl();
            }
        });
        
        processBtn.addEventListener('click', processImage);
        downloadBtn.addEventListener('click', downloadResult);
        shareBtn.addEventListener('click', shareResult);
        
        // Fungsi untuk menampilkan notifikasi
        function showNotification(message, type = 'info') {
            // Hapus notifikasi sebelumnya
            const existingNotification = document.querySelector('.notification');
            if (existingNotification) {
                existingNotification.remove();
            }
            
            // Buat elemen notifikasi
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.innerHTML = `
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            `;
            
            document.body.appendChild(notification);
            
            // Hapus notifikasi setelah 4 detik
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 4000);
        }
        
        // Fungsi untuk menangani file gambar
        function handleImageFile(file) {
            // Validasi ukuran file (maks 15MB)
            if (file.size > 15 * 1024 * 1024) {
                showNotification('Ukuran file terlalu besar. Maksimal 15MB', 'error');
                return;
            }
            
            // Semua jenis file gambar diterima
            const reader = new FileReader();
            reader.onload = (e) => {
                currentImageUrl = e.target.result;
                displayOriginalImage(currentImageUrl);
                processBtn.disabled = false;
                processBtn.innerHTML = '<i class="fas fa-moon"></i> Hytam Kan Foto';
                showNotification('Gambar berhasil diunggah', 'success');
            };
            
            reader.onerror = () => {
                showNotification('Gagal membaca file gambar', 'error');
            };
            
            reader.readAsDataURL(file);
        }
        
        // Fungsi untuk memuat gambar dari URL
        function loadImageFromUrl() {
            const url = imageUrlInput.value.trim();
            
            if (!url) {
                showNotification('Silakan masukkan URL gambar', 'error');
                return;
            }
            
            // Validasi URL sederhana
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                showNotification('URL harus dimulai dengan http:// atau https://', 'error');
                return;
            }
            
            // Tampilkan loading sementara
            processBtn.disabled = true;
            processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memuat...';
            
            // Coba muat gambar dari URL
            const testImage = new Image();
            testImage.crossOrigin = 'anonymous';
            
            testImage.onload = () => {
                currentImageUrl = url;
                displayOriginalImage(url);
                processBtn.disabled = false;
                processBtn.innerHTML = '<i class="fas fa-moon"></i> Hytam Kan Foto';
                showNotification('Gambar berhasil dimuat dari URL', 'success');
            };
            
            testImage.onerror = () => {
                processBtn.disabled = false;
                processBtn.innerHTML = '<i class="fas fa-moon"></i> Hytam Kan Foto';
                showNotification('Gagal memuat gambar dari URL. Pastikan URL valid dan gambar dapat diakses.', 'error');
            };
            
            testImage.src = url;
        }
        
        // Fungsi untuk menampilkan gambar asli
        function displayOriginalImage(url) {
            originalImage.src = url;
            originalImage.style.display = 'block';
            originalPreview.querySelector('.placeholder').style.display = 'none';
        }
        
        // Fungsi untuk memproses gambar (hanya menghitamkan kulit)
        async function processImage() {
            if (!currentImageUrl || isProcessing) return;
            
            isProcessing = true;
            
            // Tampilkan loading
            loading.style.display = 'block';
            resultImage.style.display = 'none';
            resultPreview.querySelector('.placeholder').style.display = 'none';
            processBtn.disabled = true;
            processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
            
            // Cek apakah gambar dari URL eksternal atau data URL
            let apiImageUrl = currentImageUrl;
            
            // Jika gambar berasal dari upload file (data URL), kita gunakan simulasi
            if (currentImageUrl.startsWith('data:')) {
                // Simulasi proses untuk gambar lokal
                setTimeout(() => {
                    applySkinDarkeningEffect();
                    isProcessing = false;
                }, 2000);
                return;
            }
            
            try {
                // Gunakan API endpoint
                const apiUrl = API_ENDPOINT + encodeURIComponent(apiImageUrl);
                
                // Coba panggil API
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 10000);
                
                const response = await fetch(apiUrl, {
                    method: 'GET',
                    signal: controller.signal,
                    mode: 'cors'
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    // Jika API berhasil, gunakan hasil dari API
                    const result = await response.blob();
                    processedImageUrl = URL.createObjectURL(result);
                    showResult();
                } else {
                    throw new Error('API error');
                }
                
            } catch (error) {
                console.log('Menggunakan efek simulasi:', error);
                // Jika API gagal, gunakan efek simulasi
                applySkinDarkeningEffect();
            }
            
            isProcessing = false;
        }
        
        // Fungsi untuk menerapkan efek hitam pada kulit saja (simulasi)
        function applySkinDarkeningEffect() {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                
                // Gambar gambar asli
                ctx.drawImage(img, 0, 0);
                
                // Ambil data pixel
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;
                
                // Deteksi dan hitamkan area kulit
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    
                    // Deteksi warna kulit (rentang warna kulit manusia)
                    const isSkinColor = (
                        r > 150 && r < 255 &&
                        g > 100 && g < 230 &&
                        b > 80 && b < 210 &&
                        r > g && r > b && // Biasanya kulit memiliki R > G > B
                        Math.abs(r - g) > 20
                    );
                    
                    if (isSkinColor) {
                        // Hitamkan warna kulit dengan mengurangi brightness
                        const darkenFactor = 0.5; // Menggelapkan 50%
                        data[i] = r * darkenFactor;     // R
                        data[i + 1] = g * darkenFactor; // G
                        data[i + 2] = b * darkenFactor; // B
                        
                        // Tambahkan tint coklat gelap untuk kulit hitam
                        data[i] = Math.max(0, data[i] - 20);   // Kurangi merah
                        data[i + 1] = Math.max(0, data[i + 1] - 10); // Kurangi hijau
                        // Biarkan biru agak lebih tinggi untuk tone kulit gelap
                    }
                    // Area non-kulit tetap tidak diubah
                }
                
                ctx.putImageData(imageData, 0, 0);
                
                // Konversi ke URL data
                processedImageUrl = canvas.toDataURL('image/jpeg', 0.9);
                showResult();
            };
            
            img.onerror = () => {
                loading.style.display = 'none';
                processBtn.disabled = false;
                processBtn.innerHTML = '<i class="fas fa-moon"></i> Hytam Kan Foto';
                showNotification('Gagal memproses gambar', 'error');
                isProcessing = false;
            };
            
            img.src = currentImageUrl;
        }
        
        // Fungsi untuk menampilkan hasil
        function showResult() {
            resultImage.src = processedImageUrl;
            resultImage.style.display = 'block';
            resultPreview.querySelector('.placeholder').style.display = 'none';
            
            loading.style.display = 'none';
            downloadBtn.disabled = false;
            shareBtn.disabled = false;
            processBtn.disabled = false;
            processBtn.innerHTML = '<i class="fas fa-moon"></i> Hytam Kan Foto';
            
            showNotification('Foto berhasil dihitamkan!', 'success');
        }
        
        // Fungsi untuk mendownload hasil
        function downloadResult() {
            if (!processedImageUrl) return;
            
            const link = document.createElement('a');
            link.href = processedImageUrl;
            link.download = 'anime-darkmaker-hytam.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showNotification('Hasil berhasil diunduh!', 'success');
        }
        
        // Fungsi untuk berbagi hasil
        function shareResult() {
            if (!processedImageUrl) return;
            
            if (navigator.share) {
                navigator.share({
                    title: 'Hasil Anime Darkmaker',
                    text: 'Lihat foto anime dengan kulit yang dihitamkan!',
                    url: window.location.href
                });
            } else {
                const shareText = 'Lihat hasil foto anime dengan kulit yang dihitamkan dari Anime Darkmaker!';
                navigator.clipboard.writeText(shareText + '\n\n' + window.location.href)
                    .then(() => showNotification('Tautan berhasil disalin ke clipboard!', 'success'))
                    .catch(() => showNotification('Gagal menyalin tautan', 'error'));
            }
        }
        
        // Inisialisasi
        window.addEventListener('DOMContentLoaded', () => {
            // Reset state
            currentImageUrl = '';
            processedImageUrl = '';
            isProcessing = false;
            
            // Contoh URL placeholder
            imageUrlInput.placeholder = 'https://example.com/foto-anime.jpg';
        });