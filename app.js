document.addEventListener('DOMContentLoaded', () => {
    
    const modal = document.getElementById('rezervasyonModal');
    const rezervasyonFormu = document.getElementById('rezervasyonFormu');
    const modalKapat = document.querySelector('.modal-kapat');
    const rezervasyonListesi = document.getElementById('rezervasyonListesi');
    
    const inputAdSoyad = document.getElementById('inputAdSoyad');
    const inputGiris = document.getElementById('inputGiris');
    const inputCikis = document.getElementById('inputCikis');
    const selectOda = document.getElementById('selectOda');
    const inputKisi = document.getElementById('inputKisi');

    const rezervasyonButonlari = document.querySelectorAll('.btnnav, .odabtn, .deneyim-btn, .herobtn');

    rezervasyonButonlari.forEach(buton => {
        buton.addEventListener('click', (e) => {
            e.preventDefault();
            modal.style.display = 'flex';
            
            const kart = buton.closest('.oda-kart, .deneyim-card');
            if (kart) {
                const baslikElement = kart.querySelector('.oda-baslik, .sarap-baslık');
                if (baslikElement) {
                    const baslik = baslikElement.textContent.trim();
                    for (let i = 0; i < selectOda.options.length; i++) {
                        if (selectOda.options[i].text.includes(baslik)) {
                            selectOda.selectedIndex = i;
                            break;
                        }
                    }
                }
            }
        });
    });

    modalKapat.addEventListener('click', () => {
        modal.style.display = 'none';
        formuTemizle();
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            formuTemizle();
        }
    });

    inputAdSoyad.addEventListener('input', () => {
        if (inputAdSoyad.value.trim().length < 3) {
            document.getElementById('hataAdSoyad').textContent = 'Ad Soyad en az 3 karakter olmalıdır.';
        } else {
            document.getElementById('hataAdSoyad').textContent = '';
        }
    });

    inputGiris.addEventListener('change', () => {
        const bugun = new Date().setHours(0,0,0,0);
        const secilenTarih = new Date(inputGiris.value).setHours(0,0,0,0);
        if (secilenTarih < bugun) {
            document.getElementById('hataGiris').textContent = 'Geçmiş bir tarihe rezervasyon yapılamaz.';
        } else {
            document.getElementById('hataGiris').textContent = '';
        }
    });

    inputKisi.addEventListener('keydown', (e) => {
        if (e.key === '-' || e.key === '+' || e.key === 'e') {
            e.preventDefault();
        }
    });

    rezervasyonFormu.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let formGecerli = true;

        if (inputAdSoyad.value.trim().length < 3) {
            document.getElementById('hataAdSoyad').textContent = 'Lütfen geçerli bir ad soyad giriniz.';
            formGecerli = false;
        }

        const girisTarihi = new Date(inputGiris.value);
        const cikisTarihi = new Date(inputCikis.value);
        const bugun = new Date().setHours(0,0,0,0);

        if (!inputGiris.value || girisTarihi.getTime() < bugun) {
            document.getElementById('hataGiris').textContent = 'Geçerli bir giriş tarihi seçiniz.';
            formGecerli = false;
        }

        if (!inputCikis.value || cikisTarihi <= girisTarihi) {
            document.getElementById('hataCikis').textContent = 'Çıkış tarihi, giriş tarihinden sonra olmalıdır.';
            formGecerli = false;
        }

        if (selectOda.value === "") {
            document.getElementById('hataOda').textContent = 'Lütfen bir konsept veya deneyim seçiniz.';
            formGecerli = false;
        }

        if (formGecerli) {
            const yeniRezervasyon = {
                id: Date.now(),
                adSoyad: inputAdSoyad.value.trim(),
                giris: inputGiris.value,
                cikis: inputCikis.value,
                konsept: selectOda.value,
                kisi: inputKisi.value
            };

            rezervasyonKaydet(yeniRezervasyon);
            modal.style.display = 'none';
            formuTemizle();
            rezervasyonlariListele();
        }
    });

    function rezervasyonKaydet(rez) {
        let rezervasyonlar = localStorage.getItem('cavelux_rezervasyonlar') 
            ? JSON.parse(localStorage.getItem('cavelux_rezervasyonlar')) 
            : [];
        
        rezervasyonlar.push(rez);
        localStorage.setItem('cavelux_rezervasyonlar', JSON.stringify(rezervasyonlar));
    }

    function rezervasyonlariListele() {
        if(!rezervasyonListesi) return;
        rezervasyonListesi.innerHTML = ''; 
        
        let rezervasyonlar = localStorage.getItem('cavelux_rezervasyonlar') 
            ? JSON.parse(localStorage.getItem('cavelux_rezervasyonlar')) 
            : [];

        if (rezervasyonlar.length === 0) {
            const bosMesaj = document.createElement('p');
            bosMesaj.textContent = 'Henüz aktif bir rezervasyonunuz bulunmamaktadır.';
            bosMesaj.style.color = '#A89F95';
            bosMesaj.style.fontStyle = 'italic';
            rezervasyonListesi.appendChild(bosMesaj);
            return;
        }

        rezervasyonlar.forEach(rez => {
            const kart = document.createElement('div');
            kart.className = 'rez-kart';
            kart.setAttribute('data-id', rez.id);

            const baslik = document.createElement('h4');
            baslik.textContent = rez.konsept;

            const detay = document.createElement('p');
            detay.innerHTML = `<strong>Misafir:</strong> ${rez.adSoyad} <br> 
                               <strong>Tarih:</strong> ${rez.giris} / ${rez.cikis} <br>
                               <strong>Kişi:</strong> ${rez.kisi} Kişi`;

            const silButon = document.createElement('button');
            silButon.className = 'rez-sil-btn';
            silButon.textContent = 'İptal Et';
            
            silButon.addEventListener('click', () => {
                rezervasyonSil(rez.id);
            });

            kart.appendChild(baslik);
            kart.appendChild(detay);
            kart.appendChild(silButon);
            rezervasyonListesi.appendChild(kart);
        });
    }

    function rezervasyonSil(id) {
        let rezervasyonlar = JSON.parse(localStorage.getItem('cavelux_rezervasyonlar'));
        rezervasyonlar = rezervasyonlar.filter(rez => rez.id !== id);
        localStorage.setItem('cavelux_rezervasyonlar', JSON.stringify(rezervasyonlar));
        rezervasyonlariListele();
    }

    function formuTemizle() {
        rezervasyonFormu.reset();
        document.querySelectorAll('.hata-mesaji').forEach(span => span.textContent = '');
    }

    rezervasyonlariListele();
});