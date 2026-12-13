//Para a página inicial//

const slides = document.querySelectorAll('.slide');

if (slides.length > 0) {
    let indice = 0;

    const proximoSlide = () => {
        slides[indice].classList.remove('ativo');
        indice = (indice + 1) % slides.length;
        slides[indice].classList.add('ativo');
    };

    setInterval(proximoSlide, 5000); 
}