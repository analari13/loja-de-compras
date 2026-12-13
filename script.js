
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

//=========== Carrinho ===========

const CHAVE_CARRINHO = 'funnytoy-carrinho';

function lerCarrinho() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
    } catch {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

//=========== Pagina de Produtos ===========
const campoBusca = document.getElementById("campo-busca");
const filtroCategoria = document.getElementById("filtro-categoria");

const produtos = document.querySelectorAll(".lista-brinquedos > div");

function filtrarProdutos() {
    const busca = campoBusca.value.toLowerCase();
    const categoria = filtroCategoria.value;

    produtos.forEach(function(produto) {
        const nome = produto.querySelector("h3").textContent.toLowerCase();
        const classe = produto.className;

        const correspondeBusca = nome.includes(busca);

        const correspondeCategoria =
            categoria === "todos" || classe === categoria;

        if (correspondeBusca && correspondeCategoria) {
            produto.style.display = "block";
        } else {
            produto.style.display = "none";
        }
    });
}

if ( campoBusca && filtroCategoria) {
    campoBusca.addEventListener("input", filtrarProdutos);
    filtroCategoria.addEventListener("change", filtrarProdutos);
}

document.querySelectorAll('.btn-comprar').forEach(function (botao) {
    botao.addEventListener('click', function () {
        const card = botao.parentElement;

        const nome = card.querySelector('h3').textContent;
        const precoTexto = card.querySelector('p').textContent;
        const preco = parseFloat(
            precoTexto.replace('R$', '').replace(/\./g, '').replace(',', '.')
        );
        const imagem = card.querySelector('img').getAttribute('src');

        const carrinho = lerCarrinho();
        const itemExistente = carrinho.find(function (item) {
            return item.nome === nome;
        });

        if (itemExistente) {
            itemExistente.quantidade++;
        } else {
            carrinho.push({ nome: nome, preco: preco, imagem: imagem, quantidade: 1 });
        }

        salvarCarrinho(carrinho);
        mostrarCarrinho(); // NOVO: atualiza a janela e o número no menu

        botao.textContent = 'Adicionado ✓';
        setTimeout(function () {
            botao.textContent = 'Comprar';
        }, 1500);
    });
});

//=========== Janela do Carrinho ===========

const modalCarrinho = document.getElementById('modal-carrinho');
const listaCarrinho = document.getElementById('lista-carrinho');
const textoVazio = document.getElementById('carrinho-vazio');
const totalCarrinho = document.getElementById('total-carrinho');
const contadorCarrinho = document.getElementById('contador-carrinho');

// Lê o carrinho salvo e desenha cada item dentro da janela
function mostrarCarrinho() {
    // Se a página não tem a janela do carrinho, não faz nada
    if (!modalCarrinho) return;

    const carrinho = lerCarrinho();
    listaCarrinho.innerHTML = '';
    let total = 0;
    let quantidadeTotal = 0;

    carrinho.forEach(function (item, posicao) {
        total += item.preco * item.quantidade;
        quantidadeTotal += item.quantidade;

        const li = document.createElement('li');
        li.innerHTML = `
            <img src="" alt="">
            <div class="info-item">
                <h4></h4>
                <p class="preco-item"></p>
            </div>
            <div class="quantidade">
                <button class="menos" aria-label="Tirar um">−</button>
                <span></span>
                <button class="mais" aria-label="Colocar mais um">+</button>
            </div>
            <button class="remover">Remover</button>
        `;

        // Usamos textContent para colocar os textos (é mais seguro que innerHTML)
        li.querySelector('img').src = item.imagem;
        li.querySelector('img').alt = item.nome;
        li.querySelector('h4').textContent = item.nome;
        li.querySelector('.preco-item').textContent = formatarPreco(item.preco * item.quantidade);
        li.querySelector('.quantidade span').textContent = item.quantidade;

        li.querySelector('.mais').addEventListener('click', function () {
            mudarQuantidade(posicao, 1);
        });
        li.querySelector('.menos').addEventListener('click', function () {
            mudarQuantidade(posicao, -1);
        });
        li.querySelector('.remover').addEventListener('click', function () {
            removerItem(posicao);
        });

        listaCarrinho.appendChild(li);
    });

    totalCarrinho.textContent = formatarPreco(total);
    contadorCarrinho.textContent = quantidadeTotal;
    textoVazio.hidden = carrinho.length > 0;
}

function mudarQuantidade(posicao, mudanca) {
    const carrinho = lerCarrinho();
    carrinho[posicao].quantidade += mudanca;

    if (carrinho[posicao].quantidade <= 0) {
        carrinho.splice(posicao, 1);
    }

    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

function removerItem(posicao) {
    const carrinho = lerCarrinho();
    carrinho.splice(posicao, 1);
    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

if (modalCarrinho) {
    // Clicar em "Carrinho" no menu abre a janela
    document.getElementById('abrir-carrinho').addEventListener('click', function (evento) {
        evento.preventDefault(); // não deixa o link mudar de página
        mostrarCarrinho();
        modalCarrinho.showModal();
    });

    // Botão × fecha
    document.getElementById('fechar-carrinho').addEventListener('click', function () {
        modalCarrinho.close();
    });

    // Clicar no fundo escuro também fecha
    modalCarrinho.addEventListener('click', function (evento) {
        if (evento.target === modalCarrinho) {
            modalCarrinho.close();
        }
    });

    document.getElementById('limpar-carrinho').addEventListener('click', function () {
        salvarCarrinho([]);
        mostrarCarrinho();
    });

    document.getElementById('finalizar-compra').addEventListener('click', function () {
        if (lerCarrinho().length === 0) return;
        listaCarrinho.innerHTML = '<li class="obrigado">Pedido recebido! Obrigado por comprar na FunnyToy.</li>';
        salvarCarrinho([]);
        contadorCarrinho.textContent = 0;
        totalCarrinho.textContent = formatarPreco(0);
    });

    mostrarCarrinho();

}

//=========== Barra de navegação que some e aparece ===========

const cabecalho = document.querySelector('header');
let ultimaPosicao = window.scrollY;

window.addEventListener('scroll', function () {
    const posicaoAtual = window.scrollY;

    if (Math.abs(posicaoAtual - ultimaPosicao) < 5) return;

    if (posicaoAtual > ultimaPosicao && posicaoAtual > cabecalho.offsetHeight) {
  
        cabecalho.classList.add('escondido');
    } else {
        cabecalho.classList.remove('escondido');
    }

    ultimaPosicao = posicaoAtual;
});